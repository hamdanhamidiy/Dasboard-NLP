import { CLASS_TOTAL, MATRIX, RANKED, TOTAL, TEST, correctOf, dec, int } from '@/lib/data';

/** Tiap formasi menaruh 4.840 garis. Satu garis = satu kalimat dataset. */
export type FormName = 'koran' | 'kelas' | 'uji' | 'matriks' | 'menara' | 'vektor';

/** Kode warna: 0 tinta, 1 negatif, 2 netral, 3 positif, 4 pudar. */
export interface Placement { x: number; y: number; scale: number; rx: number; ry: number }
export interface Label { at: [number, number, number]; text: string; sub?: string }
export interface Formation {
  data: Float32Array; // 8 angka per garis: x y z pitch | sx sy sz warna
  wide: Placement;
  tall: Placement;
  labels: Label[];
}

export const N = TOTAL;

const random = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** Identitas tiap garis: label asli, dan tebakan FinBERT bila ia termasuk data uji. */
const identity = (() => {
  const list: { cls: number; pred: number }[] = [];
  CLASS_TOTAL.forEach((count, cls) => {
    const guesses = MATRIX[cls].flatMap((n, pred) => Array<number>(n).fill(pred));
    for (let i = 0; i < count; i++) list.push({ cls, pred: guesses[i] ?? -1 });
  });
  const rnd = random(7);
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
})();

const put = (d: Float32Array, i: number, v: number[]) => d.set(v, i * 8);

/** Menumpuk garis seperti ream kertas: `nx` × `nz` per lapis. */
function stack(d: Float32Array, ids: number[], cx: number, cz: number, o: { nx: number; nz: number; w: number; dz: number; h: number; color: (id: number) => number }) {
  ids.forEach((id, k) => {
    const layer = Math.floor(k / (o.nx * o.nz));
    const ix = k % o.nx;
    const iz = Math.floor(k / o.nx) % o.nz;
    // Geseran kecil membuat tumpukannya terasa seperti kertas, bukan balok padat.
    const jitter = Math.sin(id * 78.233) * 0.5;
    put(d, id, [
      cx + (ix - (o.nx - 1) / 2) * o.w + jitter * o.w * 0.09, (layer + 0.5) * o.h, cz + (iz - (o.nz - 1) / 2) * o.dz, 0,
      o.w * (0.82 + jitter * 0.16), o.h * 0.5, o.dz * 0.62, o.color(id),
    ]);
  });
  return Math.ceil(ids.length / (o.nx * o.nz)) * o.h;
}

function koran(): Formation {
  const d = new Float32Array(N * 8);
  const rnd = random(21);
  const COLS = 20;
  const colW = 1.12;
  const rows = Math.ceil(N / COLS);
  const len = 26;
  const titles = Array.from({ length: COLS }, () => Math.floor(rnd() * 24));
  for (let i = 0; i < N; i++) {
    const c = i % COLS;
    const r = Math.floor(i / COLS);
    const beat = (r + titles[c]) % 26;
    const heading = beat < 2;
    const last = beat === 25 || beat === 12;
    const s = (r / rows) * len;
    // Lembar melengkung seperti kertas di mesin cetak: datar, lalu naik.
    const bend = Math.max(0, s - 11);
    const angle = Math.min(1.25, bend * 0.13);
    const y = bend > 0 ? (1 - Math.cos(angle)) / 0.13 + Math.max(0, bend - 1.25 / 0.13) * Math.sin(1.25) : 0;
    const z = -(Math.min(s, 11) + (bend > 0 ? Math.sin(angle) / 0.13 + Math.max(0, bend - 1.25 / 0.13) * Math.cos(1.25) : 0));
    const w = colW * (heading ? 0.86 : last ? 0.3 + rnd() * 0.35 : 0.78 + rnd() * 0.08);
    const left = (c - COLS / 2) * colW + Math.floor(c / 5) * 0.34;
    put(d, i, [left + w / 2, y, z + 9, angle, w, 0.018, heading ? 0.082 : 0.042, identity[i].cls + 1]);
  }
  return {
    data: d,
    wide: { x: 0.25, y: -0.27, scale: 0.56, rx: 0.5, ry: -0.42 },
    tall: { x: 0.08, y: -0.5, scale: 0.36, rx: 0.62, ry: -0.36 },
    labels: [],
  };
}

const byClass = (cls: number, test?: boolean) =>
  identity.flatMap((p, i) => (p.cls === cls && (test === undefined || test === p.pred >= 0) ? [i] : []));

function kelas(): Formation {
  const d = new Float32Array(N * 8);
  const names = ['Negatif', 'Netral', 'Positif'];
  const labels = CLASS_TOTAL.map((n, cls): Label => {
    const h = stack(d, byClass(cls), (cls - 1) * 2.35, 0, { nx: 2, nz: 8, w: 0.8, dz: 0.2, h: 0.036, color: () => cls + 1 });
    return { at: [(cls - 1) * 2.35, h + 0.1, 0], text: int(n), sub: names[cls] };
  });
  return { data: d, wide: { x: 0.23, y: -0.36, scale: 0.9, rx: 0.32, ry: -0.5 }, tall: { x: 0, y: -0.06, scale: 0.52, rx: 0.32, ry: -0.5 }, labels };
}

function uji(): Formation {
  const d = new Float32Array(N * 8);
  let top = 0;
  for (let cls = 0; cls < 3; cls++) {
    top = Math.max(top, stack(d, byClass(cls, false), (cls - 1) * 1.9, -1.5, { nx: 2, nz: 9, w: 0.84, dz: 0.2, h: 0.036, color: () => 4 }));
    stack(d, byClass(cls, true), (cls - 1) * 1.9, 1.7, { nx: 2, nz: 9, w: 0.84, dz: 0.2, h: 0.036, color: () => cls + 1 });
  }
  return {
    data: d,
    wide: { x: 0.24, y: -0.3, scale: 1, rx: 0.42, ry: -0.62 },
    tall: { x: -0.02, y: 0.02, scale: 0.47, rx: 0.42, ry: -0.62 },
    labels: [
      { at: [0, top + 0.1, -1.5], text: int(TOTAL - TEST), sub: 'untuk belajar' },
      { at: [1.9, 0.75, 1.9], text: int(TEST), sub: 'untuk diuji' },
    ],
  };
}

function matriks(): Formation {
  const d = new Float32Array(N * 8);
  // Data latih tidak ikut diuji: disusutkan ke lantai.
  identity.forEach((p, i) => p.pred < 0 && put(d, i, [((i * 37) % 60) / 10 - 3, -0.4, ((i * 53) % 60) / 10 - 3, 0, 0, 0, 0, 4]));
  const names = ['Negatif', 'Netral', 'Positif'];
  const labels: Label[] = [];
  for (let a = 0; a < 3; a++)
    for (let p = 0; p < 3; p++) {
      const ids = identity.flatMap((v, i) => (v.cls === a && v.pred === p ? [i] : []));
      const x = (p - 1) * 1.95;
      const z = (a - 1) * 1.95;
      const h = stack(d, ids, x, z, { nx: 2, nz: 7, w: 0.76, dz: 0.21, h: 0.07, color: (id) => (a === p ? identity[id].cls + 1 : 0) });
      // Dua label digeser supaya tidak tertutup menara netral.
      const shift = a === 0 && p === 0 ? -0.55 : a === 0 && p === 1 ? 0.75 : 0;
      labels.push({ at: [x + shift, h + 0.08, z], text: String(MATRIX[a][p]), sub: a === p ? names[a] : undefined });
    }
  return { data: d, wide: { x: 0.23, y: -0.13, scale: 1.04, rx: 0.8, ry: -0.5 }, tall: { x: 0, y: 0.04, scale: 0.52, rx: 0.8, ry: -0.5 }, labels };
}

function menara(): Formation {
  const d = new Float32Array(N * 8);
  const totals = RANKED.map(correctOf);
  const sum = totals.reduce((a, b) => a + b, 0);
  const labels: Label[] = [];
  let id = 0;
  RANKED.forEach((e, k) => {
    const end = k === 25 ? N : Math.round((totals.slice(0, k + 1).reduce((a, b) => a + b, 0) / sum) * N);
    const ids = Array.from({ length: end - id }, (_, i) => id + i);
    id = end;
    const x = (k - 12.5) * 0.46;
    const h = stack(d, ids, x, 0, { nx: 1, nz: 5, w: 0.4, dz: 0.24, h: 0.086, color: () => (k < 2 ? 0 : 4) });
    if (k === 0) labels.push({ at: [x, h + 0.1, 0], text: dec(e.f1), sub: 'FinBERT' });
    if (k === 25) labels.push({ at: [x, h + 0.1, 0], text: dec(e.f1), sub: 'BoW + SMOTE' });
  });
  return { data: d, wide: { x: 0.225, y: -0.36, scale: 0.86, rx: 0.2, ry: 0.62 }, tall: { x: 0, y: -0.36, scale: 0.32, rx: 0.24, ry: 0.36 }, labels };
}

function vektor(): Formation {
  const d = new Float32Array(N * 8);
  const rnd = random(99);
  const g = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(6.2832 * rnd());
  const centre = [[-2.3, 0.1, 1.2], [0.3, 0.7, -0.7], [2.4, -0.4, 1]];
  const spread = [0.62, 1.02, 0.74];
  for (let i = 0; i < N; i++) {
    const c = identity[i].cls;
    const s = spread[c];
    put(d, i, [centre[c][0] + g() * s, centre[c][1] + g() * s, centre[c][2] + g() * s, 0, 0.13 + rnd() * 0.1, 0.03, 0.03, c + 1]);
  }
  return { data: d, wide: { x: 0.26, y: -0.02, scale: 0.86, rx: 0.18, ry: -0.35 }, tall: { x: 0, y: -0.27, scale: 0.38, rx: 0.18, ry: -0.35 }, labels: [] };
}

const MAKERS: Record<FormName, () => Formation> = { koran, kelas, uji, matriks, menara, vektor };
const cache = new Map<FormName, Formation>();
export const formation = (name: FormName) => {
  if (!cache.has(name)) cache.set(name, MAKERS[name]());
  return cache.get(name)!;
};
export const isFormName = (s: string | undefined): s is FormName => !!s && s in MAKERS;
