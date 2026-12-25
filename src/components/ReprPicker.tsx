'use client';

import { useState } from 'react';
import { bestOf, dec } from '@/lib/data';

const ITEMS = [
  { key: 'BoW', name: 'Bag of Words', size: '3.792 fitur', kind: 'Jarang (sparse)', how: 'Setiap kata punya satu kolom, isinya jumlah kemunculan. Urutan kata hilang.', result: 'Paling sederhana, tetapi bersama SVM Linear sudah menempati lima besar.' },
  { key: 'N-Gram', name: 'N-gram (2,3)', size: '5.000 fitur', kind: 'Jarang (sparse)', how: 'Kolomnya pasangan dan tiga kata berurutan, misalnya “net sales fell”.', result: 'Tanpa kata tunggal, banyak kalimat pendek tidak punya fitur yang cocok. Skornya di bawah Bag of Words.' },
  { key: 'TF-IDF', name: 'TF-IDF (1,3)', size: '5.000 fitur', kind: 'Jarang (sparse)', how: 'Hitungan kata dikalikan kelangkaannya. Kata yang muncul di semua berita nyaris tidak berbobot.', result: 'Representasi klasik terbaik. Gabungan satu sampai tiga kata menutup kelemahan N-gram murni.' },
  { key: 'Word2Vec', name: 'Word2Vec', size: '100 dimensi', kind: 'Padat (dense)', how: 'Tiap kata menjadi 100 angka yang dipelajari dari kata tetangganya. Kata yang sering muncul di konteks serupa saling berdekatan.', result: 'Skornya rendah pada ketiga algoritma. Satu kalimat diringkas menjadi satu titik, jadi kata penentu mudah larut.' },
  { key: 'FastText', name: 'FastText', size: '100 dimensi', kind: 'Padat (dense)', how: 'Seperti Word2Vec, tetapi kata dipecah menjadi potongan huruf. Kata yang belum pernah dilihat tetap punya vektor.', result: 'Hasilnya hampir sama dengan Word2Vec.' },
  { key: 'GloVe', name: 'GloVe', size: '100 dimensi', kind: 'Padat, sudah dilatih', how: 'Vektor kata siap pakai yang dilatih pada korpus besar di luar proyek ini.', result: 'Embedding statis terbaik. Dengan SVM RBF selisihnya lebih dari 0,2 dari Word2Vec dan FastText.' },
  { key: 'BERT', name: 'BERT', size: 'Urutan token', kind: 'Kontekstual', how: 'Vektor sebuah kata berubah menurut kalimatnya. “Loss” dalam “loss narrowed” dibaca bersama kata sesudahnya.', result: 'Naik lebih dari 0,1 dari model klasik terbaik.' },
  { key: 'FinBERT', name: 'FinBERT', size: 'Urutan token', kind: 'Kontekstual, domain keuangan', how: 'BERT yang dilatih lagi dengan teks keuangan, lalu disetel untuk tiga label sentimen.', result: 'Skor tertinggi. Benar 26 kalimat lebih banyak daripada BERT.' },
];

function Picture({ k }: { k: number }) {
  // Pola batang menggambarkan bentuk vektornya: jarang, padat, atau per token.
  const dense = k >= 3 && k < 6;
  const token = k >= 6;
  const bars = Array.from({ length: 40 }, (_, i) => {
    const r = Math.abs(Math.sin((i + 1) * (k + 2) * 12.9898) * 43758.5453) % 1;
    return dense ? 0.15 + r * 0.85 : token ? 0.3 + r * 0.7 : r > 0.84 ? (k === 2 ? 0.3 + r * 0.6 * ((i % 3) / 2 + 0.2) : 0.9) : 0.03;
  });
  return (
    <div className={`vec${token ? ' token' : ''}`} aria-hidden="true">
      {bars.map((h, i) => <i key={i} style={{ transform: `scaleY(${h.toFixed(3)})`, transitionDelay: `${i * 8}ms` }} />)}
    </div>
  );
}

export default function ReprPicker() {
  const [k, setK] = useState(2);
  const it = ITEMS[k];
  const best = bestOf(it.key);
  return (
    <div className="repr">
      <div className="repr-list" role="group" aria-label="Pilih representasi teks">
        {ITEMS.map((x, i) => (
          <button key={x.key} type="button" aria-pressed={k === i} onClick={() => setK(i)}>
            <span>{x.name}</span><i style={{ '--v': bestOf(x.key).f1 } as React.CSSProperties} /><b>{dec(bestOf(x.key).f1, 2)}</b>
          </button>
        ))}
        <p className="fine">Angka: weighted F1 terbaik tiap representasi.</p>
      </div>
      <div className="repr-view">
        <Picture k={k} />
        <p className="fine">Ilustrasi bentuk vektor, bukan nilai asli.</p>
        <div key={k} className="swap" aria-live="polite">
          <h3>{it.name}</h3>
          <p>{it.how}</p>
          <p>{it.result}</p>
          <dl><div><dt>Ukuran</dt><dd>{it.size}</dd></div><div><dt>Jenis</dt><dd>{it.kind}</dd></div><div><dt>Hasil terbaik</dt><dd>{dec(best.f1)} ({best.algo}{best.smote ? ' + SMOTE' : ''})</dd></div></dl>
        </div>
      </div>
    </div>
  );
}
