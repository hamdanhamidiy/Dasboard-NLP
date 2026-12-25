import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { N, formation, type FormName, type Label } from './formations';

const VERT = /* glsl */ `
precision highp sampler2D;
uniform sampler2D uA, uB;
uniform mat4 uGA, uGB;
uniform float uMix, uTime, uScan, uKoranA, uKoranB, uCalm, uMirror, uFloorA, uFloorB;
uniform vec3 uPointer; // xy: NDC, z: kekuatan
uniform vec3 uPal[5];
uniform vec4 uKeep[4]; // kotak teks hero dalam NDC: garis di dalamnya mengecil sampai hilang
attribute vec2 aSeed; // x: jeda acak, y: urutan baca 0..1
varying vec3 vCol; varying vec3 vN; varying vec3 vView; varying float vDepth; varying float vFade;
vec4 cell(sampler2D t, int i, int k){ int q = i * 2 + k; return texelFetch(t, ivec2(q % 128, q / 128), 0); }
void place(sampler2D t, mat4 G, float koran, float hasFloor, out vec3 p, out vec3 n, out vec3 col){
  vec4 a = cell(t, gl_InstanceID, 0), b = cell(t, gl_InstanceID, 1);
  float c = cos(a.w), s = sin(a.w);
  mat3 R = mat3(1.,0.,0., 0.,c,s, 0.,-s,c);
  vec3 at = a.xyz;
  at.y += koran * .16 * sin(at.x * .42 + at.z * .5 - uTime * .7) * (1. - uCalm);
  // Kursor mengangkat garis di sekitarnya.
  vec4 q0 = projectionMatrix * viewMatrix * (G * vec4(at, 1.));
  vec2 away = (q0.xy / q0.w - uPointer.xy) * vec2(1.5, 1.);
  float near = exp(-dot(away, away) * 16.) * uPointer.z * koran;
  at.y += near * .9;
  float room = 1.;
  if (koran > .5) {
    vec4 q = projectionMatrix * viewMatrix * (G * vec4(at, 1.));
    vec2 s2 = q.xy / q.w;
    for (int i = 0; i < 4; i++) {
      vec2 d = max(uKeep[i].xy - s2, s2 - uKeep[i].zw);
      room = min(room, smoothstep(.02, .16, max(d.x, d.y)));
    }
  }
  vec3 lp = at + R * (position * b.xyz * room);
  // Salinan kedua digambar terbalik sebagai pantulan lantai.
  if (uMirror > .5) lp = hasFloor > .5 ? vec3(lp.x, -lp.y - .05, lp.z) : vec3(0.);
  p = (G * vec4(lp, 1.)).xyz;
  n = mat3(G) * (R * normal);
  col = uPal[int(b.w + .5)];
  // Tiap kalimat sedikit berbeda terangnya, dan cahaya merambat naik di menara.
  float beat = exp(-pow(fract(at.y * .11 - uTime * .12 * (1. - uCalm)) - .5, 2.) * 90.);
  col *= mix(.6 + .6 * aSeed.x * aSeed.x + beat * .5 * hasFloor, .5 + .55 * aSeed.x + near * 1.3, koran);
  if (uMirror > .5) col *= .26 * exp(-at.y * .95);
  // Di lembar koran warna baru muncul setelah garis pemindai lewat.
  float seen = smoothstep(aSeed.y - .01, aSeed.y + .03, uScan);
  float edge = exp(-pow((aSeed.y - uScan) * 26., 2.));
  col = mix(col, mix(uPal[0], col, seen) + edge * .22 * step(uScan, 1.02), koran);
}
void main(){
  float m = clamp(uMix * 1.7 - aSeed.x * .7, 0., 1.);
  m = m * m * (3. - 2. * m);
  vec3 pa, pb, na, nb, ca, cb;
  place(uA, uGA, uKoranA, uFloorA, pa, na, ca);
  place(uB, uGB, uKoranB, uFloorB, pb, nb, cb);
  vec3 p = mix(pa, pb, m);
  float air = sin(m * 3.14159);
  float k = aSeed.x * 40.;
  p += air * vec3(sin(k * 1.7), .55 + .6 * sin(k), cos(k * 2.3)) * .75;
  vN = normalize(mix(na, nb, m) + 1e-4);
  vCol = mix(ca, cb, m) * (1. + air * .9);
  vFade = uMirror > .5 ? 1. - air : 1.;
  vec4 mv = viewMatrix * vec4(p, 1.);
  vDepth = -mv.z;
  vView = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`;

const FRAG = /* glsl */ `
uniform vec3 uBg;
varying vec3 vCol; varying vec3 vN; varying vec3 vView; varying float vDepth; varying float vFade;
void main(){
  if (vFade < .3) discard;
  float l = dot(normalize(vN), normalize(vec3(-.35, .85, .5)));
  float rim = pow(1. - max(dot(normalize(vN), vView), 0.), 3.);
  vec3 c = vCol * (.42 + .85 * max(l, 0.) + rim * .7);
  c = mix(c, uBg, smoothstep(21., 36., vDepth) * .92);
  gl_FragColor = vec4(c, 1.);
}`;

/** Langit malam: cahaya biru di belakang susunan garis, plus butiran halus supaya gradasinya tidak bergaris. */
const SKY = /* glsl */ `
uniform vec3 uBg, uGlow; uniform vec2 uCentre; uniform float uAspect;
varying vec2 vUv;
void main(){
  vec2 d = (vUv - uCentre) * vec2(uAspect, 1.);
  float g = exp(-dot(d, d) * 3.2);
  float low = exp(-pow((vUv.y - .02) * 3.4, 2.)) * .35;
  float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5;
  gl_FragColor = vec4(mix(uBg, uGlow, g * .62 + low * .5) + n * .004, 1.);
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
  private mirror: THREE.ShaderMaterial;
  private sky: THREE.ShaderMaterial;
  private composer: EffectComposer;
  private bloom: UnrealBloomPass;
  private heat = 0;
  private w = 1;
  private h = 1;
  private scan = 0.3;
  private pointer = new THREE.Vector2();
  private lean = new THREE.Vector2();
  private vec = new THREE.Vector3();

  constructor(canvas: HTMLCanvasElement, private calm: boolean) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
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
        uMix: { value: 0 }, uTime: { value: 0 }, uScan: { value: calm ? 2 : 0.3 },
        uMirror: { value: 0 }, uFloorA: { value: 0 }, uFloorB: { value: 0 }, uPointer: { value: new THREE.Vector3() },
        uKoranA: { value: 0 }, uKoranB: { value: 0 }, uCalm: { value: calm ? 1 : 0 },
        uPal: { value: ['--s-ink', '--s-neg', '--s-neu', '--s-pos', '--s-pale'].map(color) },
        uBg: { value: color('--bg') },
      },
    });
    const mesh = new THREE.Mesh(this.geometry, this.material);
    mesh.frustumCulled = false;
    this.scene.add(mesh);

    // Semua uniform dipakai bersama; hanya penanda cermin yang berbeda.
    this.mirror = this.material.clone();
    this.mirror.uniforms = { ...this.material.uniforms, uMirror: { value: 1 } };
    const reflection = new THREE.Mesh(this.geometry, this.mirror);
    reflection.frustumCulled = false;
    this.scene.add(reflection);

    this.sky = new THREE.ShaderMaterial({
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 1., 1.); }',
      fragmentShader: SKY,
      depthTest: false,
      depthWrite: false,
      uniforms: { uBg: { value: color('--bg') }, uGlow: { value: color('--s-glow') }, uCentre: { value: new THREE.Vector2(0.7, 0.5) }, uAspect: { value: 1 } },
    });
    const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.sky);
    backdrop.frustumCulled = false;
    backdrop.renderOrder = -1;
    this.scene.add(backdrop);

    const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
    this.composer = new EffectComposer(this.renderer, target);
    this.bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.34, 0.6, 0.5);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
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
    const ratio = Math.min(devicePixelRatio, w < 800 ? 1.75 : 1.5);
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(w, h, false);
    this.composer.setPixelRatio(ratio);
    this.composer.setSize(w, h);
    this.sky.uniforms.uAspect.value = w / h;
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
    this.heat = 1;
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
    const hasFloor = (n: FormName) => (n === 'koran' || n === 'vektor' ? 0 : 1);
    u.uFloorA.value = hasFloor(from);
    u.uFloorB.value = hasFloor(to);
    this.heat *= Math.exp(-dt * 0.5);
    u.uPointer.value.set(this.lean.x, -this.lean.y, this.calm ? 0 : this.heat);
    const tall = this.w / this.h < 0.95;
    const cx = (n: FormName) => 0.5 + (tall ? formation(n).tall : formation(n).wide).x;
    this.sky.uniforms.uCentre.value.set(cx(from) + (cx(to) - cx(from)) * mix, tall ? 0.6 : 0.52);
    u.uMix.value = mix;
    u.uTime.value = time;
    this.composer.render(dt);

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
    this.mirror.dispose();
    this.sky.dispose();
    this.bloom.dispose();
    this.composer.dispose();
    this.renderer.dispose();
  }
}
