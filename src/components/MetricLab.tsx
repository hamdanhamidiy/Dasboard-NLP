'use client';

import { useState } from 'react';
import { ALWAYS_NEUTRAL, CLASSES, CLASS_KEYS, MATRIX, pct, scores } from '@/lib/data';

const MODELS = [
  { name: 'FinBERT', m: MATRIX, note: 'Tiga kelas dikenali cukup merata. Kelas negatif paling sulit karena contohnya paling sedikit.' },
  { name: 'Selalu menebak netral', m: ALWAYS_NEUTRAL, note: 'Akurasinya masih 59,4%, padahal tidak satu pun berita negatif atau positif ditemukan. F1 membongkar trik ini.' },
];

export default function MetricLab() {
  const [k, setK] = useState(0);
  const s = scores(MODELS[k].m);
  return (
    <div className="lab">
      <div className="seg" role="group" aria-label="Pilih penebak">
        {MODELS.map((x, i) => <button key={x.name} type="button" aria-pressed={k === i} onClick={() => setK(i)}>{x.name}</button>)}
      </div>
      <dl className="big3">
        <div><dt>Akurasi</dt><dd>{pct(s.accuracy)}</dd></div>
        <div><dt>Weighted F1</dt><dd>{pct(s.weightedF1)}</dd></div>
        <div><dt>Macro F1</dt><dd>{pct(s.macroF1)}</dd></div>
      </dl>
      <div className="recalls">
        {s.perClass.map((c, i) => (
          <div key={CLASSES[i]} className={CLASS_KEYS[i]}>
            <span>{CLASSES[i]} ditemukan</span><b>{MODELS[k].m[i][i]} dari {c.support}</b>
            <div className="meter"><i style={{ transform: `scaleX(${c.recall})` }} /></div>
          </div>
        ))}
      </div>
      <p aria-live="polite">{MODELS[k].note}</p>
    </div>
  );
}
