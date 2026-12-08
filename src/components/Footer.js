import React from 'react';
import { Link } from 'react-router-dom';
import { useLang } from '../context/LanguageContext';
import { gsap, useGsap, scrollToTop, prefersReducedMotion } from '../lib/motion';
import { Scramble } from './Text';
import CopyEmail from './CopyEmail';
import './Footer.css';

export default function Footer() {
  const { t, lang } = useLang();

  const scope = useGsap((root) => {
    if (prefersReducedMotion()) return;
    gsap.from(root.querySelectorAll('.ft-mark-c'), {
      yPercent: 100,
      ease: 'expo.out',
      duration: 1.2,
      stagger: 0.04,
      scrollTrigger: { trigger: root.querySelector('.ft-mark'), start: 'top 95%' },
    });
  }, []);

  const links = [
    { label: t.nav.about, path: '/about' },
    { label: t.nav.skills, path: '/skills' },
    { label: t.nav.projects, path: '/projects' },
    { label: t.nav.docs, path: '/docs' },
    { label: t.nav.download, path: '/download' },
    { label: t.nav.contact, path: '/contact' },
  ];

  return (
    <footer className="ft" ref={scope}>
      <div className="ft-top">
        <div className="ft-cta">
          <Scramble className="eyebrow" text={lang === 'ko' ? '[ 연락 채널 열림 ]' : '[ CHANNEL OPEN ]'} />
          <h2 className="ft-cta-title">
            {lang === 'ko' ? <>같이 만들<br />준비가 됐습니다.</> : <>Ready to build<br />something real.</>}
          </h2>
          <Link to="/contact" className="btn btn-light btn-lg">
            {lang === 'ko' ? '메시지 보내기' : 'Start a conversation'}
            <span className="btn-arrow">→</span>
          </Link>
        </div>

        <div className="ft-cols">
          <div className="ft-col">
            <span className="ft-k">{lang === 'ko' ? '페이지' : 'Index'}</span>
            {links.map(l => (
              <Link key={l.path} to={l.path} className="ft-link">{l.label}</Link>
            ))}
          </div>
          <div className="ft-col">
            <span className="ft-k">{lang === 'ko' ? '연결' : 'Connect'}</span>
            <a className="ft-link" href="https://github.com/imhyensuk" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
            <CopyEmail variant="inline" className="ft-copy" />
          </div>
        </div>
      </div>

      <div className="ft-mark" aria-label="IMHYEONSEOK">
        {'IMHYEONSEOK'.split('').map((c, i) => (
          <span key={i} className="ft-mark-m"><span className="ft-mark-c">{c}</span></span>
        ))}
      </div>

      <div className="ft-bar">
        <span>{t.contact.footer.replace('2025', '2026')}</span>
        <span>{t.contact.madeBy}</span>
        <button className="ft-top-btn" onClick={() => scrollToTop(false)}>
          {lang === 'ko' ? '맨 위로 ↑' : 'Back to top ↑'}
        </button>
      </div>
    </footer>
  );
}
