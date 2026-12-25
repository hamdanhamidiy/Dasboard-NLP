/** Meniru langkah preprocessing proyek langsung di browser. Tidak ada model yang dijalankan. */

const STOPWORDS = new Set(
  `i me my myself we our ours ourselves you your yours yourself yourselves he him his himself she her hers herself it its itself
they them their theirs themselves what which who whom this that these those am is are was were be been being have has had having do does did doing
a an the and but if or because as until while of at by for with about against between into through during before after above below to from
up down in out on off over under again further then once here there when where why how all any both each few more most other some such
no nor not only own same so than too very s t can will just don should now`.split(/\s+/)
);

const POSITIVE = new Set(
  'growth grow grew grown increase increased increases strong stronger profit profits higher rose rise risen gain gains gained improve improved improves positive surplus earnings up record optimism doubled exceeded'.split(' ')
);
const NEGATIVE = new Set(
  'fell fall fallen falls decline declined declines loss losses lower down drop dropped decrease decreased weak weaker negative risk restructuring cut cuts debt crisis layoffs laid'.split(' ')
);
const NEGATION = new Set(['no', 'not', 'never', 'without']);

export interface Token { word: string; stop: boolean }
export interface Hit { word: string; polarity: 1 | -1; flipped: boolean; stop: boolean }
export interface Analysis {
  lower: string;
  clean: string;
  tokens: Token[];
  kept: string[];
  unigrams: [string, number][];
  ngrams: string[];
  hits: Hit[];
  score: number;
  label: 'neg' | 'neu' | 'pos';
}

export function analyse(raw: string): Analysis {
  const lower = raw.toLowerCase();
  const clean = lower
    .replace(/https?:\/\/\S+|www\.\S+/g, ' ')
    .replace(/\d+/g, ' ')
    .replace(/[^\p{L}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const words = clean ? clean.split(' ') : [];
  const tokens = words.map((word) => ({ word, stop: STOPWORDS.has(word) }));
  const kept = tokens.filter((t) => !t.stop).map((t) => t.word);

  const count = new Map<string, number>();
  kept.forEach((w) => count.set(w, (count.get(w) ?? 0) + 1));
  const ngrams = [2, 3].flatMap((n) => kept.slice(0, Math.max(0, kept.length - n + 1)).map((_, i) => kept.slice(i, i + n).join(' ')));

  const hits: Hit[] = words.flatMap((word, i) => {
    const base = POSITIVE.has(word) ? 1 : NEGATIVE.has(word) ? -1 : 0;
    if (!base) return [];
    const flipped = words.slice(Math.max(0, i - 3), i).some((w) => NEGATION.has(w));
    return [{ word, polarity: (flipped ? -base : base) as 1 | -1, flipped, stop: STOPWORDS.has(word) }];
  });
  const score = hits.reduce((s, h) => s + h.polarity, 0);
  return {
    lower, clean, tokens, kept, ngrams, hits, score,
    unigrams: [...count.entries()].sort((a, b) => b[1] - a[1]),
    label: score > 0 ? 'pos' : score < 0 ? 'neg' : 'neu',
  };
}
