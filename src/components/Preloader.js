/**
 * Preloader — 레이더 스캐너 + 000%→100% 카운터 + 진행 바.
 * 완료되면 이펙트가 꺼지고, 스캐너가 안쪽으로 접히며, 배경이 위로 걷힌다.
 */
import React, { useLayoutEffect, useRef } from 'react';
import { gsap, lockScroll, unlockScroll, prefersReducedMotion } from '../lib/motion';
import { Scramble } from './Text';
import './Preloader.css';

const TICKS = Array.from({ length: 60 });
const BLIPS = [
  { x: 128, y: 72 }, { x: 70, y: 118 }, { x: 150, y: 140 }, { x: 96, y: 52 },
];

export default function Preloader({ onDone, lang }) {
  const root = useRef(null);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useLayoutEffect(() => {
    const el = root.current;
    lockScroll();
    const q = gsap.utils.selector(el);
    const counter = { v: 0 };
    const fast = prefersReducedMotion();

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => doneRef.current?.(),
      });

      tl.from(q('.pl-scanner'), { scale: 0.6, autoAlpha: 0, duration: 0.4, ease: 'expo.out' })
        .to(counter, {
          v: 100,
          duration: fast ? 0.3 : 0.8,
          ease: 'power1.inOut',
          onUpdate: () => {
            const v = Math.round(counter.v);
            const num = q('.pl-num')[0];
            const fill = q('.pl-bar-fill')[0];
            if (num) num.textContent = `${String(v).padStart(3, '0')}%`;
            if (fill) fill.style.transform = `scaleX(${counter.v / 100})`;
          },
        }, '<0.1')
        .to(q('.pl-sweep, .pl-ring, .pl-blip, .pl-tick'), { autoAlpha: 0, duration: 0.3, ease: 'power2.out' })
        .to(q('.pl-foot'), { autoAlpha: 0, y: 12, duration: 0.4, ease: 'power2.out' }, '<')
        .to(q('.pl-mark'), { scale: 1.3, autoAlpha: 0, duration: 0.7, ease: 'power3.out' }, '<0.1')
        .to(q('.pl-scanner'), { scale: 0.2, autoAlpha: 0, duration: 0.5, ease: 'power3.inOut' }, '<')
        .to(el, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.7, ease: 'expo.inOut' }, '-=0.3');
    }, el);

    return () => {
      ctx.revert();
      unlockScroll();
    };
  }, []);

  return (
    <div className="pl" ref={root} aria-hidden="true">
      <div className="pl-scanner">
        <svg viewBox="0 0 200 200" className="pl-svg">
          {TICKS.map((_, i) => (
            <line
              key={i}
              className="pl-tick"
              x1="100" y1="4" x2="100" y2={i % 5 === 0 ? 14 : 9}
              transform={`rotate(${i * 6} 100 100)`}
            />
          ))}
          <circle className="pl-ring" cx="100" cy="100" r="84" />
          <circle className="pl-ring" cx="100" cy="100" r="60" />
          <circle className="pl-ring" cx="100" cy="100" r="36" />
          <line className="pl-ring" x1="16" y1="100" x2="184" y2="100" />
          <line className="pl-ring" x1="100" y1="16" x2="100" y2="184" />
          {BLIPS.map((b, i) => (
            <circle key={i} className="pl-blip" cx={b.x} cy={b.y} r="2.4" style={{ animationDelay: `${i * 0.45}s` }} />
          ))}
        </svg>
        <div className="pl-sweep" />
        <div className="pl-mark">IHS</div>
      </div>

      <div className="pl-foot">
        <div className="pl-foot-row">
          <Scramble
            className="pl-status"
            trigger="mount"
            text={lang === 'ko' ? 'SYSTEM BOOT · 포트폴리오 로딩' : 'SYSTEM BOOT · LOADING PORTFOLIO'}
          />
          <span className="pl-num">000%</span>
        </div>
        <div className="pl-bar"><div className="pl-bar-fill" /></div>
      </div>
    </div>
  );
}
