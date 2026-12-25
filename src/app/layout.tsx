import type { Metadata, Viewport } from 'next';
import { Archivo } from 'next/font/google';
import Stage from '@/components/stage/Stage';
import Motion from '@/components/Motion';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import './globals.css';

const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font', display: 'swap' });

export const metadata: Metadata = {
  title: { default: 'Dashboard NLP: sentimen 4.840 kalimat berita keuangan', template: '%s | Dashboard NLP' },
  description: 'Hasil 26 eksperimen klasifikasi sentimen pada Financial PhraseBank, dari Bag of Words sampai FinBERT, lengkap dengan materi dan alat coba.',
};
export const viewport: Viewport = { themeColor: '#EDF0F2' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={archivo.variable}>
      <body>
        <a className="skip" href="#isi">Lewati ke isi</a>
        <Stage />
        <Nav />
        <Motion />
        <main id="isi" tabIndex={-1}>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
