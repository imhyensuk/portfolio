/**
 * motion.js — 전역 모션 레이어
 *  • Lenis 스무스 스크롤 ↔ GSAP ScrollTrigger 동기화 (싱글턴)
 *  • 스크롤 잠금/해제 (모달·메뉴)
 *  • 공통 훅: useGsap (gsap.context 기반 자동 정리)
 */
import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

let lenis = null;

export function initLenis() {
  if (lenis) return lenis;
  lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis && lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

export function destroyLenis() {
  if (!lenis) return;
  lenis.destroy();
  lenis = null;
}

export const getLenis = () => lenis;

/* 모달·메뉴가 겹쳐 열려도 안전하도록 카운트 기반 잠금 */
let lockCount = 0;
export function lockScroll() {
  lockCount += 1;
  if (lockCount === 1) {
    lenis?.stop();
    document.documentElement.classList.add('is-locked');
  }
}
export function unlockScroll() {
  lockCount = Math.max(0, lockCount - 1);
  if (lockCount === 0) {
    lenis?.start();
    document.documentElement.classList.remove('is-locked');
  }
}

export function scrollToTop(immediate = true) {
  if (lenis) lenis.scrollTo(0, { immediate, force: true });
  else window.scrollTo(0, 0);
}

export function scrollToEl(target, offset = 0) {
  if (lenis) lenis.scrollTo(target, { offset, duration: 1.4 });
  else document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
}

/**
 * gsap.context 로 스코프를 잡고 언마운트 시 전부 revert.
 * deps 가 바뀌면 다시 생성된다 (언어 전환 등).
 */
export function useGsap(setup, deps = []) {
  const scope = useRef(null);
  useLayoutEffect(() => {
    if (!scope.current) return undefined;
    let extraCleanup;
    const ctx = gsap.context(() => { extraCleanup = setup(scope.current); }, scope);
    /* 레이아웃(폰트·이미지)이 자리 잡은 뒤 한 번 더 계산 */
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      cancelAnimationFrame(id);
      if (typeof extraCleanup === 'function') extraCleanup();
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return scope;
}

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export { gsap, ScrollTrigger };

/* 프리로더가 끝난 뒤 실행 (이미 끝났으면 즉시). 반환값은 정리 함수 */
export function whenReady(cb) {
  if (document.documentElement.classList.contains('is-ready')) {
    cb();
    return () => {};
  }
  const handler = () => cb();
  window.addEventListener('app:ready', handler, { once: true });
  return () => window.removeEventListener('app:ready', handler);
}
