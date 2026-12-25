'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [['/', 'Ringkasan'], ['/materi', 'Materi'], ['/eksperimen', 'Eksperimen']] as const;

export default function Nav() {
  const path = usePathname();
  return (
    <header className="nav">
      <Link href="/" className="brand" aria-label="Dashboard NLP, ke Ringkasan">
        <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
          <path d="M3 8h26" stroke="var(--ink)" strokeWidth="5" /><path d="M3 16h16" stroke="var(--neu)" strokeWidth="5" />
          <path d="M3 24h8" stroke="var(--neg)" strokeWidth="5" /><path d="M14 24h15" stroke="var(--pos)" strokeWidth="5" />
        </svg>
        <span>Dashboard NLP</span>
      </Link>
      <nav aria-label="Utama">
        {LINKS.map(([href, text]) => (
          <Link key={href} href={href} aria-current={path === href ? 'page' : undefined}>{text}</Link>
        ))}
      </nav>
      <Link href="/materi#coba" className="btn small">Coba satu kalimat</Link>
    </header>
  );
}
