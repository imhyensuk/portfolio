/**
 * Text.js — 타이포 모션 프리미티브
 *  • WordReveal  : 스크롤에 묶여 단어가 희미 → 회색 → 본색으로 순차 점등
 *  • Scramble    : 모노 라벨이 무작위 글리프에서 해독되듯 나타남
 *  • SplitChars  : 글자 단위 마스크 (히어로 타이틀 상승 애니메이션용)
 */
import React, { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger, useGsap, prefersReducedMotion } from '../lib/motion';
import { useTheme } from '../lib/theme';

/* ─────────────────────────── WordReveal ─────────────────────────── */
export function WordReveal({
  as: Tag = 'p',
  text,
  className = '',
  tone = 'dark',          // dark: 어두운 배경 위 흰 글자, light: 밝은 배경 위 검은 글자
  start = 'top 85%',
  end = 'bottom 45%',
  trigger,                // 외부 트리거 요소(선택)
}) {
  const theme = useTheme();
  const scope = useGsap((root) => {
    const words = root.querySelectorAll('.wr-w');
    const finalColor = getComputedStyle(root).color;
    const flash = '#ff4d17';
    if (prefersReducedMotion()) {
      gsap.set(words, { opacity: 1, color: finalColor });
      return;
    }
    gsap.timeline({
      scrollTrigger: {
        trigger: trigger || root,
        start,
        end,
        scrub: 0.6,
      },
    })
      .to(words, { opacity: 1, color: flash, stagger: 0.1, duration: 0.3, ease: 'power2.inOut' })
      .to(words, { color: finalColor, stagger: 0.1, duration: 0.3, ease: 'power2.inOut' }, 0.3);
  }, [text, tone, theme]);

  const words = String(text).split(/(\s+)/);
  return (
    <Tag ref={scope} className={`wr wr--${tone} ${className}`}>
      {words.map((w, i) =>
        /^\s+$/.test(w) ? w : <span key={i} className="wr-w">{w}</span>
      )}
    </Tag>
  );
}

/* ─────────────────────────── Scramble ─────────────────────────── */
const GLYPHS = '!<>-_\\/[]{}=+*^?#01ABCDEFXYZ';

export function Scramble({
  as: Tag = 'span',
  text,
  className = '',
  trigger = 'view',   // 'view' | 'mount' | 'hover'
  delay = 0,
  duration = 0.9,
}) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const target = String(text);
    let raf = 0;
    let timer = 0;

    const run = () => {
      cancelAnimationFrame(raf);
      if (prefersReducedMotion()) { el.textContent = target; return; }
      const t0 = performance.now();
      const total = duration * 1000;
      const tick = (now) => {
        const p = Math.min(1, (now - t0) / total);
        const settled = Math.floor(p * target.length);
        let out = '';
        for (let i = 0; i < target.length; i += 1) {
          const ch = target[i];
          if (i < settled || ch === ' ') out += ch;
          else out += GLYPHS[(Math.random() * GLYPHS.length) | 0];
        }
        el.textContent = out;
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    const later = () => { timer = setTimeout(run, delay * 1000); };

    let st = null;
    if (trigger === 'mount') { el.textContent = target.replace(/\S/g, '\u00a0'); later(); }
    else if (trigger === 'view') {
      el.textContent = target.replace(/\S/g, ' ');
      st = ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: later });
    } else {
      el.textContent = target;
    }

    const onHover = () => run();
    if (trigger === 'hover') el.parentElement?.addEventListener('mouseenter', onHover);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      st?.kill();
      if (trigger === 'hover') el.parentElement?.removeEventListener('mouseenter', onHover);
    };
  }, [text, trigger, delay, duration]);

  /* 텍스트는 effect 가 직접 채운다 (React 텍스트 노드와 충돌 방지) */
  return <Tag ref={ref} className={`scramble ${className}`} aria-label={text} />;
}

/* ─────────────────────────── SplitChars ─────────────────────────── */
export function SplitChars({ text, className = '' }) {
  /* 단어 단위로 묶어 두어야 줄바꿈이 단어 사이에서만 일어난다 */
  const words = String(text).split(' ');
  return (
    <span className={`sc ${className}`} aria-label={text}>
      {words.map((word, wi) => (
        <React.Fragment key={wi}>
          {wi > 0 && ' '}
          <span className="sc-w" aria-hidden="true">
            {Array.from(word).map((ch, i) => (
              <span key={i} className="sc-c">
                <span className="sc-i">{ch}</span>
              </span>
            ))}
          </span>
        </React.Fragment>
      ))}
    </span>
  );
}

/* data-reveal 요소를 뷰 진입 시 아래에서 떠오르게 (useGsap 안에서 호출) */
export function bindReveals(root) {
  const items = root.querySelectorAll('[data-reveal]');
  if (!items.length) return;
  if (prefersReducedMotion()) { gsap.set(items, { autoAlpha: 1, y: 0 }); return; }
  gsap.set(items, { autoAlpha: 0, y: 40 });
  ScrollTrigger.batch(items, {
    start: 'top 90%',
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, { autoAlpha: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.08 }),
  });
}

/* 페이지 히어로 타이틀 글자 상승 (useGsap 안에서 호출) */
export function riseChars(root, selector = '.sc-i', delay = 0.15) {
  const chars = root.querySelectorAll(selector);
  if (!chars.length) return null;
  if (prefersReducedMotion()) return null;
  return gsap.from(chars, {
    yPercent: 110,
    duration: 1.1,
    ease: 'expo.out',
    stagger: 0.025,
    delay,
  });
}
