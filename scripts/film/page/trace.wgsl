// Follows light through a scene: from the eye through the lens to a surface, from there to the lamps, and on
// to the next surface, six times at most. Every call adds some samples per pixel to three sums. The picture
// is made of them in denoise.wgsl and grade.wgsl.

struct Node { low: vec3f, first: u32, high: vec3f, count: u32 };
struct Triangle { corner: vec3f, side1: vec3f, side2: vec3f };
struct Normals { a: vec3f, b: vec3f, c: vec3f };
struct Part { to_shape: array<vec4f, 3>, tone: f32, root: u32, material: u32 };
struct Material { color: vec3f, rough: f32, glow: vec3f, metal: f32, mirror: f32, glow_size: f32, glow_fall: f32 };
// A triangle that gives off light. `share` is the light of all triangles up to this one, from 0 to 1.
struct Glow { corner: vec3f, share: f32, side1: vec3f, side2: vec3f, light: vec3f, strength: f32 };
// A flat lamp behind the scene. The camera never sees it. With `haze` it also lights the air.
struct Lamp { at: vec3f, haze: f32, across: vec3f, half_width: f32, up: vec3f, half_height: f32, facing: vec3f, soft: f32, light: vec3f };
// A floor or a wall. A quiet one does not mirror the lamps.
struct Plane { normal: vec3f, distance: f32, material: u32, quiet: u32 };
struct Scene {
  size: vec2u, done: u32, samples: u32,
  row: u32, seed: u32, root: u32, lamp_count: u32,
  plane_count: u32, glow_count: u32, has_sun: u32, spare: u32,
  glow_power: f32, limit: f32, sky_curve: f32, haze_depth: f32,
  eye: vec3f, lens: f32,
  right: vec3f, squeeze: f32,
  up: vec3f, shift_x: f32,
  forward: vec3f, shift_y: f32,
  focus: vec3f,
  sky_top: vec3f,
  sky_middle: vec3f,
  sky_bottom: vec3f,
  background: vec3f,
  haze: vec3f, haze_density: f32,
  haze_light: vec3f,
  sun: vec3f, sun_size: f32,
  sun_light: vec3f,
  window_facing: vec3f, window_distance: f32,
  window_across: vec3f, window_x: f32,
  window_up: vec3f, window_y: f32,
  window: vec3f,
  lamps: array<Lamp, 5>,
  planes: array<Plane, 2>,
};
@group(0) @binding(0) var<uniform> scene: Scene;
@group(0) @binding(1) var<storage, read> nodes: array<Node>;
@group(0) @binding(2) var<storage, read> triangles: array<Triangle>;
@group(0) @binding(3) var<storage, read> normals: array<Normals>;
@group(0) @binding(4) var<storage, read> parts: array<Part>;
@group(0) @binding(5) var<storage, read> materials: array<Material>;
@group(0) @binding(6) var<storage, read> glows: array<Glow>;
@group(0) @binding(7) var<storage, read_write> light_sum: array<vec4f>;   // light, and brightness squared
@group(0) @binding(8) var<storage, read_write> shape_sum: array<vec4f>;   // normal and distance of the first surface
@group(0) @binding(9) var<storage, read_write> color_sum: array<vec4f>;   // its color, and brightness

const PI = 3.14159265359;
const FAR = 1e20;
const BOUNCES = 6u;
const LEAVE = 0xffffffffu;

fn brightness(color: vec3f) -> f32 { return dot(color, vec3f(0.2126, 0.7152, 0.0722)); }

/* Random numbers that cover the square evenly: Sobol points with Owen scrambling (Burley 2020). */

var<private> sample_index: u32;
var<private> pixel_seed: u32;
var<private> dimension: u32;

fn hash(value: u32) -> u32 {
  var x = value;
  x ^= x >> 16u; x *= 0x7feb352du;
  x ^= x >> 15u; x *= 0x846ca68bu;
  return x ^ (x >> 16u);
}
fn scramble(value: u32, seed: u32) -> u32 {
  var x = value + seed;
  x ^= x * 0x6c50b47cu; x ^= x * 0xb82f1e52u; x ^= x * 0xc7afe638u; x ^= x * 0x8d22f6e6u;
  return x;
}
fn second_axis(value: u32) -> u32 {
  var x = value;
  x ^= x >> 16u;
  x ^= (x >> 8u) & 0x00ff00ffu; x ^= (x >> 4u) & 0x0f0f0f0fu; x ^= (x >> 2u) & 0x33333333u; x ^= (x >> 1u) & 0x55555555u;
  return x;
}
fn random() -> vec2f {
  let seed = hash(pixel_seed ^ (dimension * 0x9e3779b9u));
  dimension++;
  let index = reverseBits(scramble(reverseBits(sample_index), seed));
  let x = reverseBits(scramble(index, hash(seed ^ 0x51633e2du)));
  let y = reverseBits(scramble(second_axis(index), hash(seed ^ 0x68bc21ebu)));
  return min(vec2f(f32(x >> 8u), f32(y >> 8u)) / 16777216.0, vec2f(0.9999999));
}
fn random_in_disk() -> vec2f {
  let q = random() * 2.0 - 1.0;
  if (q.x == 0.0 && q.y == 0.0) { return vec2f(0.0); }
  if (abs(q.x) > abs(q.y)) { let angle = PI / 4.0 * q.y / q.x; return q.x * vec2f(cos(angle), sin(angle)); }
  let angle = PI / 2.0 - PI / 4.0 * q.x / q.y;
  return q.y * vec2f(cos(angle), sin(angle));
}

/* What a ray meets first. The tree has two levels: the parts of the model, and the triangles of each shape. */

struct Hit { distance: f32, part: i32, triangle: u32, spot: vec2f };
var<private> stack: array<u32, 56>;

fn inverse_of(direction: vec3f) -> vec3f { return 1.0 / select(direction, vec3f(1e-9), abs(direction) < vec3f(1e-9)); }
fn enter_box(box: Node, origin: vec3f, inverse: vec3f, limit: f32) -> f32 {
  let a = (box.low - origin) * inverse;
  let b = (box.high - origin) * inverse;
  let near = min(a, b);
  let far = max(a, b);
  let start = max(max(near.x, near.y), max(near.z, 0.0));
  let end = min(min(far.x, far.y), min(far.z, limit));
  return select(FAR, start, start <= end);
}
fn trace(origin: vec3f, direction: vec3f, limit: f32, any_hit: bool) -> Hit {
  var hit: Hit;
  hit.distance = limit;
  hit.part = -1;
  var o = origin;
  var d = direction;
  var inverse = inverse_of(d);
  var inside = -1;          // the part whose triangles are searched
  var node = scene.root;
  var depth = 0u;
  for (var turn = 0u; turn < 900u; turn++) {
    let here = nodes[node];
    var back = true;
    if (here.count == 0u) {
      let first = enter_box(nodes[here.first], o, inverse, hit.distance);
      let second = enter_box(nodes[here.first + 1u], o, inverse, hit.distance);
      if (first < FAR && second < FAR) {
        stack[depth] = select(here.first, here.first + 1u, first <= second);
        depth++;
      }
      if (first < FAR || second < FAR) {
        node = select(here.first + 1u, here.first, first <= second);
        back = false;
      }
    } else if (inside < 0) {
      let part = parts[here.first];
      inside = i32(here.first);
      stack[depth] = LEAVE;
      depth++;
      let m = part.to_shape;
      o = vec3f(dot(m[0].xyz, origin) + m[0].w, dot(m[1].xyz, origin) + m[1].w, dot(m[2].xyz, origin) + m[2].w);
      d = vec3f(dot(m[0].xyz, direction), dot(m[1].xyz, direction), dot(m[2].xyz, direction));
      inverse = inverse_of(d);
      node = part.root;
      back = false;
    } else {
      for (var k = here.first; k < here.first + here.count; k++) {
        let triangle = triangles[k];
        let p = cross(d, triangle.side2);
        let size = dot(triangle.side1, p);
        if (abs(size) < 1e-12) { continue; }
        let s = o - triangle.corner;
        let a = dot(s, p) / size;
        if (a < 0.0 || a > 1.0) { continue; }
        let q = cross(s, triangle.side1);
        let b = dot(d, q) / size;
        if (b < 0.0 || a + b > 1.0) { continue; }
        let distance = dot(triangle.side2, q) / size;
        if (distance > 1e-4 && distance < hit.distance) {
          hit = Hit(distance, inside, k, vec2f(a, b));
          if (any_hit) { return hit; }
        }
      }
    }
    if (back) {
      if (depth == 0u) { break; }
      depth--;
      node = stack[depth];
      if (node == LEAVE) {
        inside = -1;
        o = origin;
        d = direction;
        inverse = inverse_of(d);
        if (depth == 0u) { break; }
        depth--;
        node = stack[depth];
      }
    }
  }
  return hit;
}
fn plane_distance(k: u32, origin: vec3f, direction: vec3f) -> f32 {
  let plane = scene.planes[k];
  let towards = dot(direction, plane.normal);
  if (abs(towards) < 1e-7) { return FAR; }
  let distance = (plane.distance - dot(origin, plane.normal)) / towards;
  return select(FAR, distance, distance > 1e-3);
}
fn blocked(origin: vec3f, direction: vec3f, distance: f32) -> bool {
  for (var k = 0u; k < scene.plane_count; k++) { if (plane_distance(k, origin, direction) < distance) { return true; } }
  return trace(origin, direction, distance, true).part >= 0;
}

/* The lights: the sky, the lamps, the glowing parts of the model, and the sun behind a window. */

fn sky(direction: vec3f) -> vec3f {
  let height = direction.y;
  if (height > 0.0) { return mix(scene.sky_middle, scene.sky_top, pow(min(height, 1.0), scene.sky_curve)); }
  return mix(scene.sky_middle, scene.sky_bottom, min(-height, 1.0));
}
fn lamp_light(k: u32, a: f32, b: f32) -> vec3f {
  let lamp = scene.lamps[k];
  let edge = 1.0 - lamp.soft;
  return lamp.light * (1.0 - smoothstep(edge, 1.0, abs(a))) * (1.0 - smoothstep(edge, 1.0, abs(b)));
}
struct LampHit { distance: f32, lamp: i32, a: f32, b: f32 };
fn hit_lamp(origin: vec3f, direction: vec3f, limit: f32) -> LampHit {
  var hit = LampHit(limit, -1, 0.0, 0.0);
  for (var k = 0u; k < scene.lamp_count; k++) {
    let lamp = scene.lamps[k];
    let towards = dot(direction, lamp.facing);
    if (towards > -1e-6) { continue; }
    let distance = dot(lamp.at - origin, lamp.facing) / towards;
    if (distance < 1e-3 || distance >= hit.distance) { continue; }
    let spot = origin + direction * distance - lamp.at;
    let a = dot(spot, lamp.across) / lamp.half_width;
    let b = dot(spot, lamp.up) / lamp.half_height;
    if (abs(a) <= 1.0 && abs(b) <= 1.0) { hit = LampHit(distance, i32(k), a, b); }
  }
  return hit;
}
/** How likely a point on this lamp is chosen, seen from a surface. */
fn lamp_chance(k: u32, direction: vec3f, distance: f32) -> f32 {
  let lamp = scene.lamps[k];
  return distance * distance / (max(abs(dot(direction, lamp.facing)), 1e-5) * 4.0 * lamp.half_width * lamp.half_height * f32(scene.lamp_count));
}
struct LightPoint { at: vec3f, facing: vec3f, light: vec3f, chance: f32 };
fn pick_lamp(k: u32) -> LightPoint {
  let q = random() * 2.0 - 1.0;
  let lamp = scene.lamps[k];
  let at = lamp.at + lamp.across * lamp.half_width * q.x + lamp.up * lamp.half_height * q.y;
  return LightPoint(at, lamp.facing, lamp_light(k, q.x, q.y), 1.0 / (4.0 * lamp.half_width * lamp.half_height * f32(scene.lamp_count)));
}
fn pick_glow() -> LightPoint {
  let choice = random().x;
  let q = random();
  var low = 0u;
  var high = scene.glow_count - 1u;
  while (low < high) {
    let middle = (low + high) >> 1u;
    if (glows[middle].share < choice) { low = middle + 1u; } else { high = middle; }
  }
  let glow = glows[low];
  let root = sqrt(q.x);
  let at = glow.corner + glow.side1 * (1.0 - root) + glow.side2 * (q.y * root);
  return LightPoint(at, normalize(cross(glow.side1, glow.side2)), glow.light, glow.strength / scene.glow_power);
}
fn random_lamp() -> u32 { return min(u32(random().x * f32(scene.lamp_count)), scene.lamp_count - 1u); }

/** Three axes, the last one along `n` (Duff and others 2017). */
fn axes(n: vec3f) -> mat3x3f {
  let s = select(-1.0, 1.0, n.z >= 0.0);
  let a = -1.0 / (s + n.z);
  let b = n.x * n.y * a;
  return mat3x3f(vec3f(1.0 + s * n.x * n.x * a, s * b, -s * n.x), vec3f(b, s + n.y * n.y * a, -n.y), n);
}
/** Towards a point of the sun. It is a disk, so its shadows are soft. */
fn towards_sun() -> vec3f {
  let r = random();
  let c = 1.0 - r.x * (1.0 - scene.sun_size);
  let s = sqrt(max(0.0, 1.0 - c * c));
  let angle = 2.0 * PI * r.y;
  return axes(scene.sun) * vec3f(s * cos(angle), s * sin(angle), c);
}
/** Whether the sun gets through: the window has three by four panes, with bars between them. */
fn through_window(origin: vec3f, direction: vec3f) -> bool {
  let towards = dot(direction, scene.window_facing);
  if (abs(towards) < 1e-5) { return false; }
  let distance = (scene.window_distance - dot(origin, scene.window_facing)) / towards;
  if (distance < 0.0) { return true; }
  let spot = origin + direction * distance;
  let place = vec2f(dot(spot, scene.window_across) - scene.window_x, dot(spot, scene.window_up) - scene.window_y);
  let half = scene.window.xy;
  if (any(abs(place) > half)) { return false; }
  let panes = vec2f(3.0, 4.0);
  let pane = fract((place / half * 0.5 + 0.5) * panes);
  let to_bar = min(pane, 1.0 - pane) * 2.0 * half / panes;
  return all(to_bar >= vec2f(scene.window.z));
}

/* Surfaces: a soft base under a coat that mirrors, the rougher the softer (GGX). */

struct Surface { at: vec3f, normal: vec3f, flat_normal: vec3f, color: vec3f, rough: f32, metal: f32, mirror: f32, glow: vec3f, strength: f32 };

fn facets(nh: f32, a: f32) -> f32 { let k = nh * nh * (a * a - 1.0) + 1.0; return a * a / (PI * k * k); }
fn shadowing(nx: f32, a: f32) -> f32 { return 2.0 * nx / (nx + sqrt(a * a + (1.0 - a * a) * nx * nx)); }
fn fresnel(straight: vec3f, c: f32) -> vec3f { return straight + (1.0 - straight) * pow(clamp(1.0 - c, 0.0, 1.0), 5.0); }
fn mirror_color(s: Surface) -> vec3f { return mix(vec3f(s.mirror), s.color, s.metal); }
fn sharpness(s: Surface) -> f32 { return max(s.rough * s.rough, 0.0008); }
/** How often a ray goes on as a reflection and not from the base. */
fn mirror_share(s: Surface, nv: f32) -> f32 {
  let coat = brightness(fresnel(mirror_color(s), nv));
  let base = brightness(s.color) * (1.0 - s.metal) * (1.0 - coat);
  return clamp(coat / max(coat + base, 1e-5), 0.12, 0.96);
}
struct Answer { light: vec3f, chance: f32 };
/** The part of the light from `l` that goes to `v`, and how likely `bounce` picks this way. */
fn reflect_light(s: Surface, v: vec3f, l: vec3f) -> Answer {
  let nl = dot(s.normal, l);
  let nv = max(dot(s.normal, v), 1e-4);
  if (nl <= 0.0) { return Answer(vec3f(0.0), 0.0); }
  let h = normalize(v + l);
  let vh = max(dot(v, h), 0.0);
  let a = sharpness(s);
  let f = fresnel(mirror_color(s), vh);
  let d = facets(max(dot(s.normal, h), 0.0), a);
  let g = shadowing(nv, a);
  let coat = f * d * g * shadowing(nl, a) / (4.0 * nv);
  let base = (1.0 - f) * s.color * (1.0 - s.metal) * nl / PI;
  let share = mirror_share(s, nv);
  return Answer(coat + base, share * g * d * vh / nv / (4.0 * max(vh, 1e-5)) + (1.0 - share) * nl / PI);
}
/** A direction in which the light goes on, more often where more of it goes (Heitz 2018). */
fn bounce(s: Surface, v: vec3f) -> vec3f {
  let space = axes(s.normal);
  let nv = max(dot(s.normal, v), 1e-4);
  let choice = random().x;
  let r = random();
  let angle = 2.0 * PI * r.y;
  let radius = sqrt(r.x);
  if (choice >= mirror_share(s, nv)) { return space * vec3f(radius * cos(angle), radius * sin(angle), sqrt(max(0.0, 1.0 - r.x))); }
  let a = sharpness(s);
  let local = v * space;
  let vh = normalize(vec3f(a * local.x, a * local.y, max(local.z, 1e-4)));
  let across = vh.x * vh.x + vh.y * vh.y;
  var t1 = vec3f(1.0, 0.0, 0.0);
  if (across > 0.0) { t1 = vec3f(-vh.y, vh.x, 0.0) / sqrt(across); }
  let t2 = cross(vh, t1);
  let p1 = radius * cos(angle);
  let half = 0.5 * (1.0 + vh.z);
  let p2 = (1.0 - half) * sqrt(max(0.0, 1.0 - p1 * p1)) + half * radius * sin(angle);
  let nh = p1 * t1 + p2 * t2 + sqrt(max(0.0, 1.0 - p1 * p1 - p2 * p2)) * vh;
  return reflect(-v, space * normalize(vec3f(a * nh.x, a * nh.y, max(0.0, nh.z))));
}
fn surface_of(hit: Hit, origin: vec3f, direction: vec3f) -> Surface {
  let part = parts[u32(hit.part)];
  let material = materials[part.material];
  let triangle = triangles[hit.triangle];
  let own = normals[hit.triangle];
  let m = part.to_shape;
  let n = own.a * (1.0 - hit.spot.x - hit.spot.y) + own.b * hit.spot.x + own.c * hit.spot.y;
  let f = cross(triangle.side1, triangle.side2);
  var s: Surface;
  s.normal = normalize(m[0].xyz * n.x + m[1].xyz * n.y + m[2].xyz * n.z);
  s.flat_normal = normalize(m[0].xyz * f.x + m[1].xyz * f.y + m[2].xyz * f.z);
  if (dot(s.flat_normal, s.normal) < 0.0) { s.flat_normal = -s.flat_normal; }
  if (dot(s.flat_normal, direction) > 0.0) { s.flat_normal = -s.flat_normal; s.normal = -s.normal; }
  s.at = origin + direction * hit.distance;
  s.color = material.color * part.tone;
  s.rough = material.rough;
  s.metal = material.metal;
  s.mirror = material.mirror;
  s.glow = material.glow;
  s.strength = brightness(s.glow);
  if (material.glow_size > 0.0 && s.strength > 0.0) {
    // A lit cube is a lamp in glass: brighter in the middle of a face, darker towards its edges.
    let place = abs(triangle.corner + triangle.side1 * hit.spot.x + triangle.side2 * hit.spot.y) / material.glow_size;
    let most = max(place.x, max(place.y, place.z));
    let least = min(place.x, min(place.y, place.z));
    let middle = place.x + place.y + place.z - most - least;
    s.glow *= mix(1.25, 0.42, smoothstep(0.35, 1.0, middle)) * mix(1.06, 0.82, least) * (0.74 + 0.34 * abs(s.normal.y));
  }
  // Any other lit shape is brightest where it faces the eye, so a ball stays round and a drum keeps its side.
  s.glow *= mix(1.0, mix(0.12, 1.1, abs(dot(s.normal, direction))) * (0.78 + 0.37 * s.normal.y), material.glow_fall);
  return s;
}

/** The light that comes straight from one lamp, one glowing triangle and the sun. */
fn direct_light(s: Surface, v: vec3f, quiet: bool) -> vec3f {
  var light = vec3f(0.0);
  let origin = s.at + s.flat_normal * 2e-3;
  for (var k = 0u; k < 2u; k++) {
    let glowing = k == 1u;
    if (select(scene.lamp_count, scene.glow_count, glowing) == 0u || (quiet && !glowing)) { continue; }
    var point: LightPoint;
    if (glowing) { point = pick_glow(); } else { point = pick_lamp(random_lamp()); }
    let way = point.at - origin;
    let distance = length(way);
    let l = way / distance;
    let facing = select(-dot(l, point.facing), abs(dot(l, point.facing)), glowing);
    if (facing <= 1e-5 || dot(s.normal, l) <= 0.0 || dot(s.flat_normal, l) <= 0.0) { continue; }
    let answer = reflect_light(s, v, l);
    let more = answer.light * point.light / (point.chance * distance * distance / facing + answer.chance);
    if (brightness(more) < 1e-7) { continue; }
    if (!blocked(origin, l, distance - 4e-3)) { light += more; }
  }
  if (scene.has_sun == 1u) {
    let l = towards_sun();
    if (dot(s.normal, l) > 0.0 && dot(s.flat_normal, l) > 0.0 && through_window(origin, l) && !blocked(origin, l, 4000.0)) {
      light += reflect_light(s, v, l).light * scene.sun_light;
    }
  }
  return light;
}
/** The light that the haze sends to the eye along a ray. Points close to a lamp are picked more often (Kulla and Fajardo 2012). */
fn haze_light(origin: vec3f, direction: vec3f, end: f32) -> vec3f {
  let density = scene.haze_density;
  var light = scene.haze_light * (1.0 - exp(-density * end));
  for (var k = 0u; k < 2u; k++) {
    let glowing = k == 1u;
    if (select(scene.lamp_count, scene.glow_count, glowing) == 0u) { continue; }
    var point: LightPoint;
    if (glowing) { point = pick_glow(); }
    else {
      let lamp = random_lamp();
      if (scene.lamps[lamp].haze < 0.5) { continue; }
      point = pick_lamp(lamp);
    }
    let nearest = dot(point.at - origin, direction);
    let away = max(length(origin + direction * nearest - point.at), 0.05);
    let from_angle = atan2(-nearest, away);
    let to_angle = atan2(end - nearest, away);
    let offset = away * tan(mix(from_angle, to_angle, random().x));
    let chance = away / ((to_angle - from_angle) * (away * away + offset * offset));
    let x = origin + direction * (nearest + offset);
    let way = point.at - x;
    let square = max(dot(way, way), 1e-3);
    let distance = sqrt(square);
    let l = way / distance;
    let facing = select(-dot(l, point.facing), abs(dot(l, point.facing)), glowing);
    if (facing <= 0.0) { continue; }
    let more = scene.haze * point.light * (density * exp(-density * (nearest + offset + distance)) * facing / (4.0 * PI * square * point.chance * chance));
    if (brightness(more) > 1e-7 && !blocked(x, l, distance - 4e-3)) { light += min(more, vec3f(4.0)); }
  }
  if (scene.has_sun == 1u) {
    // Only the part of the ray inside the shaft of light behind the window can get sun.
    let start = vec2f(dot(origin, scene.window_across) - scene.window_x, dot(origin, scene.window_up) - scene.window_y);
    let inverse = 1.0 / (vec2f(dot(direction, scene.window_across), dot(direction, scene.window_up)) + vec2f(1e-7));
    let edge = scene.window.xy * 1.04;
    let a = (-edge - start) * inverse;
    let b = (edge - start) * inverse;
    let low = max(0.0, max(min(a.x, b.x), min(a.y, b.y)));
    let high = min(end, min(max(a.x, b.x), max(a.y, b.y)));
    if (high <= low) { return light; }
    let distance = low + random().x * (high - low);
    let x = origin + direction * distance;
    let l = towards_sun();
    if (through_window(x, l) && !blocked(x, l, 4000.0)) {
      light += scene.haze * scene.sun_light * (density * exp(-density * distance) * (high - low) / (4.0 * PI));
    }
  }
  return light;
}

/* One way of the light, and what the eye sees of it. */

struct Seen { light: vec3f, normal: vec3f, distance: f32, color: vec3f };
fn follow(from_eye: vec3f, towards: vec3f) -> Seen {
  var seen: Seen;
  seen.distance = 400.0;
  var left = vec3f(1.0);    // the share of the light that still gets to the eye
  var origin = from_eye;
  var direction = towards;
  var chance = 0.0;         // of the last bounce
  var quiet = false;
  for (var turn = 0u; turn < BOUNCES; turn++) {
    let hit = trace(origin, direction, FAR, false);
    var distance = hit.distance;
    var plane = -1;
    for (var k = 0u; k < scene.plane_count; k++) {
      let to_plane = plane_distance(k, origin, direction);
      if (to_plane < distance) { distance = to_plane; plane = i32(k); }
    }
    var lamp = LampHit(distance, -1, 0.0, 0.0);
    if (turn > 0u && !quiet) { lamp = hit_lamp(origin, direction, distance); distance = lamp.distance; }
    if (turn == 0u && scene.haze_density > 0.0) {
      let end = min(distance, scene.haze_depth);
      seen.light += haze_light(origin, direction, end);
      left *= exp(-scene.haze_density * end);
    }
    // One sample may not be much brighter than its neighbours, or it stays in the picture as a bright dot.
    let limit = vec3f(select(scene.limit, 1e4, turn == 0u));
    if (lamp.lamp >= 0) {
      let weight = chance / (chance + lamp_chance(u32(lamp.lamp), direction, distance));
      seen.light += min(left * lamp_light(u32(lamp.lamp), lamp.a, lamp.b) * weight, limit);
      break;
    }
    if (hit.part < 0 && plane < 0) {
      seen.light += left * select(sky(direction), scene.background, turn == 0u);
      break;
    }
    var s: Surface;
    if (plane >= 0) {
      let flat_plane = scene.planes[plane];
      let material = materials[flat_plane.material];
      s.at = origin + direction * distance;
      s.normal = select(flat_plane.normal, -flat_plane.normal, dot(flat_plane.normal, direction) > 0.0);
      s.flat_normal = s.normal;
      s.color = material.color;
      s.rough = material.rough;
      s.metal = material.metal;
      s.mirror = material.mirror;
      quiet = flat_plane.quiet == 1u;
    } else {
      s = surface_of(hit, origin, direction);
      quiet = false;
    }
    let v = -direction;
    let grazing = 0.02 - dot(s.normal, v);
    if (grazing > 0.0) { s.normal = normalize(s.normal + v * grazing); }
    if (s.strength > 0.0) {
      var weight = 1.0;
      if (chance > 0.0) { weight = chance / (chance + s.strength / scene.glow_power * distance * distance / max(abs(dot(s.flat_normal, direction)), 1e-4)); }
      seen.light += min(left * s.glow * weight, limit);
    }
    if (turn == 0u) {
      seen.normal = s.normal;
      seen.distance = distance;
      seen.color = s.color * (1.0 - s.metal * 0.5) + s.glow * 0.2;
    }
    seen.light += min(left * direct_light(s, v, quiet), limit);
    let next = bounce(s, v);
    if (dot(next, s.flat_normal) <= 0.0) { break; }
    let answer = reflect_light(s, v, next);
    if (answer.chance <= 1e-6) { break; }
    left *= answer.light / answer.chance;
    chance = answer.chance;
    origin = s.at + s.flat_normal * 2e-3;
    direction = next;
    if (turn > 1u) {
      // Weak light ends early, by chance. The light that goes on is made up for the rest.
      let keep = clamp(max(left.x, max(left.y, left.z)), 0.05, 0.95);
      if (random().x > keep) { break; }
      left /= keep;
    }
  }
  return seen;
}

@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) call: vec3u) {
  let pixel = vec2u(call.x, call.y + scene.row);
  if (any(pixel >= scene.size)) { return; }
  let id = pixel.y * scene.size.x + pixel.x;
  var light = vec4f(0.0);
  var shape = vec4f(0.0);
  var color = vec4f(0.0);
  for (var k = 0u; k < scene.samples; k++) {
    sample_index = scene.done + k;
    pixel_seed = hash(id ^ hash(scene.seed));
    dimension = 0u;
    // Each sample falls a little beside the middle of its pixel, so that edges are smooth.
    let r = random();
    let beside = select(1.0 - sqrt(2.0 - 2.0 * r), sqrt(2.0 * r) - 1.0, r < vec2f(0.5));
    let place = (vec2f(pixel) + beside * 0.85 + 0.5) / vec2f(scene.size) * 2.0 - 1.0;
    let way = normalize(scene.forward + scene.right * (place.x + scene.shift_x) + scene.up * (scene.shift_y - place.y));
    // A real lens: rays start at any point of it and meet at the distance in focus.
    let sharp = scene.eye + way * (dot(scene.focus - scene.eye, scene.forward) / dot(way, scene.forward));
    let lens = random_in_disk() * scene.lens;
    let start = scene.eye + normalize(scene.right) * lens.x * scene.squeeze + normalize(scene.up) * lens.y;
    let seen = follow(start, normalize(sharp - start));
    let sound = select(vec3f(0.0), seen.light, seen.light == seen.light);
    let level = log2(1.0 + brightness(sound) * 8.0);
    light += vec4f(sound, level * level);
    shape += vec4f(seen.normal, seen.distance);
    color += vec4f(seen.color, level);
  }
  light_sum[id] += light;
  shape_sum[id] += shape;
  color_sum[id] += color;
}
