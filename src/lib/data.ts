/** Seluruh angka proyek ada di sini. Nilai turunan selalu dihitung, tidak diketik ulang. */

export type Family = 'klasik' | 'embedding' | 'transformer';

export interface Experiment {
  id: number;
  repr: string;
  algo: string;
  smote: boolean;
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  family: Family;
}

const row = (
  id: number, repr: string, algo: string, smote: boolean,
  accuracy: number, precision: number, recall: number, f1: number, family: Family
): Experiment => ({ id, repr, algo, smote, accuracy, precision, recall, f1, family });

export const EXPERIMENTS: Experiment[] = [
  row(1, 'BoW', 'Decision Tree', false, 0.7097, 0.7053, 0.7097, 0.6836, 'klasik'),
  row(2, 'N-Gram (2,3)', 'Decision Tree', false, 0.6663, 0.6712, 0.6663, 0.6045, 'klasik'),
  row(3, 'TF-IDF (1,3)', 'Decision Tree', false, 0.6952, 0.6974, 0.6952, 0.661, 'klasik'),
  row(4, 'BoW', 'Naive Bayes', false, 0.7004, 0.694, 0.7004, 0.6953, 'klasik'),
  row(5, 'N-Gram (2,3)', 'Naive Bayes', false, 0.6952, 0.683, 0.6952, 0.6703, 'klasik'),
  row(6, 'TF-IDF (1,3)', 'Naive Bayes', false, 0.7066, 0.7138, 0.7066, 0.6652, 'klasik'),
  row(7, 'BoW', 'Decision Tree', true, 0.3967, 0.6124, 0.3967, 0.432, 'klasik'),
  row(8, 'BoW', 'Naive Bayes', true, 0.6694, 0.6696, 0.6694, 0.6656, 'klasik'),
  row(9, 'TF-IDF (1,3)', 'Decision Tree', true, 0.6901, 0.6878, 0.6901, 0.6589, 'klasik'),
  row(10, 'TF-IDF (1,3)', 'Naive Bayes', true, 0.6839, 0.6973, 0.6839, 0.6859, 'klasik'),
  row(11, 'Word2Vec', 'Decision Tree', true, 0.4618, 0.4965, 0.4618, 0.4755, 'embedding'),
  row(12, 'Word2Vec', 'Gaussian NB', true, 0.5857, 0.5267, 0.5857, 0.5126, 'embedding'),
  row(13, 'FastText', 'Decision Tree', true, 0.469, 0.4992, 0.469, 0.4817, 'embedding'),
  row(14, 'FastText', 'Gaussian NB', true, 0.5878, 0.531, 0.5878, 0.5071, 'embedding'),
  row(15, 'GloVe', 'Decision Tree', true, 0.563, 0.6002, 0.563, 0.5762, 'embedding'),
  row(16, 'GloVe', 'Gaussian NB', true, 0.5837, 0.5993, 0.5837, 0.5807, 'embedding'),
  row(17, 'BoW', 'SVM Linear', false, 0.7324, 0.7273, 0.7324, 0.7291, 'klasik'),
  row(18, 'N-Gram (2,3)', 'SVM Linear', false, 0.6818, 0.6657, 0.6818, 0.6622, 'klasik'),
  row(19, 'TF-IDF (1,3)', 'SVM Linear', false, 0.7459, 0.7389, 0.7459, 0.738, 'klasik'),
  row(20, 'BoW', 'SVM Linear', true, 0.6653, 0.6791, 0.6653, 0.6705, 'klasik'),
  row(21, 'TF-IDF (1,3)', 'SVM Linear', true, 0.7283, 0.7262, 0.7283, 0.7271, 'klasik'),
  row(22, 'Word2Vec', 'SVM RBF', true, 0.5764, 0.5027, 0.5764, 0.491, 'embedding'),
  row(23, 'FastText', 'SVM RBF', true, 0.5589, 0.4373, 0.5589, 0.4866, 'embedding'),
  row(24, 'GloVe', 'SVM RBF', true, 0.7025, 0.7209, 0.7025, 0.7082, 'embedding'),
  row(25, 'BERT', 'Fine-tuning', false, 0.845, 0.8492, 0.845, 0.8462, 'transformer'),
  row(26, 'FinBERT', 'Fine-tuning', false, 0.8719, 0.872, 0.8719, 0.8719, 'transformer'),
];

export const RANKED = [...EXPERIMENTS].sort((a, b) => b.f1 - a.f1);

export const FAMILY_LABEL: Record<Family, string> = {
  klasik: 'Hitungan kata',
  embedding: 'Word embedding',
  transformer: 'Transformer',
};

/** Urutan kelas di seluruh situs: negatif, netral, positif. */
export const CLASSES = ['Negatif', 'Netral', 'Positif'] as const;
export const CLASS_KEYS = ['neg', 'neu', 'pos'] as const;
export const CLASS_TOTAL = [604, 2873, 1363];
export const TOTAL = CLASS_TOTAL.reduce((a, b) => a + b, 0);

/** Baris = label asli, kolom = tebakan FinBERT. */
export const MATRIX = [
  [101, 11, 9],
  [15, 517, 43],
  [8, 38, 226],
];
export const CLASS_TEST = MATRIX.map((r) => r.reduce((a, b) => a + b, 0));
export const TEST = CLASS_TEST.reduce((a, b) => a + b, 0);
export const TRAIN = TOTAL - TEST;

/** Tebakan "selalu netral": semua kalimat uji masuk kolom netral. */
export const ALWAYS_NEUTRAL = CLASS_TEST.map((n) => [0, n, 0]);

export interface Scores {
  perClass: { precision: number; recall: number; f1: number; support: number }[];
  accuracy: number;
  weightedF1: number;
  macroF1: number;
  correct: number;
}

export function scores(m: number[][]): Scores {
  const total = m.flat().reduce((a, b) => a + b, 0);
  const correct = m.reduce((s, r, i) => s + r[i], 0);
  const perClass = m.map((r, i) => {
    const support = r.reduce((a, b) => a + b, 0);
    const predicted = m.reduce((s, x) => s + x[i], 0);
    const precision = predicted ? r[i] / predicted : 0;
    const recall = support ? r[i] / support : 0;
    const f1 = precision + recall ? (2 * precision * recall) / (precision + recall) : 0;
    return { precision, recall, f1, support };
  });
  return {
    perClass,
    correct,
    accuracy: correct / total,
    weightedF1: perClass.reduce((s, c) => s + c.f1 * c.support, 0) / total,
    macroF1: perClass.reduce((s, c) => s + c.f1, 0) / perClass.length,
  };
}

export const BASELINE = scores(ALWAYS_NEUTRAL);
export const BELOW_BASELINE = EXPERIMENTS.filter((e) => e.accuracy < BASELINE.accuracy);
export const correctOf = (e: Experiment) => Math.round(e.accuracy * TEST);

/** Pasangan dengan representasi dan algoritma sama, tanpa dan dengan SMOTE. */
export const SMOTE_PAIRS = EXPERIMENTS.filter((e) => e.smote)
  .flatMap((after) => {
    const before = EXPERIMENTS.find((e) => !e.smote && e.repr === after.repr && e.algo === after.algo);
    return before ? [{ before, after, delta: after.f1 - before.f1 }] : [];
  })
  .sort((a, b) => b.delta - a.delta);

export const bestOf = (repr: string) => RANKED.find((e) => e.repr.startsWith(repr))!;

export const TEXT_LENGTH = [
  { char: 82.9, word: 11.9, max: 206 },
  { char: 88.6, word: 11.6, max: 256 },
  { char: 94.8, word: 12.9, max: 257 },
];

export const int = (n: number) => n.toLocaleString('id-ID');
export const dec = (n: number, d = 4) => n.toFixed(d).replace('.', ',');
export const pct = (n: number, d = 1) => `${(n * 100).toFixed(d).replace('.', ',')}%`;
