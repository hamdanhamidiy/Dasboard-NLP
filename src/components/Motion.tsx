'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const main = () => document.getElementById('isi')!;

/** Gulir halus, animasi masuk, dan transisi antar halaman. */
export default function Motion() {
  const router = useRouter();
  const pathname = usePathname();
  const lenis = useRef<Lenis | null>(null);
  const leaving = useRef(false);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger, SplitText);
    ScrollTrigger.config({ ignoreMobileResize: true });
    if (calm() || !matchMedia('(pointer: fine)').matches) return;
    const l = (lenis.current = new Lenis({ lerp: 0.12 }));
    l.on('scroll', ScrollTrigger.update);
    const raf = (t: number) => l.raf(t * 1000);
    gsap.ticker.add(raf);
    return () => {
      gsap.ticker.remove(raf);
      l.destroy();
      lenis.current = null;
    };
  }, []);

  useEffect(() => {
    let timer = 0;
    const jump = (hash: string) => {
      const target = document.getElementById(hash.slice(1));
      if (!target) return false;
      if (lenis.current) lenis.current.scrollTo(target, { duration: 1.1 }); // jarak dari nav diambil dari scroll-padding-top
      else target.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' });
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
      return true;
    };
    const click = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.('a[href]');
      if (!(a instanceof HTMLAnchorElement) || a.target || a.origin !== location.origin) return;
      if (a.pathname === location.pathname) {
        if (a.hash && jump(a.hash)) {
          e.preventDefault();
          e.stopPropagation();
          history.replaceState(history.state, '', a.hash);
        }
        return;
      }
      if (calm()) return;
      e.preventDefault();
      e.stopPropagation();
      if (leaving.current) return;
      leaving.current = true;
      document.documentElement.classList.add('leaving');
      timer = window.setTimeout(() => router.push(a.pathname + a.hash, { scroll: false }), 280);
      // Kalau halaman tujuan gagal dimuat, isi yang lama dikembalikan.
      window.setTimeout(() => document.documentElement.classList.remove('leaving'), 4000);
    };
    document.addEventListener('click', click, true);
    return () => {
      document.removeEventListener('click', click, true);
      clearTimeout(timer);
    };
  }, [router]);

  useEffect(() => {
    const root = main();
    if (leaving.current) {
      leaving.current = false;
      const target = location.hash && document.getElementById(location.hash.slice(1));
      const y = target ? target.getBoundingClientRect().top + scrollY - 80 : 0;
      window.scrollTo(0, y);
      lenis.current?.resize();
      lenis.current?.scrollTo(y, { immediate: true, force: true });
      document.documentElement.classList.remove('leaving');
      root.focus({ preventScroll: true });
    }
    if (calm()) return;
    let alive = true;
    const ctx = gsap.context(() => {}, root);
    document.fonts.ready.then(() => {
      if (!alive) return;
      ctx.add(() => {
        const below = (el: Element) => el.getBoundingClientRect().top > innerHeight * 0.92;
        gsap.utils.toArray<HTMLElement>('[data-a="lines"]').filter(below).forEach((el) =>
          SplitText.create(el, {
            type: 'lines', mask: 'lines', linesClass: 'line', autoSplit: true,
            onSplit: (s) => gsap.from(s.lines, { yPercent: 115, duration: 1, stagger: 0.08, ease: 'power4.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } }),
          })
        );
        gsap.utils.toArray<HTMLElement>('[data-a="group"]').filter(below).forEach((el) =>
          gsap.from(el.children, { autoAlpha: 0, y: 26, duration: 0.8, stagger: Math.min(0.09, 0.6 / el.children.length), ease: 'power3.out', clearProps: 'all', scrollTrigger: { trigger: el, start: 'top 90%', once: true } })
        );
      });
      ctx.add(() => {
        // Angka besar menghitung naik sekali saat terlihat.
        gsap.utils.toArray<HTMLElement>('[data-count]').forEach((el) => {
          const text = el.textContent ?? '';
          const places = text.match(/,(\d+)/)?.[1].length ?? 0;
          const state = { v: 0 };
          gsap.to(state, {
            v: parseFloat(text.replace(',', '.')), duration: 0.9, ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 85%', once: true },
            onUpdate: () => { el.textContent = state.v.toFixed(places).replace('.', ',') + (text.endsWith('%') ? '%' : ''); },
            onComplete: () => { el.textContent = text; },
          });
        });
        // Panel besar naik dan melebar saat masuk layar.
        gsap.utils.toArray<HTMLElement>('.solid.pad').forEach((el) =>
          gsap.fromTo(el, { clipPath: 'inset(0 4% 0 4% round 72px)' }, { clipPath: 'inset(0 0% 0 0% round 40px)', ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 35%', scrub: true } })
        );
        // Kartu kalimat melayang dengan kecepatan berbeda.
        gsap.utils.toArray<HTMLElement>('.clip').forEach((el, i) =>
          gsap.to(el, { y: -90 - i * 70, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.6 } })
        );
      });
      ScrollTrigger.refresh();
    });
    // Grafik mulai digambar saat terlihat.
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } }),
      { threshold: 0.2 }
    );
    root.querySelectorAll('[data-draw]').forEach((el) => { el.classList.add('armed'); io.observe(el); });
    const grow = new ResizeObserver(() => ScrollTrigger.refresh());
    grow.observe(root);
    return () => {
      alive = false;
      io.disconnect();
      grow.disconnect();
      ctx.revert();
    };
  }, [pathname]);

  return null;
}
