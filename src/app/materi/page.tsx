import type { Metadata } from 'next';
import Link from 'next/link';
import MetricLab from '@/components/MetricLab';
import ReprPicker from '@/components/ReprPicker';
import TextLab from '@/components/TextLab';
import { CLASSES, CLASS_KEYS, CLASS_TOTAL, TEST, TEXT_LENGTH, TOTAL, TRAIN, dec, int, pct } from '@/lib/data';

export const metadata: Metadata = { title: 'Materi', description: 'Dataset, preprocessing, delapan representasi teks, algoritma, dan metrik, dijelaskan dengan contoh yang bisa dicoba.' };

export default function Page() {
  return (
    <>
      <section className="hero short" data-form="vektor">
        <div className="wrap">
          <h1><span>Dari kalimat</span> <span>menjadi angka</span></h1>
          <p className="lead">Komputer tidak membaca kata. Halaman ini mengikuti satu kalimat berita sampai menjadi titik yang bisa dipisahkan menurut sentimennya.</p>
          <p className="actions"><a className="btn" href="#coba">Coba satu kalimat</a><a className="link" href="#representasi">Bandingkan representasi</a></p>
        </div>
        <p className="legend wrap"><span className="neg">Negatif</span><span className="neu">Netral</span><span className="pos">Positif</span><small>Ilustrasi ruang vektor, bukan hasil model</small></p>
      </section>

      <section className="solid white pad" id="dataset">
        <div className="wrap split">
          <div>
            <h2 data-a="lines">Bahan belajarnya: Financial PhraseBank</h2>
            <p>Kumpulan kalimat dari berita berbahasa Inggris tentang perusahaan di bursa Helsinki. Enam belas orang yang paham pasar keuangan memberi label, menurut dampaknya bagi harga saham dari sudut pandang investor.</p>
            <p>Proyek ini memakai {int(4846)} kalimat, yaitu versi yang labelnya disepakati minimal separuh penilai. Enam baris ganda dihapus.</p>
            <blockquote>“According to Gran, the company has no plans to move all production to Russia, although that is where the company is growing.”<footer>Contoh kalimat netral dari dataset</footer></blockquote>
          </div>
          <div>
            <dl className="facts">
              <div><dt>Setelah dibersihkan</dt><dd>{int(TOTAL)}</dd></div>
              <div><dt>Data latih</dt><dd>{int(TRAIN)}</dd></div>
              <div><dt>Data uji</dt><dd>{int(TEST)}</dd></div>
            </dl>
            <div className="table-scroll" tabIndex={0} role="region" aria-label="Statistik kelas, bisa digeser">
              <table className="plain">
                <thead><tr><th scope="col">Kelas</th><th scope="col" className="num">Kalimat</th><th scope="col" className="num">Porsi</th><th scope="col" className="num">Rata-rata kata</th><th scope="col" className="num">Rata-rata huruf</th><th scope="col" className="num">Huruf terpanjang</th></tr></thead>
                <tbody>{CLASSES.map((c, i) => <tr key={c} className={CLASS_KEYS[i]}><th scope="row"><i />{c}</th><td className="num">{int(CLASS_TOTAL[i])}</td><td className="num">{pct(CLASS_TOTAL[i] / TOTAL)}</td><td className="num">{dec(TEXT_LENGTH[i].word, 1)}</td><td className="num">{dec(TEXT_LENGTH[i].char, 1)}</td><td className="num">{TEXT_LENGTH[i].max}</td></tr>)}</tbody>
              </table>
            </div>
            <p className="fine">Panjang kalimat hampir sama di ketiga kelas, jadi panjang saja tidak cukup untuk menebak sentimen.</p>
          </div>
        </div>
      </section>

      <section className="solid pad" id="coba">
        <div className="wrap">
          <h2 data-a="lines">Tulis kalimat, lihat apa yang tersisa</h2>
          <p className="intro">Langkahnya meniru preprocessing proyek ini dan dihitung langsung di browser Anda.</p>
          <TextLab />
        </div>
      </section>

      <section className="solid dark pad" id="representasi">
        <div className="wrap">
          <h2 data-a="lines">Delapan cara mewakili kalimat</h2>
          <p className="intro">Tiga menghitung kata, tiga memakai vektor kata, dan dua membaca seluruh kalimat sekaligus.</p>
          <ReprPicker />
        </div>
      </section>

      <section className="solid white pad" id="algoritma">
        <div className="wrap split">
          <h2 data-a="lines">Lalu siapa yang memutuskan?</h2>
          <div className="faq">
            <details open><summary>Decision Tree</summary><p>Menyusun pertanyaan bertingkat, misalnya “apakah ada kata fell?”. Mudah dijelaskan, tetapi goyah saat fiturnya ribuan. Bersama SMOTE dan Bag of Words, akurasinya jatuh ke 39,7%.</p></details>
            <details><summary>Naive Bayes</summary><p>Menghitung peluang tiap kelas dari kemunculan kata, dengan anggapan kata-kata saling bebas. Cepat dan stabil. Versi Gaussian dipakai untuk word embedding karena nilainya pecahan.</p></details>
            <details><summary>Support Vector Machine</summary><p>Mencari batas dengan jarak terlebar antar kelas. Kernel linear cocok untuk ribuan kolom hitungan kata, sedangkan RBF dipakai pada vektor padat 100 dimensi.</p></details>
            <details><summary>Fine-tuning Transformer</summary><p>BERT dan FinBERT sudah memahami bahasa sebelum proyek dimulai. Bobotnya disesuaikan sedikit dengan data latih, tanpa vektorisasi terpisah.</p></details>
            <details><summary>SMOTE</summary><p>Bukan algoritma klasifikasi, melainkan cara menambah contoh kelas kecil dengan membuat titik baru di antara contoh yang ada. Hanya data latih yang boleh ditambah.</p></details>
          </div>
        </div>
      </section>

      <section className="solid pad" id="metrik">
        <div className="wrap split">
          <div>
            <h2 data-a="lines">Akurasi tinggi bisa menipu</h2>
            <p>Precision menjawab: dari yang ditebak negatif, berapa yang memang negatif? Recall menjawab: dari semua yang negatif, berapa yang ditemukan? F1 menggabungkan keduanya.</p>
            <p>Weighted F1 merata-ratakan kelas menurut jumlahnya. Macro F1 memberi bobot sama, sehingga kelas kecil ikut menentukan.</p>
            <p className="actions"><Link className="btn" href="/eksperimen">Lihat 26 eksperimen</Link></p>
          </div>
          <MetricLab />
        </div>
      </section>
    </>
  );
}
