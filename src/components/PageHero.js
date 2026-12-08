/**
 * PageHero — 서브 페이지 공통 히어로.
 * 프리로더가 끝나면 글자가 마스크 아래에서 솟아오르고,
 * 스크롤하면 타이틀이 살짝 밀려 올라가며 흐려진다.
 */
import React from 'react';
import { gsap, useGsap, whenReady, prefersReducedMotion } from '../lib/motion';
import { SplitChars, Scramble } from './Text';

export default function PageHero({ index, label, lines, lead, meta = [], children }) {
  const scope = useGsap((root) => {
    if (prefersReducedMotion()) return undefined;
    const chars = root.querySelectorAll('.sc-i');
    const fades = root.querySelectorAll('[data-hero-fade]');
    const tl = gsap.timeline({ paused: true })
      .from(chars, { yPercent: 115, duration: 1.2, ease: 'expo.out', stagger: 0.022 })
      .from(fades, { autoAlpha: 0, y: 24, duration: 0.9, ease: 'power3.out', stagger: 0.08 }, 0.35);

    gsap.to(root.querySelector('.phero-title'), {
      yPercent: -18,
      autoAlpha: 0.25,
      ease: 'none',
      scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: true },
    });
    return whenReady(() => tl.play());
  }, [lines.join('|')]);

  return (
    <header className="phero" ref={scope}>
      <div className="phero-grid" />
      <div className="phero-top" data-hero-fade>
        <div className="wrap">
          <Scramble className="eyebrow is-accent" trigger="mount" delay={0.4} text={`[ ${index} ] ${label}`} />
          <span className="eyebrow">37.5665° N — 126.9780° E</span>
        </div>
      </div>

      <div className="wrap">
        <h1 className="display phero-title">
          {lines.map((line) => <SplitChars key={line} text={line} />)}
        </h1>
        <div className="phero-bottom" data-hero-fade>
          {lead ? <p className="lead">{lead}</p> : <span />}
          {meta.length > 0 && (
            <div className="phero-meta">
              {meta.map(({ k, v }) => (
                <div key={k}>
                  <span className="eyebrow">{k}</span>
                  <b>{v}</b>
                </div>
              ))}
            </div>
          )}
        </div>
        {children}
      </div>
    </header>
  );
}
