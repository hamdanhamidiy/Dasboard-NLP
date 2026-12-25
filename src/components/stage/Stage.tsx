'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { isFormName, type FormName } from './formations';
import type { Projected, Scene } from './scene';

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Satu kanvas untuk semua halaman. Bagian halaman yang punya `data-form`
 * menentukan susunan garisnya. Karena kanvas tidak pernah dibongkar, garis
 * terbang ke susunan baru saat menggulir maupun saat pindah halaman.
 */
export default function Stage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelsRef = useRef<HTMLDivElement>(null);
  const relist = useRef<() => void>(() => {});
  const pathname = usePathname();

  useEffect(() => {
    const canvas = canvasRef.current!;
    const layer = labelsRef.current!;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let scene: Scene | null = null;
    let alive = true;
    let frame = 0;
    let last = 0;
    let sections: HTMLElement[] = [];
    let names: FormName[] = [];
    let lead: FormName | null = null; // susunan halaman sebelumnya
    let pos = 0;
    let dirty = true;
    const pool: HTMLDivElement[] = [];

    relist.current = () => {
      const current = names.length ? track()[Math.round(Math.min(pos, track().length - 1))] : null;
      sections = [...document.querySelectorAll<HTMLElement>('[data-form]')];
      names = sections.map((s) => s.dataset.form).filter(isFormName);
      lead = current && names.length && current !== names[0] ? current : null;
      pos = 0;
      dirty = true;
    };
    const track = () => (lead ? [lead, ...names] : names);

    const drawLabels = (items: Projected[]) => {
      while (pool.length < items.length) {
        const el = document.createElement('div');
        el.className = 'stage-label';
        el.append(document.createElement('b'), document.createElement('span'));
        layer.append(el);
        pool.push(el);
      }
      pool.forEach((el, i) => {
        const item = items[i];
        el.style.opacity = item ? String(item.alpha) : '0';
        if (!item) return;
        const x = Math.min(innerWidth - 74, Math.max(56, item.x));
        el.style.transform = `translate(${x.toFixed(1)}px,${item.y.toFixed(1)}px) translate(-50%,-100%)`;
        const [b, s] = el.children;
        if (b.textContent !== item.label.text) b.textContent = item.label.text;
        const sub = item.label.sub ?? '';
        if (s.textContent !== sub) s.textContent = sub;
      });
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (!scene || !names.length) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const vh = innerHeight;
      const visible = sections.some((s) => {
        const r = s.getBoundingClientRect();
        return r.bottom > 0 && r.top < vh;
      });
      canvas.style.visibility = layer.style.visibility = visible ? 'visible' : 'hidden';
      if (!visible) return;

      let target = lead ? 1 : 0;
      for (let i = 1; i < sections.length; i++) target += clamp((0.92 * vh - sections[i].getBoundingClientRect().top) / (0.72 * vh));
      const gap = target - pos;
      if (calm) {
        if (!dirty && Math.abs(gap) < 0.001) return;
        pos = Math.round(target);
      } else {
        const limit = Math.max(0.95, Math.abs(gap) * 2.4) * dt;
        pos += Math.max(-limit, Math.min(limit, gap * Math.min(1, dt * 9)));
      }
      dirty = false;
      if (lead && pos >= 0.999) {
        lead = null;
        pos -= 1;
        pos = Math.max(0, pos);
      }
      scene.keep([...document.querySelectorAll('[data-keep]')].map((el) => el.getBoundingClientRect()));
      const list = track();
      const i = Math.min(list.length - 1, Math.floor(pos));
      const next = Math.min(list.length - 1, i + 1);
      drawLabels(scene.render(list[i], list[next], next === i ? 0 : pos - i, now / 1000, dt));
    };

    const resize = () => {
      scene?.resize(canvas.clientWidth, canvas.clientHeight);
      dirty = true;
    };
    const move = (e: PointerEvent) => e.pointerType === 'mouse' && scene?.point((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);

    import('./scene')
      .then(({ Scene }) => {
        if (!alive) return;
        scene = new Scene(canvas, calm);
        resize();
        relist.current();
        canvas.dataset.ready = '';
        frame = requestAnimationFrame(tick);
      })
      .catch(() => document.documentElement.classList.add('no-webgl'));

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    addEventListener('pointermove', move, { passive: true });
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      ro.disconnect();
      removeEventListener('pointermove', move);
      scene?.dispose();
      layer.replaceChildren();
    };
  }, []);

  useEffect(() => relist.current(), [pathname]);

  return (
    <div className="stage" aria-hidden="true">
      <canvas ref={canvasRef} />
      <div ref={labelsRef} />
    </div>
  );
}
