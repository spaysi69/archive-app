/*
 * The commune's emblem drawing itself: the film that opens SIGRAM on the computers, made small for a telephone. Two images:
 * film-color (the paint) and film-time (red: when each stroke of ink comes, green: when each colour comes, blue: the ink).
 * It runs in a worker where the telephone can, so that opening the map behind it never makes it stumble.
 */
(() => {
  const VIEW = [394, 60, 1258, 1590], SPAN = 12, LAND = 3;   // the part of the drawing's own coordinates that the canvas shows
  // seconds on the telephone → seconds of the film: roads, emblem, then the commune's name
  const KEY = [[0, 0], [.45, 1.06], [2, 7.1], [2.55, 11.5], [9, 12]];
  const at = t => { let i = 0; while (i < KEY.length - 2 && t > KEY[i + 1][0]) i++; const [a, x] = KEY[i], [b, y] = KEY[i + 1]; return x + (y - x) * Math.min(1, (t - a) / (b - a)); };
  const FS = `#version 300 es
precision highp float; uniform sampler2D uC, uT; uniform vec2 uRes; uniform float t, gear, crown, roads, fade, drop, sheen, word, night; out vec4 o;
const vec4 V = vec4(${VIEW.map(v => v.toFixed(1))}); const vec4 CROP = vec4(424., 160., 1198., 1430.);
vec4 acc = vec4(0.); void over(vec3 c, float a) { a = clamp(a, 0., 1.); acc = vec4(c * a, a) + acc * (1. - a); }
float paint(vec2 uv) { vec4 c = texture(uC, uv); return c.a * smoothstep(0., .12, t - texture(uT, uv).g * ${SPAN}.); }
void main() {
  vec2 p = V.xy + vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uRes * V.zw, q = p; float px = V.z / uRes.x; bool hide = false;
  vec2 g = p - vec2(1015., 897.); if (gear != 0. && dot(g, g) < 92. * 92.) { float c = cos(-gear), s = sin(-gear); q = vec2(1015., 897.) + vec2(c * g.x - s * g.y, s * g.x + c * g.y); }
  bool top = (p.y < 424. && p.x > 757. && p.x < 1268.) || (p.y < 300. && p.x > 725. && p.x < 1300.); if (top && crown != 0.) { q = p + vec2(0., crown); hide = q.y >= 424.; }
  vec2 uv = (q - CROP.xy) / CROP.zw; float logo = 0.;
  if (!hide && uv.x > 0. && uv.y > 0. && uv.x < 1. && uv.y < 1.) {
    vec4 C = texture(uC, uv), T = texture(uT, uv); float ac = t - T.g * ${SPAN}., ai = t - T.r * ${SPAN}.;
    float wet = exp(-max(ac, 0.) / .35), a = C.a * smoothstep(0., .12, ac) * mix(.72, 1., smoothstep(0., .9, ac)); over(mix(C.rgb, C.rgb * C.rgb, .28 * wet), a);
    vec3 ink = mix(vec3(.122, .125, .114), vec3(.10, .15, .27), .6 * exp(-max(ai, 0.) / .4)); float name = step(1250., p.y);
    if (night > .5) { vec2 d = vec2(5.5) / CROP.zw; float n = max(max(paint(uv + vec2(d.x, 0.)), paint(uv - vec2(d.x, 0.))), max(paint(uv + vec2(0., d.y)), paint(uv - vec2(0., d.y)))); ink = mix(vec3(.93, .95, .94), ink, n * (1. - name)); }
    float ia = T.b * smoothstep(0., .06, ai) * mix(1., word, name); over(ink, ia); logo = max(a, ia);
  }
  if (fade > 0.) {   // four roads in the emblem's colours run in and meet at the crossroads of the shield
    vec2 c = p - vec2(1013., 700.); vec2 D[4]; D[0] = normalize(vec2(-191., -270.)); D[1] = normalize(vec2(194., -270.)); D[2] = normalize(vec2(212., 198.)); D[3] = normalize(vec2(-213., 198.));
    vec3 K[4]; K[0] = vec3(.278, .714, .404); K[1] = vec3(.125, .663, .882); K[2] = vec3(.93, .80, .10); K[3] = vec3(.91, .125, .176);
    for (int i = 0; i < 4; i++) { float along = dot(c, D[i]), off = abs(dot(c, vec2(-D[i].y, D[i].x))), w = 4.2; over(K[i], (1. - smoothstep(w - px, w + px, off)) * smoothstep(roads - px, roads + px, along) * (1. - smoothstep(roads + 210., roads + 330., along)) * fade); }
  }
  if (drop > 0. && drop < 1.) { float r = length(p - vec2(1013., 700.)), R = 5. + 12. * (1. - pow(1. - drop, 4.)); over(mix(vec3(.10, .13, .22), vec3(.93), night), (1. - smoothstep(R - px, R + px, r)) * (1. - smoothstep(.2, .7, drop))); }
  if (sheen > -9000.) { float s = dot(p - vec2(1023., 880.), normalize(vec2(1., .42))); acc.rgb += exp(-pow((s - sheen) / 80., 2.)) * logo * .3 * acc.a; }
  o = vec4(min(acc.rgb, vec3(acc.a)), acc.a);
}`;
  const cl = x => Math.min(1, Math.max(0, x)), part = (t, a, b) => cl((t - a) / (b - a)), soft = x => x * x * (3 - 2 * x), inout = x => x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
  const picture = async u => { const r = await fetch(u); if (!r.ok) throw new Error(u); return createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); };

  /** plays on the canvas; tell('start'), then tell('end'). Returns { skip, land } */
  self.Film = async function (cv, base, night, tell) {
    const [C, T] = await Promise.all([picture(base + 'lib/film-color.webp'), picture(base + 'lib/film-time.webp')]);
    const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) throw new Error('webgl2');
    const pr = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, '#version 300 es\nin vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }'], [gl.FRAGMENT_SHADER, FS]]) { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(pr, x); }
    gl.linkProgram(pr); gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    [C, T].forEach((im, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); im.close(); });
    const U = n => gl.getUniformLocation(pr, n), u = Object.fromEntries(['uC', 'uT', 'uRes', 't', 'gear', 'crown', 'roads', 'fade', 'drop', 'sheen', 'word', 'night'].map(n => [n, U(n)])); gl.uniform1i(u.uC, 0); gl.uniform1i(u.uT, 1); gl.uniform2f(u.uRes, cv.width, cv.height); gl.uniform1f(u.night, night ? 1 : 0); gl.viewport(0, 0, cv.width, cv.height);
    let now = 0, last = 0, ended = false, landing = 0;
    const draw = () => {
      const t = at(now), s = part(now, 2.45, LAND);
      gl.uniform1f(u.t, t); gl.uniform1f(u.gear, -2 * Math.PI * inout(part(t, 3.3, 5.6))); gl.uniform1f(u.crown, 70 * (1 - part(t, 5.4, 6.6)) ** 4); gl.uniform1f(u.roads, 300 * (1 - part(t, 0, 1.06)) ** 1.7); gl.uniform1f(u.fade, 1 - soft(part(t, 1.05, 1.9))); gl.uniform1f(u.drop, part(t, 1.02, 2.2));
      gl.uniform1f(u.sheen, s > 0 && s < 1 ? -900 + 1800 * inout(s) : -99999); gl.uniform1f(u.word, landing ? 1 - part(now, landing, landing + .16) : 1); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const next = self.requestAnimationFrame ? f => self.requestAnimationFrame(f) : f => setTimeout(() => f(performance.now()), 16);
    // a frame that comes late does not make the drawing jump: it goes on from where it was
    const step = ms => { now += last ? Math.min(.05, (ms - last) / 1000) : 0; last = ms; draw(); if (now >= LAND && !ended) { ended = true; tell('end'); } if (landing && now > landing + .2) return gl.finish(); next(step); };
    draw(); tell('start'); next(step);
    return { skip() { if (now < 2.6) now = 2.6; if (!ended) { ended = true; tell('end'); } }, land() { landing = now; } };
  };
  if (!self.document) { let f; self.onmessage = e => { const m = e.data; if (m.canvas) f = self.Film(m.canvas, m.base, m.night, x => self.postMessage(x)).then(x => x, e => { self.postMessage('fail ' + (e && e.message)); return null; }); else f && f.then(x => x && x[m]()); }; }
})();
