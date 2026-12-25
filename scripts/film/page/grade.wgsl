// Develops a picture: the glow of the lens around bright things, the curve of film, and the one color grade
// of the site. `shrink` and `blur` make three soft copies in a quarter of the size, `develop` mixes them in.

struct Grade {
  size: vec2u, small: vec2u,
  exposure: f32, bloom: f32, halation: f32, vignette: f32,
  saturation: f32, contrast: f32,
  shadows: vec3f,
  lights: vec3f,
};
struct Step { source: u32, into: u32, down: u32, spread: f32 };
@group(0) @binding(0) var<uniform> grade: Grade;
@group(0) @binding(1) var<storage, read> picture: array<vec4f>;
@group(0) @binding(2) var<storage, read_write> copies: array<vec4f>;
@group(0) @binding(3) var<storage, read_write> pixels: array<vec2u>;
@group(0) @binding(4) var<uniform> step: Step;

/** The denoiser works on pressed light. */
fn unpress(light: vec3f) -> vec3f { return (exp2(light) - 1.0) / 8.0; }

@compute @workgroup_size(8, 8)
fn shrink(@builtin(global_invocation_id) call: vec3u) {
  if (any(call.xy >= grade.small)) { return; }
  var sum = vec3f(0.0);
  var count = 0.0;
  for (var y = 0u; y < 4u; y++) {
    for (var x = 0u; x < 4u; x++) {
      let place = call.xy * 4u + vec2u(x, y);
      if (any(place >= grade.size)) { continue; }
      sum += min(unpress(picture[place.y * grade.size.x + place.x].rgb), vec3f(30.0));
      count += 1.0;
    }
  }
  copies[call.y * grade.small.x + call.x] = vec4f(sum / max(count, 1.0), 1.0);
}

@compute @workgroup_size(8, 8)
fn blur(@builtin(global_invocation_id) call: vec3u) {
  if (any(call.xy >= grade.small)) { return; }
  let copy = grade.small.x * grade.small.y;
  let along = select(vec2i(1, 0), vec2i(0, 1), step.down == 1u);
  let reach = i32(ceil(step.spread * 2.6));
  var sum = vec3f(0.0);
  var weights = 0.0;
  for (var k = -reach; k <= reach; k++) {
    let place = vec2u(clamp(vec2i(call.xy) + along * k, vec2i(0), vec2i(grade.small) - 1));
    let weight = exp(-f32(k * k) / (2.0 * step.spread * step.spread));
    sum += copies[step.source * copy + place.y * grade.small.x + place.x].rgb * weight;
    weights += weight;
  }
  copies[step.into * copy + call.y * grade.small.x + call.x] = vec4f(sum / weights, 1.0);
}

fn soft(copy: u32, place: vec2f) -> vec3f {
  let inside = clamp(place, vec2f(0.0), vec2f(grade.small) - 1.001);
  let corner = vec2u(inside);
  let part = inside - vec2f(corner);
  let at = copy * grade.small.x * grade.small.y + corner.y * grade.small.x + corner.x;
  let next = at + grade.small.x;
  return mix(mix(copies[at].rgb, copies[at + 1u].rgb, part.x), mix(copies[next].rgb, copies[next + 1u].rgb, part.x), part.y);
}
/** The AgX film curve of Troy Sobotka, in the short form by Benjamin Wrensch. */
fn film(light: vec3f) -> vec3f {
  let x = clamp((log2(max(light, vec3f(1e-10))) + 12.47393) / 16.5, vec3f(0.0), vec3f(1.0));
  let x2 = x * x;
  let x4 = x2 * x2;
  return 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + 0.4298 * x2 + 0.1191 * x - 0.00232;
}
const TO_FILM = mat3x3f(
  0.842479062253094, 0.0423282422610123, 0.0423756549057051,
  0.0784335999999992, 0.878468636469772, 0.0784336,
  0.0792237451477643, 0.0791661274605434, 0.879142973793104,
);
const TO_SCREEN = mat3x3f(
  1.19687900512017, -0.0528968517574562, -0.0529716355144438,
  -0.0980208811401368, 1.15190312990417, -0.0980434501171241,
  -0.0990297440797205, -0.0989611768448433, 1.15107367264116,
);
fn grain(pixel: vec2u, seed: u32) -> f32 {
  var x = pixel.x * 1973u + pixel.y * 9277u + seed * 26699u;
  x = (x ^ (x >> 15u)) * 0x2c1b3c6du;
  x = (x ^ (x >> 12u)) * 0x297a2d39u;
  x ^= x >> 15u;
  return f32(x >> 8u) / 16777216.0;
}

@compute @workgroup_size(8, 8)
fn develop(@builtin(global_invocation_id) call: vec3u) {
  if (any(call.xy >= grade.size)) { return; }
  let id = call.y * grade.size.x + call.x;
  let place = (vec2f(call.xy) + 0.5) / 4.0 - 0.5;
  let wide = soft(2u, place);
  let glow = soft(1u, place) * 0.5 + wide * 0.3 + soft(3u, place) * 0.2;
  let from_middle = (vec2f(call.xy) + 0.5) / vec2f(grade.size) * 2.0 - 1.0;
  let corner = 1.0 - grade.vignette * pow(min(1.0, dot(from_middle, from_middle) * 0.5), 1.3);
  // Bright things get a warm edge, as on film, where their light comes back from behind the red layer.
  let light = mix(unpress(picture[id].rgb), glow, grade.bloom) + wide * grade.halation * vec3f(1.0, 0.75, 0.55);
  var tone = pow(max(film(TO_FILM * (light * grade.exposure * corner)), vec3f(0.0)), vec3f(grade.contrast));
  tone = mix(vec3f(dot(tone, vec3f(0.2126, 0.7152, 0.0722))), tone, grade.saturation);
  var color = clamp(TO_SCREEN * tone, vec3f(0.0), vec3f(1.0));
  color *= mix(grade.shadows, grade.lights, color);
  // Fine grain, so that a dark gradient does not fall into bands.
  color = clamp(color + (grain(call.xy, grade.size.x) + grain(call.xy, 7u) - 1.0) * 0.004, vec3f(0.0), vec3f(1.0));
  pixels[id] = vec2u(pack2x16unorm(color.rg), pack2x16unorm(vec2f(color.b, 1.0)));
}
