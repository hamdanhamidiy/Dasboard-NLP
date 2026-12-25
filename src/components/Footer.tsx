import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="foot solid dark">
      <div className="wrap foot-grid">
        <div>
          <p className="foot-title">Dashboard NLP</p>
          <p>Mini project klasifikasi sentimen berita keuangan berbahasa Inggris.</p>
        </div>
        <nav aria-label="Kaki halaman">
          <Link href="/">Ringkasan</Link>
          <Link href="/materi">Materi</Link>
          <Link href="/eksperimen">Eksperimen</Link>
          <a href="https://github.com/hamdanhamidiy/Dasboard-NLP">Kode di GitHub</a>
        </nav>
        <div>
          <p>Data: <a href="https://huggingface.co/datasets/takala/financial_phrasebank">Financial PhraseBank</a>, Malo dkk. (2014), lisensi CC BY-NC-SA 3.0.</p>
          <p>FinBERT: <a href="https://arxiv.org/abs/1908.10063">Araci (2019)</a>.</p>
        </div>
      </div>
    </footer>
  );
}
