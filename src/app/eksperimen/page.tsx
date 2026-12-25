import type { Metadata } from 'next';
import Link from 'next/link';
import Explorer from '@/components/Explorer';
import { BASELINE, BELOW_BASELINE, EXPERIMENTS, SMOTE_PAIRS, TEST, dec, pct } from '@/lib/data';

export const metadata: Metadata = { title: 'Eksperimen', description: 'Seluruh 26 eksperimen: skor, pengaruh SMOTE, dan perbandingan word embedding.' };

const lo = 0.4, hi = 0.8;
const at = (v: number) => ((v - lo) / (hi - lo)) * 100;
const rbf = [24, 22, 23].map((id) => EXPERIMENTS[id - 1]);

export default function Page() {
  return (
    <>
      <section className="hero short" data-form="menara">
        <div className="wrap">
          <h1><span>26 model,</span> <span>satu ujian</span></h1>
          <p className="lead">Semuanya diuji dengan {TEST} kalimat yang sama. Makin tinggi menaranya, makin banyak yang ditebak benar.</p>
          <p className="actions"><a className="btn" href="#tabel">Buka tabel lengkap</a></p>
        </div>
        <p className="legend wrap"><small>Diurutkan menurut weighted F1. Dua menara paling terang: FinBERT dan BERT.</small></p>
      </section>

      <section className="solid white pad">
        <div className="wrap split">
          <div>
            <p className="giant"><span data-count>{BELOW_BASELINE.length}</span><small> dari 26</small></p>
            <h2 data-a="lines">Kalah dari tebakan “selalu netral”</h2>
          </div>
          <div>
            <p>Menjawab netral untuk semua kalimat menghasilkan akurasi {pct(BASELINE.accuracy)}. Sembilan model berada di bawahnya: delapan memakai word embedding, satu lagi Bag of Words dengan Decision Tree dan SMOTE.</p>
            <p>Dengan weighted F1 gambarnya berbeda: tebakan netral hanya mendapat {dec(BASELINE.weightedF1, 2)}, dan delapan dari sembilan model itu melewatinya. Mereka lebih sering salah, tetapi setidaknya menemukan sebagian berita negatif dan positif.</p>
          </div>
        </div>
      </section>

      <section className="solid pad">
        <div className="wrap">
          <h2 data-a="lines">SMOTE menurunkan skor pada 5 dari 6 pasangan.</h2>
          <p className="intro">Tiap baris memakai fitur dan algoritma yang sama. Bedanya hanya data latih ditambah contoh sintetis atau tidak.</p>
          <div className="smote" data-draw role="img" aria-label="Grafik perubahan weighted F1 tanpa dan dengan SMOTE. Nilainya tertulis di tiap baris.">
            {SMOTE_PAIRS.map(({ before, after, delta }) => (
              <div key={after.id} className={delta < 0 ? 'down' : 'up'}>
                <span className="smote-name">{before.repr} + {before.algo}</span>
                <div className="smote-track">
                  <i className="bar" style={{ left: `${Math.min(at(before.f1), at(after.f1))}%`, width: `${Math.abs(at(after.f1) - at(before.f1))}%` }} />
                  <i className="dot" style={{ left: `${at(before.f1)}%` }} /><i className="dot hollow" style={{ left: `${at(after.f1)}%` }} />
                </div>
                <span className="smote-num">{dec(before.f1, 3)} → {dec(after.f1, 3)} <b>{delta < 0 ? '−' : '+'}{dec(Math.abs(delta), 3)}</b></span>
              </div>
            ))}
          </div>
          <p className="key"><span><i className="dot" /> tanpa SMOTE</span><span><i className="dot hollow" /> dengan SMOTE</span><span>Weighted F1, sumbu 0,4 sampai 0,8</span></p>
          <p className="intro">Titik sintetis di antara dua vektor kata tidak selalu menyerupai kalimat nyata. Satu-satunya yang membaik adalah TF-IDF dengan Naive Bayes, algoritma yang memang peka terhadap jumlah contoh tiap kelas.</p>
        </div>
      </section>

      <section className="solid blue pad">
        <div className="wrap split">
          <div>
            <h2 data-a="lines">Vektor yang sudah dilatih jauh lebih berguna</h2>
            <p>Algoritmanya sama, SVM RBF dengan SMOTE. GloVe membawa pengetahuan dari korpus besar, sedangkan Word2Vec dan FastText tertinggal lebih dari 0,2.</p>
            <p>Untuk dataset berisi beberapa ribu kalimat, meminjam vektor siap pakai adalah titik awal yang lebih aman.</p>
          </div>
          <div className="hbars" data-draw>
            {rbf.map((e) => <div key={e.id}><span>{e.repr}</span><div><i style={{ '--v': e.f1 } as React.CSSProperties} /></div><b>{dec(e.f1)}</b></div>)}
            <p className="fine">Weighted F1, sumbu mulai dari 0.</p>
          </div>
        </div>
      </section>

      <section className="solid white pad" id="tabel">
        <div className="wrap">
          <h2 data-a="lines">Semua hasil</h2>
          <p className="intro">Pilih judul kolom untuk mengurutkan. Precision, recall, dan F1 adalah rata-rata berbobot jumlah kelas.</p>
          <Explorer />
          <p className="actions"><Link className="btn" href="/materi#representasi">Pahami tiap representasi</Link></p>
        </div>
      </section>
    </>
  );
}
