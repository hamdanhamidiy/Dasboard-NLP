import * as THREE from 'three';
import { N, formation, type FormName, type Label } from './formations';

const VERT = /* glsl */ `
precision highp sampler2D;
uniform sampler2D uA, uB;
uniform mat4 uGA, uGB;
uniform float uMix, uTime, uScan, uKoranA, uKoranB, uCalm;
uniform vec3 uPal[5];
uniform vec4 uKeep[4]; // kotak teks hero dalam NDC: garis di dalamnya mengecil sampai hilang
attribute vec2 aSeed; // x: jeda acak, y: urutan baca 0..1
varying vec3 vCol; varying vec3 vN; varying float vDepth;
vec4 cell(sampler2D t, int i, int k){ int q = i * 2 + k; return texelFetch(t, ivec2(q % 128, q / 128), 0); }
void place(sampler2D t, mat4 G, float koran, out vec3 p, out vec3 n, out vec3 col){
  vec4 a = cell(t, gl_InstanceID, 0), b = cell(t, gl_InstanceID, 1);
  float c = cos(a.w), s = sin(a.w);
  mat3 R = mat3(1.,0.,0., 0.,c,s, 0.,-s,c);
  vec3 at = a.xyz;
  at.y += koran * .16 * sin(at.x * .42 + at.z * .5 - uTime * .7) * (1. - uCalm);
  float room = 1.;
  if (koran > .5) {
    vec4 q = projectionMatrix * viewMatrix * (G * vec4(at, 1.));
    vec2 s2 = q.xy / q.w;
    for (int i = 0; i < 4; i++) {
      vec2 d = max(uKeep[i].xy - s2, s2 - uKeep[i].zw);
      room = min(room, smoothstep(.02, .16, max(d.x, d.y)));
    }
  }
  p = (G * vec4(at + R * (position * b.xyz * room), 1.)).xyz;
  n = mat3(G) * (R * normal);
  col = uPal[int(b.w + .5)];
  // Di lembar koran warna baru muncul setelah garis pemindai lewat.
  float seen = smoothstep(aSeed.y - .01, aSeed.y + .03, uScan);
  float edge = exp(-pow((aSeed.y - uScan) * 26., 2.));
  col = mix(col, mix(uPal[0], col, seen) + edge * .22 * step(uScan, 1.02), koran);
}
void main(){
  float m = clamp(uMix * 1.7 - aSeed.x * .7, 0., 1.);
  m = m * m * (3. - 2. * m);
  vec3 pa, pb, na, nb, ca, cb;
  place(uA, uGA, uKoranA, pa, na, ca);
  place(uB, uGB, uKoranB, pb, nb, cb);
  vec3 p = mix(pa, pb, m);
  float air = sin(m * 3.14159);
  float k = aSeed.x * 40.;
  p += air * vec3(sin(k * 1.7), .55 + .6 * sin(k), cos(k * 2.3)) * .75;
  vN = normalize(mix(na, nb, m) + 1e-4);
  vCol = mix(ca, cb, m);
  vec4 mv = viewMatrix * vec4(p, 1.);
  vDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}`;

const FRAG = /* glsl */ `
uniform vec3 uBg;
varying vec3 vCol; varying vec3 vN; varying float vDepth;
void main(){
  float l = dot(normalize(vN), normalize(vec3(-.35, .85, .5)));
  vec3 c = vCol * (.74 + .3 * max(l, 0.)) + .05 * max(l, 0.);
  c = mix(c, uBg, smoothstep(21., 36., vDepth) * .92);
  gl_FragColor = vec4(c, 1.);
  #include <colorspace_fragment>
}`;

const FOV = 28;
const DIST = 19;
const VIEW_H = 2 * DIST * Math.tan(((FOV / 2) * Math.PI) / 180);

export interface Projected { label: Label; x: number; y: number; alpha: number }

export class Scene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 80);
  private textures = new Map<FormName, THREE.DataTexture>();
  private geometry = new THREE.InstancedBufferGeometry();
  private material: THREE.ShaderMaterial;
  private w = 1;
  private h = 1;
  private scan = 0;
  private pointer = new THREE.Vector2();
  private lean = new THREE.Vector2();
  private vec = new THREE.Vector3();

  constructor(canvas: HTMLCanvasElement, private calm: boolean) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setClearColor(0, 0);
    this.camera.position.z = DIST;

    const box = new THREE.BoxGeometry(1, 1, 1);
    this.geometry.index = box.index;
    this.geometry.setAttribute('position', box.getAttribute('position'));
    this.geometry.setAttribute('normal', box.getAttribute('normal'));
    this.geometry.instanceCount = N;
    const seed = new Float32Array(N * 2);
    for (let i = 0; i < N; i++) {
      seed[i * 2] = (Math.sin(i * 127.1) * 43758.5453) % 1;
      if (seed[i * 2] < 0) seed[i * 2] += 1;
      seed[i * 2 + 1] = i / N;
    }
    this.geometry.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seed, 2));

    const css = getComputedStyle(document.documentElement);
    const color = (name: string) => new THREE.Color(css.getPropertyValue(name).trim());
    this.material = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: {
        uA: { value: null }, uB: { value: null },
        uGA: { value: new THREE.Matrix4() }, uGB: { value: new THREE.Matrix4() },
        uKeep: { value: Array.from({ length: 4 }, () => new THREE.Vector4(9, 9, 9, 9)) },
        uMix: { value: 0 }, uTime: { value: 0 }, uScan: { value: calm ? 2 : 0 },
        uKoranA: { value: 0 }, uKoranB: { value: 0 }, uCalm: { value: calm ? 1 : 0 },
        uPal: { value: ['--ink', '--neg', '--neu', '--pos', '--pale'].map(color) },
        uBg: { value: color('--bg') },
      },
    });
    const mesh = new THREE.Mesh(this.geometry, this.material);
    mesh.frustumCulled = false;
    this.scene.add(mesh);
  }

  private texture(name: FormName) {
    let t = this.textures.get(name);
    if (!t) {
      const rows = Math.ceil((N * 2) / 128);
      const buffer = new Float32Array(128 * rows * 4);
      buffer.set(formation(name).data);
      t = new THREE.DataTexture(buffer, 128, rows, THREE.RGBAFormat, THREE.FloatType);
      t.needsUpdate = true;
      this.textures.set(name, t);
    }
    return t;
  }

  resize(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, w < 800 ? 2 : 1.75));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  /** Kotak layar (piksel) yang harus tetap kosong supaya teks terbaca. */
  keep(rects: DOMRect[]) {
    this.material.uniforms.uKeep.value.forEach((v: THREE.Vector4, i: number) => {
      const r = rects[i];
      if (r) v.set((r.left / this.w) * 2 - 1, 1 - (r.bottom / this.h) * 2, (r.right / this.w) * 2 - 1, 1 - (r.top / this.h) * 2);
      else v.set(9, 9, 9, 9);
    });
  }

  point(x: number, y: number) {
    this.pointer.set(x, y);
  }

  private group(name: FormName, time: number, out: THREE.Matrix4) {
    const f = formation(name);
    const aspect = this.w / this.h;
    const tall = aspect < 0.95;
    const p = tall ? f.tall : f.wide;
    const width = VIEW_H * aspect;
    // Layar lebar tetapi sempit (tablet) mengecil supaya tidak menabrak teks.
    const fit = tall ? Math.min(1.15, aspect / 0.46) : Math.min(1, aspect / 1.55);
    const s = p.scale * fit;
    const drift = name === 'vektor' && !this.calm ? time * 0.07 : 0;
    const e = new THREE.Euler(p.rx - this.lean.y * 0.05, p.ry + drift + this.lean.x * 0.09, 0);
    out.compose(new THREE.Vector3(p.x * width, p.y * VIEW_H, 0), new THREE.Quaternion().setFromEuler(e), new THREE.Vector3(s, s, s));
    return out;
  }

  /** Mengembalikan posisi label di layar supaya bisa digambar sebagai teks HTML. */
  render(from: FormName, to: FormName, mix: number, time: number, dt: number): Projected[] {
    const u = this.material.uniforms;
    if (!this.calm) {
      this.lean.lerp(this.pointer, Math.min(1, dt * 3));
      if (from === 'koran' || to === 'koran') this.scan = Math.min(1.2, this.scan + dt * 0.36);
      u.uScan.value = this.scan;
    }
    u.uA.value = this.texture(from);
    u.uB.value = this.texture(to);
    this.group(from, time, u.uGA.value);
    this.group(to, time, u.uGB.value);
    u.uKoranA.value = from === 'koran' ? 1 : 0;
    u.uKoranB.value = to === 'koran' ? 1 : 0;
    u.uMix.value = mix;
    u.uTime.value = time;
    this.renderer.render(this.scene, this.camera);

    const name = mix < 0.5 ? from : to;
    const alpha = Math.max(0, 1 - Math.min(mix, 1 - mix) * 7);
    const matrix = mix < 0.5 ? u.uGA.value : u.uGB.value;
    return formation(name).labels.map((label) => {
      this.vec.set(...label.at).applyMatrix4(matrix).project(this.camera);
      return { label, x: (this.vec.x * 0.5 + 0.5) * this.w, y: (-this.vec.y * 0.5 + 0.5) * this.h, alpha };
    });
  }

  dispose() {
    this.textures.forEach((t) => t.dispose());
    this.geometry.dispose();
    this.material.dispose();
    this.renderer.dispose();
  }
}
