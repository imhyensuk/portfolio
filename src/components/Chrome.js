/**
 * Chrome.js — 페이지 위에 떠 있는 전역 장식 레이어
 *  • Cursor       : 시스템 커서를 따라가는 링 (mix-blend difference)
 *  • ScrollRail   : 우측 고정 스크롤 진행 표시
 *  • Grain        : 필름 노이즈
 *  • RouteCurtain : 라우트 전환 시 검은 커튼이 걷힘
 */
import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { gsap, ScrollTrigger, scrollToTop, prefersReducedMotion } from '../lib/motion';
import './Chrome.css';

export function Cursor() {
  const ring = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return undefined;
    const rx = gsap.quickTo(ring.current, 'x', { duration: 0.25, ease: 'power3.out' });
    const ry = gsap.quickTo(ring.current, 'y', { duration: 0.25, ease: 'power3.out' });

    const onMove = (e) => {
      rx(e.clientX); ry(e.clientY);
      const hot = e.target.closest?.('a, button, [data-cursor], input, textarea, select, label');
      ring.current.classList.toggle('is-hot', !!hot);
      document.documentElement.classList.add('cursor-in');
    };
    const onLeave = () => document.documentElement.classList.remove('cursor-in');
    const onDown = () => ring.current.classList.add('is-down');
    const onUp = () => ring.current.classList.remove('is-down');

    window.addEventListener('mousemove', onMove);
    document.addEventListener('mouseleave', onLeave);
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);
    return () => {
      document.documentElement.classList.remove('cursor-in');
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
    };
  }, []);

  return (
    <div className="cursor-ring" ref={ring} aria-hidden="true" />
  );
}

export function ScrollRail() {
  const fill = useRef(null);
  const num = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        if (fill.current) fill.current.style.transform = `scaleY(${self.progress})`;
        if (num.current) num.current.textContent = String(Math.round(self.progress * 100)).padStart(3, '0');
      },
    });
    return () => st.kill();
  }, [pathname]);

  return (
    <div className="rail" aria-hidden="true">
      <span className="rail-num" ref={num}>000</span>
      <div className="rail-track"><div className="rail-fill" ref={fill} /></div>
      <span className="rail-label">Scroll</span>
    </div>
  );
}

export function Grain() {
  return <div className="grain" aria-hidden="true" />;
}

export function RouteCurtain() {
  const { pathname } = useLocation();
  const ref = useRef(null);
  const first = useRef(true);

  useLayoutEffect(() => {
    scrollToTop(true);
    /* 새 페이지의 pin/트리거 위치를 다시 계산 */
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    if (first.current) { first.current = false; return () => cancelAnimationFrame(id); }
    if (prefersReducedMotion()) return () => cancelAnimationFrame(id);
    const tw = gsap.fromTo(
      ref.current,
      { clipPath: 'inset(0% 0% 0% 0%)' },
      { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.85, ease: 'expo.inOut', delay: 0.05 }
    );
    return () => { cancelAnimationFrame(id); tw.kill(); };
  }, [pathname]);

  return <div className="curtain" ref={ref} aria-hidden="true" />;
}
