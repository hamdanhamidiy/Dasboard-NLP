import Link from 'next/link';
import Strip from '@/components/Strip';
import { BASELINE, CLASSES, CLASS_KEYS, CLASS_TEST, CLASS_TOTAL, EXPERIMENTS, MATRIX, TEST, TOTAL, TRAIN, bestOf, correctOf, dec, int, pct, scores } from '@/lib/data';

const fin = bestOf('FinBERT');
const bert = EXPERIMENTS[24];
const classic = bestOf('TF-IDF');
const s = scores(MATRIX);
const CLIPS = [
  ['pos', 'Positif', 'Strong growth in net sales pushed earnings per share up.'],
  ['neg', 'Negatif', 'Operating profit declined from last year.'],
  ['neu', 'Netral', 'The company has no plans to move all production.'],
] as const;

export default function Page() {
  return (
    <>
      <section className="hero" data-form="koran">
        <div className="wrap hero-in">
          <h1><span data-keep>Kabar baik atau</span> <span data-keep>kabar buruk?</span></h1>
          <p className="lead" data-keep>Dua puluh enam model dilatih menebak sentimen {int(TOTAL)} kalimat berita keuangan. Yang terbaik, FinBERT, benar pada {s.correct} dari {TEST} kalimat uji.</p>
          <p className="actions" data-keep><Link className="btn" href="/materi#coba">Coba satu kalimat</Link><Link className="link" href="/eksperimen">Lihat 26 eksperimen</Link></p>
        </div>
        <div className="clips" aria-label="Contoh kalimat dan sentimennya">
          {CLIPS.map(([k, name, text]) => <div key={k} className={`clip ${k}`}><b>{name}</b><p lang="en">{text}</p></div>)}
        </div>
        <p className="legend wrap"><span className="neg">Negatif</span><span className="neu">Netral</span><span className="pos">Positif</span><small>Satu garis mewakili satu kalimat</small></p>
      </section>

      <section className="story" data-form="kelas">
        <div className="wrap"><div className="card">
          <p className="huge neu" data-count>{pct(BASELINE.accuracy)}</p><h2>Kebanyakan berita tidak memihak.</h2>
          <p>Itu porsi netral: {int(CLASS_TOTAL[1])} dari {int(TOTAL)} kalimat. Berita negatif hanya {int(CLASS_TOTAL[0])}, sekitar satu dari delapan.</p>
          <p>Akibatnya, penebak yang selalu menjawab netral sudah benar sebanyak itu juga. Itulah batas bawah yang harus dilewati setiap model.</p>
        </div></div>
      </section>

      <section className="story" data-form="uji">
        <div className="wrap"><div className="card">
          <p className="huge" data-count>{TEST}</p><h2>Seperlima disimpan untuk ujian.</h2>
          <p>Model belajar dari {int(TRAIN)} kalimat, lalu diuji dengan {TEST} kalimat yang belum pernah dilihatnya.</p>
          <p>Perbandingan kelasnya dijaga sama di kedua bagian: {CLASS_TEST[0]} negatif, {CLASS_TEST[1]} netral, dan {CLASS_TEST[2]} positif di data uji.</p>
        </div></div>
      </section>

      <section className="story" data-form="matriks">
        <div className="wrap"><div className="card">
          <p className="huge neg" data-count>{TEST - s.correct}</p><h2>kalimat ditebak salah oleh FinBERT.</h2>
          <p>Tumpukan berwarna berarti tebakannya tepat. Tumpukan putih berarti meleset.</p>
          <p>Hanya {MATRIX[0][2] + MATRIX[2][0]} kesalahan yang tertukar langsung antara negatif dan positif. Sisanya, {TEST - s.correct - MATRIX[0][2] - MATRIX[2][0]}, terjadi di perbatasan dengan netral.</p>
        </div></div>
      </section>

      <section className="solid pad">
        <div className="wrap split">
          <div>
            <h2 data-a="lines">Tebakan melawan label asli</h2>
            <p>Baca per baris. Dari {CLASS_TEST[1]} kalimat netral, {MATRIX[1][2]} dikira positif. Ini kesalahan terbanyak: kata seperti “growth” atau “sales” terdengar baik, padahal kalimatnya hanya melaporkan fakta.</p>
            <p>Kebalikannya, {MATRIX[2][1]} kalimat positif dianggap netral, biasanya karena kabar baiknya tidak diucapkan terang-terangan.</p>
          </div>
          <div className="table-scroll" tabIndex={0} role="region" aria-label="Confusion matrix, bisa digeser">
            <table className="cm">
              <caption>Confusion matrix FinBERT, {TEST} kalimat uji</caption>
              <thead><tr><th scope="col">Label asli</th>{CLASSES.map((c) => <th key={c} scope="col">Ditebak {c.toLowerCase()}</th>)}<th scope="col">Precision</th><th scope="col">Recall</th><th scope="col">F1</th></tr></thead>
              <tbody>
                {MATRIX.map((r, i) => (
                  <tr key={i} className={CLASS_KEYS[i]}>
                    <th scope="row"><i />{CLASSES[i]}</th>
                    {r.map((v, j) => <td key={j} className={i === j ? 'hit' : 'miss'} style={{ '--v': v / CLASS_TEST[i] } as React.CSSProperties}>{v}</td>)}
                    <td>{dec(s.perClass[i].precision, 2)}</td><td>{dec(s.perClass[i].recall, 2)}</td><td>{dec(s.perClass[i].f1, 2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="fine">Precision, recall, dan F1 per kelas dihitung dari matriks ini.</p>
          </div>
        </div>
      </section>

      <section className="solid white pad">
        <div className="wrap">
          <h2 data-a="lines">FinBERT memimpin. Di belakangnya, TF-IDF mengungguli semua word embedding.</h2>
          <p className="intro">TF-IDF dengan SVM Linear mencapai {dec(classic.f1)}, sedangkan word embedding terbaik, GloVe, berhenti di {dec(bestOf('GloVe').f1)}. Arahkan kursor atau ketuk titik untuk melihat modelnya.</p>
          <Strip />
        </div>
      </section>

      <section className="solid blue pad">
        <div className="wrap split deck-wrap">
          <div className="stay"><h2 data-a="lines">Tiga hal sebelum mempercayai angkanya</h2>
          <p className="actions"><Link className="btn" href="/materi">Pelajari materinya</Link></p></div>
          <div className="deck">
            <div><h3>Selisihnya 26 kalimat</h3><p>FinBERT benar {correctOf(fin)}, BERT {correctOf(bert)}. Dengan {TEST} kalimat uji, margin galat masing-masing sekitar dua poin persen. Keunggulannya perlu diuji ulang dengan beberapa pembagian data.</p></div>
            <div><h3>Datanya mungkin pernah dilihat</h3><p>Varian ProsusAI/finbert disetel dengan Financial PhraseBank, dataset yang sama. Bila varian itu yang dipakai, sebagian kalimat uji bisa jadi sudah dikenalnya.</p></div>
            <div><h3>Beritanya dari satu bursa</h3><p>Kalimatnya tentang perusahaan di bursa Helsinki dan berbahasa Inggris. Hasil ini belum tentu berlaku untuk berita komoditas atau berita Indonesia.</p></div>
          </div>
        </div>
      </section>
    </>
  );
}
