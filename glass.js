/* Glass slabs in the hero, drawn with plain WebGL */
{
const canvas = document.getElementById('glass'), glow = document.getElementById('glow');
const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
const calm = matchMedia('(prefers-reduced-motion: reduce)');
if (gl) {
  const VS = `attribute vec3 p,n;attribute vec2 u;uniform mat4 vp,m;uniform vec3 s;varying vec3 w,N;varying vec2 q,d;
void main(){vec4 a=m*vec4(p*s,1.);w=a.xyz;N=mat3(m)*n;
d=abs(n.x)>.5?s.zy:abs(n.y)>.5?s.xz:s.xy;q=u*d;gl_Position=vp*a;}`;
  const FS = `precision highp float;varying vec3 w,N;varying vec2 q,d;uniform vec3 eye;uniform float t,back;
void main(){vec3 n=normalize(N),v=normalize(eye-w);
float e=min(min(q.x,d.x-q.x),min(q.y,d.y-q.y));
float thin=step(min(d.x,d.y),.3);
float rim=exp(-e*70.)+.22*exp(-e*9.);
float fres=pow(1.-abs(dot(n,v)),2.2);
float along=dot(w,normalize(vec3(.55,.8,.2)));
float sheen=pow(.5+.5*sin(along*1.55+n.x*2.4+t*.45),5.);
float light=rim*(.35+.9*sheen+.3*fres)+(1.-thin)*(sheen*.62+fres*.14)+thin*(.12+.5*sheen);
light*=mix(1.,.5,back);
vec3 c=mix(vec3(.10,.42,.33),vec3(.62,1.,.86),clamp(light*1.1,0.,1.))*light;
float a=mix(.30,.12,back)+light*.45;
gl_FragColor=vec4(c+vec3(.006,.022,.018)*a,clamp(a,0.,1.));}`;
  const compile = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog); gl.useProgram(prog);

  /* unit cube, counter-clockwise faces */
  const data = [];
  for (let axis = 0; axis < 3; axis++) for (const side of [-1, 1]) {
    const quad = side > 0 ? [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]] : [[0, 0], [1, 1], [1, 0], [0, 0], [0, 1], [1, 1]];
    for (const [a, b] of quad) {
      const p = [0, 0, 0], n = [0, 0, 0], i = (axis + 1) % 3, j = (axis + 2) % 3;
      p[axis] = side / 2; p[i] = a - .5; p[j] = b - .5; n[axis] = side;
      // uv follows the size swizzle in the vertex shader
      const uv = axis === 0 ? [p[2] + .5, p[1] + .5] : axis === 1 ? [p[0] + .5, p[2] + .5] : [p[0] + .5, p[1] + .5];
      data.push(...p, ...n, ...uv);
    }
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
  [['p', 3, 0], ['n', 3, 12], ['u', 2, 24]].forEach(([name, size, off]) => {
    const l = gl.getAttribLocation(prog, name);
    gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 32, off);
  });
  const U = Object.fromEntries(['vp', 'm', 's', 'eye', 't', 'back'].map(k => [k, gl.getUniformLocation(prog, k)]));

  /* column-major matrices */
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
  const move = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
  const rx = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); };
  const ry = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); };
  const rz = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };

  /* two leaning slabs and a crossbar make an A, two plates cross it */
  const slabs = [
    { s: [.2, 4.5, 2.1], at: [-1.02, 0, 0], z: -.47 },
    { s: [.2, 4.5, 2.1], at: [1.02, 0, 0], z: .47 },
    { s: [2.3, .2, 2.1], at: [0, -.6, 0], z: 0 },
    { s: [1.5, 3.5, .18], at: [.55, .75, -1.5], z: 0 },
    { s: [2.7, 1.9, .18], at: [-.75, -.35, 1.35], z: .06 }
  ];
  const eye = [0, 0, 8.6];
  let mx = 0, my = 0, x = 0, y = 0, shown = true, frame = 0;
  const soft = glow.getContext('2d'), tiny = document.createElement('canvas'), small = tiny.getContext('2d');

  function render(time) {
    const dpr = Math.min(devicePixelRatio || 1, 2), w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; glow.width = 72; glow.height = Math.max(1, Math.round(72 * h / w)); tiny.width = 144; tiny.height = glow.height * 2; }
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const t = time / 1000, f = 1 / Math.tan(.33), asp = w / h, fit = Math.min(1, asp / .95), near = .1, far = 40;
    const proj = new Float32Array([f * fit / asp, 0, 0, 0, 0, f * fit, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0]);
    gl.uniformMatrix4fv(U.vp, false, mul(proj, move(-eye[0], -eye[1], -eye[2])));
    gl.uniform3fv(U.eye, eye); gl.uniform1f(U.t, t);
    x += (mx - x) * .05; y += (my - y) * .05;
    const world = mul(rx(.32 + y * .16 + Math.sin(t * .31) * .05), mul(ry(-.58 + x * .26 + Math.sin(t * .22) * .16), rz(-.1)));
    const list = slabs.map(o => { const m = mul(world, mul(move(...o.at), rz(o.z))); return { s: o.s, m, d: m[14] }; }).sort((a, b) => a.d - b.d);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.CULL_FACE);
    for (const o of list) {
      gl.uniformMatrix4fv(U.m, false, o.m); gl.uniform3fv(U.s, o.s);
      gl.cullFace(gl.FRONT); gl.uniform1f(U.back, 1); gl.drawArrays(gl.TRIANGLES, 0, 36);
      gl.cullFace(gl.BACK); gl.uniform1f(U.back, 0); gl.drawArrays(gl.TRIANGLES, 0, 36);
    }
    /* a tiny copy, stretched by CSS, is the light around the glass */
    small.clearRect(0, 0, 144, tiny.height); small.imageSmoothingQuality = 'high';
    small.drawImage(canvas, 0, 0, 144, tiny.height);
    soft.clearRect(0, 0, glow.width, glow.height); soft.imageSmoothingQuality = 'high';
    soft.globalCompositeOperation = 'lighter';
    for (const [dist, taps, alpha] of [[2, 8, .09], [5, 12, .05]]) for (let k = 0; k < taps; k++) {
      const an = k / taps * Math.PI * 2;
      soft.globalAlpha = alpha;
      soft.drawImage(tiny, Math.cos(an) * dist, Math.sin(an) * dist, glow.width, glow.height);
    }
  }
  const loop = time => { frame = 0; render(time); if (shown && !calm.matches && !document.hidden) frame = requestAnimationFrame(loop); };
  const wake = () => { if (!frame) frame = requestAnimationFrame(loop); };
  new IntersectionObserver(e => { shown = e[0].isIntersecting; if (shown) wake(); }).observe(canvas);
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  addEventListener('resize', wake); document.addEventListener('visibilitychange', wake); calm.addEventListener('change', wake);
  wake();
}
}
