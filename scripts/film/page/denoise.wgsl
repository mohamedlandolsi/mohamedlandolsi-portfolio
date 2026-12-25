// Takes the last noise out of a picture. Every pixel becomes the mean of its neighbours, of those that lie on
// the same surface and differ by no more than the noise does. The neighbours are further apart in every step
// (wavelet filter of Dammertz and others 2010). The first step only sets the picture up and measures the noise.

struct Step { size: vec2u, reach: u32, first: u32, samples: f32 };
@group(0) @binding(0) var<uniform> step: Step;
@group(0) @binding(1) var<storage, read> light_sum: array<vec4f>;
@group(0) @binding(2) var<storage, read> shape_sum: array<vec4f>;
@group(0) @binding(3) var<storage, read> color_sum: array<vec4f>;
@group(0) @binding(4) var<storage, read> before: array<vec4f>;
@group(0) @binding(5) var<storage, read_write> after: array<vec4f>;

/** How much neighbours may differ: in light (times the noise), in direction, in color. */
const LIGHT = 2.2;
const DIRECTION = 0.12;
const COLOR = 0.1;

/** Bright light is pressed together, so that one lamp does not count more than everything around it. */
fn press(light: vec3f) -> vec3f { return log2(1.0 + light * 8.0); }
fn id_of(place: vec2i) -> u32 {
  let inside = clamp(place, vec2i(0), vec2i(step.size) - 1);
  return u32(inside.y) * step.size.x + u32(inside.x);
}
fn noise(id: u32) -> f32 {
  let mean = color_sum[id].w / step.samples;
  return max(light_sum[id].w / step.samples - mean * mean, 0.0) / step.samples;
}

@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) call: vec3u) {
  if (any(call.xy >= step.size)) { return; }
  let place = vec2i(call.xy);
  let id = id_of(place);
  if (step.first == 1u) {
    var around = 0.0;
    for (var y = -1; y <= 1; y++) { for (var x = -1; x <= 1; x++) { around += noise(id_of(place + vec2i(x, y))); } }
    after[id] = vec4f(press(light_sum[id].rgb / step.samples), around / 9.0);
    return;
  }
  let here = before[id];
  let shape = shape_sum[id] / step.samples;
  let color = press(color_sum[id].rgb / step.samples);
  let allowed = LIGHT * (sqrt(here.w) + 0.0016);
  let weights = array<f32, 3>(0.375, 0.25, 0.0625);
  var light = vec3f(0.0);
  var variance = 0.0;
  var sum = 0.0;
  for (var y = -2; y <= 2; y++) {
    for (var x = -2; x <= 2; x++) {
      let other = id_of(place + vec2i(x, y) * i32(step.reach));
      let there = before[other];
      let other_shape = shape_sum[other] / step.samples;
      let light_gap = there.rgb - here.rgb;
      let color_gap = press(color_sum[other].rgb / step.samples) - color;
      let direction_gap = other_shape.xyz - shape.xyz;
      let depth_gap = (other_shape.w - shape.w) / (0.02 * shape.w * f32(step.reach) + 0.02);
      let gap = dot(light_gap, light_gap) / (allowed * allowed) + dot(direction_gap, direction_gap) / (DIRECTION * DIRECTION)
        + dot(color_gap, color_gap) / (COLOR * COLOR) + depth_gap * depth_gap * 0.25;
      let weight = weights[abs(x)] * weights[abs(y)] * exp(-min(gap, 60.0));
      light += there.rgb * weight;
      variance += there.w * weight * weight;
      sum += weight;
    }
  }
  after[id] = vec4f(light / sum, variance / (sum * sum));
}
