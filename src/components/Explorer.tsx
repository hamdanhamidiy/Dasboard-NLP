'use client';

import { useMemo, useState } from 'react';
import { BASELINE, EXPERIMENTS, FAMILY_LABEL, dec, type Experiment, type Family } from '@/lib/data';

type Metric = 'accuracy' | 'precision' | 'recall' | 'f1';
type Filter = 'semua' | Family | 'smote' | 'kalah';
const METRICS: [Metric, string][] = [['f1', 'F1'], ['accuracy', 'Akurasi'], ['precision', 'Precision'], ['recall', 'Recall']];
const FILTERS: [Filter, string][] = [['semua', 'Semua'], ['klasik', FAMILY_LABEL.klasik], ['embedding', FAMILY_LABEL.embedding], ['transformer', FAMILY_LABEL.transformer], ['smote', 'Dengan SMOTE'], ['kalah', 'Kalah dari tebakan netral']];

const matches = (e: Experiment, f: Filter) =>
  f === 'semua' || (f === 'smote' ? e.smote : f === 'kalah' ? e.accuracy < BASELINE.accuracy : e.family === f);

export default function Explorer() {
  const [filter, setFilter] = useState<Filter>('semua');
  const [metric, setMetric] = useState<Metric>('f1');
  const [desc, setDesc] = useState(true);
  const rows = useMemo(
    () => EXPERIMENTS.filter((e) => matches(e, filter)).sort((a, b) => (desc ? b[metric] - a[metric] : a[metric] - b[metric])),
    [filter, metric, desc]
  );
  const sort = (m: Metric) => {
    const apply = () => (m === metric ? setDesc(!desc) : (setMetric(m), setDesc(true)));
    apply();
  };
  return (
    <div>
      <div className="chips" role="group" aria-label="Saring eksperimen">
        {FILTERS.map(([key, text]) => (
          <button key={key} type="button" className="chip" aria-pressed={filter === key} onClick={() => setFilter(key)}>
            {text} <small>{EXPERIMENTS.filter((e) => matches(e, key)).length}</small>
          </button>
        ))}
      </div>
      <div className="table-scroll" tabIndex={0} role="region" aria-label="Tabel eksperimen, bisa digeser">
        <table className="exp">
          <thead>
            <tr>
              <th scope="col">Exp</th><th scope="col">Representasi</th><th scope="col">Algoritma</th><th scope="col">SMOTE</th>
              {METRICS.map(([m, text]) => (
                <th key={m} scope="col" className="num" aria-sort={metric === m ? (desc ? 'descending' : 'ascending') : 'none'}>
                  <button type="button" onClick={() => sort(m)}>{text}<span aria-hidden="true">{metric === m ? (desc ? ' ↓' : ' ↑') : ''}</span></button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((e, i) => (
              <tr key={`${filter}-${metric}-${desc}-${e.id}`} style={{ '--i': i } as React.CSSProperties}>
                <td>{e.id}</td><th scope="row">{e.repr}</th><td>{e.algo}</td><td>{e.smote ? 'Ya' : 'Tidak'}</td>
                {METRICS.map(([m]) => (
                  <td key={m} className={`num${metric === m ? ' on' : ''}`}>
                    {metric === m && <i className="cellbar" style={{ '--v': e[m] } as React.CSSProperties} />}
                    <span>{dec(e[m])}</span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
