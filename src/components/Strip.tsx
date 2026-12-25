'use client';

import { useState } from 'react';
import { BASELINE, EXPERIMENTS, RANKED, TEST, correctOf, dec, int, type Experiment } from '@/lib/data';

const ROWS = [...new Set(RANKED.map((e) => e.repr))];
const MIN = 0.4;
const MAX = 0.9;
const left = (v: number) => `${((v - MIN) / (MAX - MIN)) * 100}%`;
const nameOf = (e: Experiment) => `${e.repr} + ${e.algo}${e.smote ? ' + SMOTE' : ''}`;

/** Satu titik per eksperimen, dikelompokkan menurut representasi teks. */
export default function Strip() {
  const [active, setActive] = useState(RANKED[0]);
  return (
    <figure className="strip" data-draw>
      <figcaption className="readout">
        <b>{dec(active.f1)}</b>
        <span><strong>Exp {active.id}: {nameOf(active)}</strong><br />{correctOf(active)} dari {int(TEST)} kalimat uji ditebak benar</span>
      </figcaption>
      <div className="strip-plot">
        <div className="strip-base" style={{ '--at': (BASELINE.weightedF1 - MIN) / (MAX - MIN) } as React.CSSProperties}><span>Selalu netral {dec(BASELINE.weightedF1, 2)}</span></div>
        {ROWS.map((repr) => (
          <div className="strip-row" key={repr}>
            <span className="strip-name">{repr}</span>
            <div className="strip-track">
              {EXPERIMENTS.filter((e) => e.repr === repr).map((e) => (
                <button
                  key={e.id} type="button" className={`dot${e.smote ? ' hollow' : ''}`} style={{ left: left(e.f1) }}
                  aria-label={`Exp ${e.id}, ${nameOf(e)}, F1 ${dec(e.f1)}`} aria-pressed={active.id === e.id}
                  onPointerEnter={() => setActive(e)} onFocus={() => setActive(e)} onClick={() => setActive(e)}
                />
              ))}
            </div>
          </div>
        ))}
        <div className="strip-axis" aria-hidden="true"><i />{[0.4, 0.5, 0.6, 0.7, 0.8, 0.9].map((v) => <span key={v} style={{ '--at': (v - MIN) / (MAX - MIN) } as React.CSSProperties}>{dec(v, 1)}</span>)}</div>
      </div>
      <p className="key"><span><i className="dot" /> tanpa SMOTE</span><span><i className="dot hollow" /> dengan SMOTE</span><span>Sumbu: weighted F1</span></p>
    </figure>
  );
}
