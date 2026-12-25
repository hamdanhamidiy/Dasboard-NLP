'use client';

import { useMemo, useState } from 'react';
import { analyse } from '@/lib/text';

const SAMPLES = [
  ['Turun', 'Net sales fell by 10.5% and operating profit declined from last year.'],
  ['Naik', 'Strong growth in net sales pushed earnings per share up in 2010.'],
  ['Datar', 'The company has no plans to move all production to Russia.'],
  ['Menjebak', 'Operating loss narrowed to EUR 1.2 mn from EUR 7.6 mn a year earlier.'],
] as const;
const LABEL = { neg: 'Negatif', neu: 'Netral', pos: 'Positif' };

export default function TextLab() {
  const [text, setText] = useState<string>(SAMPLES[0][1]);
  const a = useMemo(() => analyse(text), [text]);
  const lost = [...new Set([...a.hits.filter((h) => h.stop).map((h) => h.word), ...a.tokens.filter((t) => t.stop && ['no', 'not', 'up', 'down'].includes(t.word)).map((t) => t.word)])];
  return (
    <div className="textlab">
      <div className="entry">
        <label htmlFor="kalimat">Kalimat berita dalam bahasa Inggris</label>
        <textarea id="kalimat" rows={3} maxLength={280} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
        <div className="chips" role="group" aria-label="Contoh kalimat">
          {SAMPLES.map(([name, s]) => <button key={name} type="button" className="chip" aria-pressed={text === s} onClick={() => setText(s)}>{name}</button>)}
        </div>
      </div>
      <ol className="steps">
        <li><h3>Bersihkan</h3><p>Huruf kecil semua. Tautan, angka, dan tanda baca dibuang.</p><p className="mono">{a.clean || 'Tulis kalimat dulu.'}</p></li>
        <li>
          <h3>Buang stopword</h3><p>Kata yang terlalu umum dicoret, memakai daftar stopword bahasa Inggris yang lazim.</p>
          <p className="tokens">{a.tokens.map((t, i) => <span key={`${t.word}${i}`} className={t.stop ? 'gone' : ''}>{t.word}</span>)}</p>
          {lost.length > 0 && <p className="hint">Kata {lost.map((w) => `“${w}”`).join(', ')} ikut hilang, padahal bisa membalik arti kalimat.</p>}
        </li>
        <li>
          <h3>Ubah jadi angka</h3><p>Bag of Words menghitung kemunculan tiap kata. N-gram mencatat kata yang berdampingan.</p>
          <p className="tokens">{a.unigrams.map(([w, n]) => <span key={w}>{w}<b>{n}</b></span>)}</p>
          {a.ngrams.length > 0 && <p className="tokens thin">{a.ngrams.slice(0, 6).map((g, i) => <span key={g + i}>{g}</span>)}</p>}
        </li>
      </ol>
      <div className={`verdict ${a.label}`} aria-live="polite">
        <div><span>Tebakan aturan kata</span><b>{LABEL[a.label]}</b></div>
        <p>
          {a.hits.length ? <>Kata penentu: {a.hits.map((h, i) => <span key={h.word + i}>{i > 0 && ', '}<em className={h.polarity > 0 ? 'pos' : 'neg'}>{h.word}{h.flipped ? ' (dibalik)' : ''} {h.polarity > 0 ? '+1' : '−1'}</em></span>)}. Jumlahnya {a.score > 0 ? '+' : a.score < 0 ? '−' : ''}{Math.abs(a.score)}.</> : 'Tidak ada kata dari daftar positif atau negatif.'}
        </p>
        <p className="fine">Ini hitungan daftar kata sederhana, bukan FinBERT. Model aslinya berjalan di notebook Python. Coba contoh “Menjebak”: rugi yang mengecil adalah kabar baik, tetapi aturan kata hanya melihat “loss”.</p>
      </div>
    </div>
  );
}
