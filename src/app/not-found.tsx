import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="hero short" data-form="vektor">
      <div className="wrap"><h1><span>Halaman ini</span> <span>tidak ada</span></h1><p className="lead">Alamatnya mungkin salah ketik atau sudah dipindah.</p><p className="actions"><Link className="btn" href="/">Kembali ke Ringkasan</Link></p></div>
    </section>
  );
}
