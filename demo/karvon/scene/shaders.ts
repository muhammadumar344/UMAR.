/** GLSL for the sand, the grains, the caravan and the night sky. */

const tools = /* glsl */ `
precision highp float;
precision highp int;
#define TAU 6.2831853
float hash1(float p) { p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
float hash2(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec3 linear(vec3 c) { return pow(c, vec3(2.2)); }
vec3 screen(vec3 c) { c = max(c, 0.0); c = mix(c, 1.0 - 0.35 * exp((0.65 - c) / 0.35), step(0.65, c)); return pow(c, vec3(0.4545)); }
`

/** Height of the sand anywhere; the same function carries the camels. */
const sand = /* glsl */ `
uniform sampler2D uDunes;
uniform vec4 uGround; // height of the dunes, where they start, where they are full, metres travelled
float calm(vec2 p) { return smoothstep(uGround.y, uGround.z, length(p * vec2(1.0, 1.2))); }
vec4 dune(vec2 p, float level) { return textureLod(uDunes, (p + vec2(uGround.w, 0.0)) / 480.0, level); }
float height(vec2 p) { return dune(p, 0.0).r * uGround.x * calm(p); }
`

const haze = /* glsl */ `
uniform vec3 uHaze;
uniform vec2 uHazeRange;
float hazeAt(float d) { float t = max(d - uHazeRange.x, 0.0) / uHazeRange.y; return 1.0 - exp(-t * t); }
`

export const groundVertex = /* glsl */ `
${tools}
${sand}
out vec3 vPlace;
void main() {
  vec3 p = position;
  p.y = height(p.xz);
  vPlace = p;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`

export const groundFragment = /* glsl */ `
${tools}
${sand}
${haze}
uniform vec3 uSand, uKeyA, uKeyB, uSkyA, uSkyB, uSunA, uSunB, uEye;
uniform vec4 uGlow;   // how much A and B are lit by fire, paving of A and B
uniform sampler2D uShadeA, uShadeB;
uniform vec4 uHalf;   // half width of both shadow maps, how much of each is there
uniform float uMix, uTime, uLake, uSharp;
uniform vec4 uMoon;   // direction, brightness
uniform vec3 uLakeColour;
in vec3 vPlace;
out vec4 colour;

/** Light on the sand around a monument; beyond the map there is sun but no firelight. */
vec2 shadeOf(sampler2D map, float halfWidth, float amount, float fire) {
  vec2 q = vPlace.xz / halfWidth * 0.5 + 0.5;
  vec2 edge = smoothstep(vec2(0.0), vec2(0.12), q) * smoothstep(vec2(0.0), vec2(0.12), 1.0 - q);
  return mix(vec2(1.0 - fire, 1.0), texture(map, q).rg, edge.x * edge.y * amount);
}

void main() {
  vec3 eye = uEye - vPlace;
  float far = length(eye);
  eye /= far;
  vec2 p = vPlace.xz;
  float flatness = 1.0 - calm(p);
  vec4 d = texture(uDunes, (p + vec2(uGround.w, 0.0)) / 480.0);
  vec2 slope = (d.gb * 2.0 - 1.0) * 16.0 / 480.0 * uGround.x * (1.0 - flatness);

  // wind ripples, only where they are wider than a pixel
  vec2 w = p + vec2(uGround.w, 0.0);
  float bend = sin(w.y * 0.9 + sin(w.x * 0.35) * 1.6) * 0.5 + sin(w.y * 0.23 + w.x * 0.11) * 1.4;
  float phase = (w.x + bend * 0.55) * 11.0;
  float seen = 1.0 - smoothstep(0.35, 1.6, fwidth(phase));
  float pave = mix(uGlow.z, uGlow.w, uMix) * flatness;
  slope.x += cos(phase) * 0.17 * seen * (1.0 - pave);
  vec3 n = normalize(vec3(-slope.x, 1.0, -slope.y));

  float grain = hash2(floor(w * 24.0)) - 0.5;
  float speck = hash2(floor(w * 9.0) + 3.1) - 0.5;
  float near = 1.0 - smoothstep(12.0, 60.0, far);
  vec3 base = uSand * (1.0 + (grain * 0.16 + speck * 0.05) * near + (d.a - 0.5) * 0.5 * (1.0 - flatness));

  // large square slabs in the cities
  vec2 slab = abs(fract(w / 3.2) - 0.5);
  float line = smoothstep(0.5 - 0.02 - fwidth(w.x) * 0.35, 0.5, max(slab.x, slab.y));
  base *= 1.0 - pave * line * 0.2 * (1.0 - smoothstep(50.0, 170.0, far));
  base *= 1.0 + pave * (hash2(floor(w / 3.2)) - 0.5) * 0.1;

  float front = clamp(uMix * 2.0 - (p.x / 90.0 * 0.5 + 0.5), 0.0, 1.0);
  vec2 a = shadeOf(uShadeA, uHalf.x, uHalf.z, uGlow.x), b = shadeOf(uShadeB, uHalf.y, uHalf.w, uGlow.y);
  float rough = 0.06 + 0.94 * smoothstep(-0.02, 0.34, dot(n, uSunA)) * dot(n, uSunA) / max(uSunA.y, 0.2);
  float roughB = 0.06 + 0.94 * smoothstep(-0.02, 0.34, dot(n, uSunB)) * dot(n, uSunB) / max(uSunB.y, 0.2);
  float keyA = mix(rough * uSunA.y * a.x, a.x, uGlow.x);
  float keyB = mix(roughB * uSunB.y * b.x, b.x, uGlow.y);
  vec3 light = mix(uKeyA * keyA + uSkyA * a.y, uKeyB * keyB + uSkyB * b.y, front);
  vec3 c = base * light;

  // sand glitters and catches light along its far edges
  vec3 sun = normalize(mix(uSunA, uSunB, uMix));
  float sparkle = step(0.9965, hash2(floor(w * 30.0) + floor(dot(eye.xz, vec2(9.0, 7.0)) * 3.0)));
  c += mix(uKeyA, uKeyB, uMix) * sparkle * near * 0.7 * max(keyA, keyB) * (1.0 - pave);
  float rim = pow(1.0 - max(dot(n, eye), 0.0), 5.0);
  c += uHaze * rim * 0.35 * (0.4 + 0.6 * max(dot(normalize(vec3(-eye.x, 0.0, -eye.z)), sun), 0.0));

  // the lake behind the yurts
  float shore = -78.0 + sin(p.x * 0.045) * 9.0 + sin(p.x * 0.13) * 2.5;
  float water = smoothstep(0.0, -3.0, p.y - shore) * uLake;
  if (water > 0.0) {
    // moonlight breaks on the waves into small dashes of light
    vec2 cell = gl_FragCoord.xy / (uSharp * vec2(7.0, 3.2));
    cell.x += hash1(floor(cell.y)) * 7.0;
    vec2 id = floor(cell), f = fract(cell) - 0.5;
    float path = exp(-pow((normalize(-eye.xz).x - uMoon.x) * 11.0, 2.0));
    float when = hash2(id) * 6.3 + uTime * (0.7 + hash2(id + 9.0) * 1.6);
    float dash = smoothstep(0.24, 0.1, f.x * f.x + f.y * f.y * 2.2) * smoothstep(0.35, 1.0, sin(when)) * step(0.45, hash2(id + 4.0));
    c = mix(c, uLakeColour + uMoon.w * path * vec3(0.05, 0.1, 0.12), water);
    c += water * uMoon.w * path * dash * vec3(1.0, 0.95, 0.8);
  }
  c = mix(c, uHaze, hazeAt(far));
  colour = vec4(screen(c), 1.0);
}`

const grain = /* glsl */ `
struct Grain { vec3 place; vec3 normal; vec3 colour; float sky; float key; };
Grain pick(highp usampler2D places, highp usampler2D looks, vec4 box, float keyScale, int id) {
  ivec2 at = ivec2(id & 511, id >> 9);
  uvec4 a = texelFetch(places, at, 0), b = texelFetch(looks, at, 0);
  Grain g;
  g.place = box.xyz + vec3(a.xyz) * box.w;
  vec2 e = vec2(float(a.w & 255u), float(a.w >> 8u)) / 127.5 - 1.0;
  vec3 n = vec3(e.x, 1.0 - abs(e.x) - abs(e.y), e.y);
  if (n.y < 0.0) n.xz = (1.0 - abs(n.zx)) * vec2(n.x < 0.0 ? -1.0 : 1.0, n.z < 0.0 ? -1.0 : 1.0);
  g.normal = normalize(n);
  uint c = b.x | (b.y << 8u);
  g.colour = linear(vec3(float(c >> 11u) / 31.0, float((c >> 5u) & 63u) / 63.0, float(c & 31u) / 31.0));
  g.sky = float(b.z) / 255.0;
  g.key = float(b.w) / 255.0 * keyScale;
  return g;
}
uniform vec3 uPush;     // where the pointer is on the screen and how hard it blows
uniform float uAspect, uPixels;
/** Blows grains near the pointer aside. */
vec4 blow(vec4 clip, float r) {
  vec2 away = clip.xy / clip.w - uPush.xy;
  away.x *= uAspect;
  float d = length(away), f = uPush.z * exp(-d * d * 22.0) * (0.25 + r * 1.1);
  vec2 turn = vec2(-away.y, away.x) * 0.7 + away;
  clip.xy += turn / (d + 0.02) * vec2(1.0 / uAspect, 1.0) * f * 0.16 * clip.w;
  return clip;
}
/** Diameter in pixels of a grain that is wider the farther it was meant to be seen from. */
float wide(vec2 size, float d) { return uPixels * size.x * clamp(d / size.y, 0.55, 1.9) / d; }
`

export const grainsVertex = /* glsl */ `
${tools}
${sand}
${haze}
${grain}
uniform highp usampler2D uPlaceA, uPlaceB, uLookA, uLookB;
uniform vec4 uBoxA, uBoxB;
uniform vec4 uSize;     // grain size and viewing distance of A, then of B
uniform vec4 uKind;     // key scale of A and B, 1 when A or B is loose sand
uniform vec3 uKeyA, uKeyB, uSkyA, uSkyB, uEye, uSand;
uniform vec4 uGlow;
uniform float uMix, uTime, uCount, uMotion, uRise;
uniform int uStride;
uniform bool uLoose;   // a few grains are drawn twice: once in their place, once in the wind
out vec3 vColour;
flat out float vPixels;

void main() {
  int id = uLoose ? gl_VertexID * 71 + 13 : gl_VertexID * uStride;
  float k = float(id), rank = k / uCount, r1 = hash1(k * 1.37 + 0.5), r2 = hash1(k * 2.11 + 7.3), r3 = hash1(k * 0.73 + 19.1);
  // a front of wind crosses the picture from left to right
  float t = clamp(uMix * 2.1 - (rank * 0.72 + r1 * 0.28) * 1.1, 0.0, 1.0);
  float e = t * t * (3.0 - 2.0 * t), arc = 4.0 * t * (1.0 - t);
  Grain a = pick(uPlaceA, uLookA, uBoxA, uKind.x, id), b = pick(uPlaceB, uLookB, uBoxB, uKind.y, id);
  if (uKind.z > 0.5) { a.place.x = mod(a.place.x + uTime * (1.5 + r2 * 4.0) + 75.0, 150.0) - 75.0; a.place.y += height(a.place.xz) + r3 * r3 * 0.25; }
  if (uKind.w > 0.5) { b.place.x = mod(b.place.x + uTime * (1.5 + r2 * 4.0) + 75.0, 150.0) - 75.0; b.place.y += height(b.place.xz) + r3 * r3 * 0.25; }

  vec3 p, n = normalize(mix(a.normal, b.normal, e));
  float size = 1.0, settled = 1.0 - min(arc * 6.0, 1.0);
  if (uMotion > 0.5) {
    p = mix(a.place, b.place, e);
    // grains gather into gusts that wave across the picture
    float gust = floor(r3 * 16.0), h1 = hash1(gust * 3.7 + 1.0), h2 = hash1(gust * 5.3 + 2.0), h3 = hash1(gust * 7.9 + 3.0);
    float scale = mix(uSize.y, uSize.w, e) / 90.0;
    vec3 stream = vec3(p.x + (8.0 + h1 * 26.0) * scale, (1.2 + h2 * h2 * 26.0) * scale, (h3 - 0.5) * 60.0 * scale);
    float along = stream.x / scale;
    stream.y += (sin(along * 0.13 + t * 4.0 + h1 * TAU) * 2.4 + (r1 - 0.5) * (1.0 + h1 * 5.0)) * scale;
    stream.z += (cos(along * 0.1 + t * 3.0 + h2 * TAU) * 4.0 + (r2 - 0.5) * 5.0) * scale;
    stream.y = max(stream.y, 0.15);
    p = mix(p, stream, arc * 0.86);
    size += arc * 0.12;
  } else {
    p = t < 0.5 ? a.place : b.place;
    size = abs(t * 2.0 - 1.0);
  }

  // the first arrival: grains climb out of the sand
  float climb = clamp(uRise * 1.9 - r1 * 0.5 - clamp(p.y / 14.0, 0.0, 1.0) * 0.4, 0.0, 1.0);
  climb = 1.0 - pow(1.0 - climb, 3.0);
  p.y = mix(-0.4, p.y, climb);
  p.xz += (1.0 - climb) * vec2(r2 - 0.5, r3 - 0.5) * 9.0;

  // the wind keeps taking a few of them
  float worn = 0.0;
  if (uLoose) {
    float f = fract(uTime * (0.07 + r3 * 0.09) + r1);
    worn = smoothstep(0.0, 0.25, f);
    p += vec3(f * f * (9.0 + r3 * 12.0), f * (0.4 + r1 * 1.6) + sin(f * 9.0 + r1 * 6.0) * 0.4, sin(f * 5.0 + r3 * 9.0) * f * 1.4);
    size *= (1.0 - f * f) * settled * climb;
  }
  // flames flicker
  float flame = step(1.62, a.key) * uGlow.x * (1.0 - t) + step(1.62, b.key) * uGlow.y * t;
  if (flame > 0.5) { float f = p.y * 0.55; p.x += sin(uTime * 7.0 + p.y * 3.4 + r1) * 0.13 * f; p.z += cos(uTime * 6.1 + p.y * 2.9) * 0.1 * f; p.y *= 0.92 + 0.14 * sin(uTime * 8.3 + floor(r1 * 4.0) * 1.6); }

  vec3 eye = uEye - p;
  float d = length(eye);
  float facing = dot(n, eye) / d;
  float kept = uLoose ? 1.0 : mix(1.0, smoothstep(-0.06, 0.08, facing), settled);
  gl_Position = blow(projectionMatrix * viewMatrix * vec4(p, 1.0), r3);
  float px = mix(wide(uSize.xy, d), wide(uSize.zw, d), e) * size * kept;
  vPixels = max(px, 1.0);
  gl_PointSize = vPixels;
  if (px < 0.25) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);

  float flicker = 0.9 + 0.1 * sin(uTime * 9.0) * sin(uTime * 5.3 + 1.0);
  vec3 la = uSkyA * a.sky + uKeyA * a.key * mix(1.0, flicker, uGlow.x), lb = uSkyB * b.sky + uKeyB * b.key * mix(1.0, flicker, uGlow.y);
  vec3 c = mix(a.colour * la, b.colour * lb, e);
  // whatever flies is sand again
  c = mix(c, mix(uKeyA + uSkyA, uKeyB + uSkyB, e) * uSand * (0.62 + r1 * 0.4), max(worn, min(arc * 1.5, 1.0) * 0.86));
  vColour = screen(mix(c, uHaze, hazeAt(d) * 0.85));
}`

/** Round when there is room for a circle, square when there is not. */
export const grainsFragment = /* glsl */ `
precision highp float;
in vec3 vColour;
flat in float vPixels;
out vec4 colour;
void main() {
  vec2 q = gl_PointCoord * 2.0 - 1.0;
  float d = dot(q, q);
  if (vPixels > 2.4 && d > 1.0) discard;
  float bead = vPixels > 4.0 ? 1.06 - 0.16 * d - 0.1 * q.y : 1.0;
  colour = vec4(vColour * bead, 1.0);
}`

export const caravanVertex = /* glsl */ `
${tools}
${sand}
${haze}
${grain}
uniform highp usampler2D uPlace, uLook;
uniform vec4 uBox;
uniform vec2 uGrain;
uniform vec3 uKey, uSky, uSun, uEye, uSand;
uniform float uWalk, uLoop, uShow, uTime, uFlat, uMotion, uStroll;
uniform vec4 uTrack;    // depth of the path, its swing, its wave length, its shift
in vec4 aSpot;          // place in the line, sideways, step, colour
out vec3 vColour;
flat out float vPixels;

float track(float x) { return uTrack.x + sin(x / uTrack.z + uTrack.w) * uTrack.y; }

void main() {
  Grain g = pick(uPlace, uLook, uBox, 1.0, gl_VertexID);
  int leg = int(g.key * 255.0 + 0.5);
  vec3 p = g.place, n = g.normal;
  float r = hash1(float(gl_VertexID) * 1.7 + aSpot.z * 13.0), r2 = hash1(float(gl_VertexID) * 0.91 + 3.0);
  float x = mod(aSpot.x + uWalk, uLoop) - uLoop * 0.5;

  // camels pace: both legs of one side move together
  float step1 = (uWalk + aSpot.x) / 2.1 * TAU + aSpot.z;
  if (leg > 0) {
    bool front = leg < 3;
    float s = step1 + (leg % 2 == 1 ? 0.0 : TAU * 0.5) + (front ? 0.0 : 0.5);
    vec2 hip = front ? vec2(0.62, 1.28) : vec2(-0.7, 1.32);
    float down = smoothstep(hip.y + 0.05, hip.y - 0.4, p.y), angle = sin(s) * 0.36 * down * uStroll;
    vec2 q = p.xy - hip;
    p.xy = hip + vec2(q.x * cos(angle) - q.y * sin(angle), q.x * sin(angle) + q.y * cos(angle));
    float lift = max(0.0, cos(s)) * smoothstep(0.95, 0.1, g.place.y) * uStroll;
    p.y += lift * 0.2; p.x -= lift * 0.1;
  }
  p.y += (sin(step1 * 2.0) * 0.03) * uStroll * smoothstep(0.2, 1.2, g.place.y);
  p.z += sin(step1) * 0.05 * p.y * 0.4 * uStroll;
  if (g.place.x > 1.0) p.y += sin(step1 * 2.0 + 0.9) * 0.05 * (g.place.x - 1.0) * uStroll;

  float ahead = track(x + 1.0) - track(x - 1.0), turn = atan(ahead, 2.0), c = cos(turn), s = sin(turn);
  float side = aSpot.y;
  vec3 foot = vec3(x - s * side, 0.0, track(x) + c * side);
  float back = height(foot.xz - vec2(c, s) * 0.7), front = height(foot.xz + vec2(c, s) * 0.7);
  vec3 q = vec3(p.x * c - p.z * s, p.y + (back + front) * 0.5 + (front - back) / 1.4 * clamp(p.x, -1.2, 1.2), p.x * s + p.z * c);
  p = foot + q;
  n = vec3(n.x * c - n.z * s, n.y, n.x * s + n.z * c);

  // appears from the sand and is blown back into it
  float edge = smoothstep(uLoop * 0.5, uLoop * 0.5 - 7.0, abs(x));
  float here = clamp(uShow * edge * 1.8 - r * 0.8, 0.0, 1.0);
  float gone = 1.0 - here;
  if (uMotion > 0.5) p += gone * gone * vec3(5.0 + r2 * 9.0, 0.5 + r * 3.0, (r2 - 0.5) * 4.0);

  vec3 light, tone;
  if (uFlat > 0.5) {
    float lift = max(p.y - height(p.xz), 0.0);
    p.xz -= uSun.xz * lift / max(uSun.y, 0.22);
    p.y = height(p.xz) + 0.05;
    tone = uSand; light = uSky * 0.85;
  } else {
    tone = g.colour;
    // every camel wears a cloth of its own colour
    if (tone.r > tone.g * 2.4 && leg == 0 && abs(g.place.x) < 0.75) {
      float weight = tone.r * 1.25;
      if (aSpot.w > 0.66) tone = vec3(0.95, 0.47, 0.03) * weight;
      else if (aSpot.w > 0.33) tone = vec3(0.03, 0.09, 0.62) * weight * 1.3;
    }
    light = uSky * g.sky + uKey * max(dot(n, uSun), 0.0);
  }
  vec3 eye = uEye - p;
  float d = length(eye), facing = uFlat > 0.5 ? 1.0 : dot(n, eye) / d;
  gl_Position = blow(projectionMatrix * viewMatrix * vec4(p, 1.0), r);
  float px = uPixels * uGrain.x / d * here * smoothstep(-0.06, 0.08, facing) * (uFlat > 0.5 ? 1.5 : 1.0);
  vPixels = max(px, 1.0);
  gl_PointSize = vPixels;
  if (here <= 0.0 || px < 0.2) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  vColour = screen(mix(tone * light, uHaze, hazeAt(d)));
}`

export const starsVertex = /* glsl */ `
${tools}
uniform float uTime, uNight, uMoonlight, uSharp;
uniform vec2 uQuiet;          // how much the stars step back behind text on the left and below
uniform vec2 uSpot, uReach;   // the moon hides the stars behind it
in vec4 aStar;          // direction, brightness
out vec3 vColour;
void main() {
  gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * aStar.xyz * 800.0, 1.0);
  float r = hash1(float(gl_VertexID) * 1.9 + 2.0);
  // moonlight hides the faint stars first
  float seen = smoothstep(uMoonlight * 0.5 - 0.12, uMoonlight * 0.5 + 0.1, aStar.w);
  float twinkle = 0.78 + 0.22 * sin(uTime * (1.2 + r * 2.6) + r * 40.0);
  float light = (0.3 + aStar.w * aStar.w * 1.6) * seen * twinkle * uNight * smoothstep(0.0, 0.14, aStar.y);
  vec2 spot = gl_Position.xy / gl_Position.w;
  light *= smoothstep(0.96, 1.02, length((spot - uSpot) / uReach));
  light *= (1.0 - uQuiet.x * smoothstep(0.22, 0.06, spot.x)) * (1.0 - uQuiet.y * smoothstep(0.2, 0.0, spot.y));
  gl_PointSize = uSharp * (1.5 + aStar.w * aStar.w * 3.2);
  vColour = mix(vec3(1.0, 0.83, 0.68), vec3(0.72, 0.87, 1.0), r) * light;
  if (light < 0.01) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`

export const starsFragment = /* glsl */ `
precision highp float;
in vec3 vColour;
out vec4 colour;
void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; colour = vec4(vColour * smoothstep(1.0, 0.1, dot(q, q)), 0.0); }`

export const moonVertex = /* glsl */ `
${tools}
uniform vec3 uCentre, uLit;
uniform vec2 uSpot, uReach;   // the disc on the screen: its middle and its radius
uniform float uWide, uGrain, uNight, uRise, uTime;
in vec4 aPoint;        // place on the sphere, 1 for grains that the wind takes
out vec4 vColour;
float value(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); float s = 0.0; for (int k = 0; k < 8; k++) { vec3 o = vec3(k & 1, (k >> 1) & 1, k >> 2); vec3 w = mix(1.0 - f, f, o); s += w.x * w.y * w.z * hash2((i + o).xy + (i + o).z * 17.3); } return s; }
void main() {
  float r = hash1(float(gl_VertexID) * 1.31 + 4.0), r2 = hash1(float(gl_VertexID) * 0.77);
  float seas = smoothstep(0.42, 0.62, value(aPoint.xyz * 2.1 + 3.7) * 0.7 + value(aPoint.xyz * 5.0) * 0.3);
  vec3 n = normalize(aPoint.xyz + (vec3(value(aPoint.xyz * 14.0), value(aPoint.xyz * 14.0 + 9.0), value(aPoint.xyz * 14.0 + 21.0)) - 0.5) * 0.35);
  float lit = smoothstep(-0.02, 0.4, dot(n, uLit));
  float here = clamp(uRise * 1.5 - r * 0.5, 0.0, 1.0);
  vec2 q = aPoint.xy * (1.0 + (1.0 - here) * (1.0 + r2 * 2.5));
  float fade = 1.0;
  if (aPoint.w > 0.5) { float f = fract(uTime * 0.06 + r); q.x += f * f * 0.7; fade = 1.0 - f; }
  // round on every screen: only the depth comes from its place in the sky
  vec4 centre = projectionMatrix * viewMatrix * vec4(uCentre, 1.0);
  gl_Position = vec4(uSpot + q * uReach, centre.z / centre.w, 1.0);
  gl_PointSize = uWide * uGrain;
  float glow = lit * mix(1.0, 0.62, seas) * (0.9 + r * 0.16);
  vec3 tone = mix(vec3(0.05, 0.12, 0.16), vec3(1.0, 0.95, 0.84), glow);
  vColour = vec4(tone, uNight * here * fade * mix(0.32, 1.0, smoothstep(0.0, 0.18, lit)));
  if (aPoint.z < -0.08 || vColour.a < 0.01) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`

export const moonFragment = /* glsl */ `
precision highp float;
in vec4 vColour;
out vec4 colour;
void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; if (dot(q, q) > 1.0) discard; colour = vec4(vColour.rgb * vColour.a, vColour.a); }`
