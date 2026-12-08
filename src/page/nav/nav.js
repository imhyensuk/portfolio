import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLang } from '../../context/LanguageContext';
import { gsap, lockScroll, unlockScroll } from '../../lib/motion';
import { Scramble } from '../../components/Text';
import CopyEmail from '../../components/CopyEmail';
import { useTheme, toggleTheme } from '../../lib/theme';
import './nav.css';

export default function Nav() {
  const { t, lang, toggleLang } = useLang();
  const theme = useTheme();
  const location = useLocation();
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    document.body.classList.toggle('lang-ko', lang === 'ko');
    document.documentElement.lang = lang;
  }, [lang]);

  const navItems = [
    { label: t.nav.home,     path: '/' },
    { label: t.nav.about,    path: '/about' },
    { label: t.nav.skills,   path: '/skills' },
    { label: t.nav.projects, path: '/projects' },
    { label: t.nav.docs,     path: '/docs' },
    { label: t.nav.download, path: '/download' },
    { label: t.nav.contact,  path: '/contact' },
  ];
  const menuItems = navItems;

  /* 아래로 스크롤하면 숨고, 위로 올리면 나타난다 */
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - lastY) < 6) return;
      setHidden(y > 120 && y > lastY);
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMenuOpen(false); setHidden(false); }, [location.pathname]);

  /* 메뉴 열림/닫힘 애니메이션 + 스크롤 잠금 */
  useLayoutEffect(() => {
    if (!menuOpen) return undefined;
    lockScroll();
    const ctx = gsap.context(() => {
      gsap.fromTo('.menu-panel', { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: 'expo.inOut' });
      gsap.from('.menu-link-in', { yPercent: 110, duration: 0.9, ease: 'expo.out', stagger: 0.05, delay: 0.3 });
      gsap.from('.menu-foot > *', { autoAlpha: 0, y: 16, duration: 0.6, ease: 'power2.out', stagger: 0.06, delay: 0.55 });
    }, menuRef);
    const onKey = (e) => { if (e.key === 'Escape') setMenuOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => {
      ctx.revert();
      unlockScroll();
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const close = () => setMenuOpen(false);

  return (
    <>
      <header className={'nav' + (hidden && !menuOpen ? ' nav--hidden' : '') + (menuOpen ? ' nav--open' : '')}>
        <div className="nav-inner">
          <Link to="/" className="nav-logo" onClick={close} aria-label="Home">
            <span className="nav-logo-mark">IHS</span>
            <span className="nav-logo-sub">Im Hyeonseok<br />Portfolio ©2026</span>
          </Link>

          <nav className="nav-links" aria-label="Primary">
            {navItems.map(({ label, path }) => (
              <Link
                key={path}
                to={path}
                className={'nav-link' + (location.pathname === path || (path !== '/' && location.pathname.startsWith(path + '/')) ? ' is-active' : '')}
                onClick={close}
              >
                <Scramble text={label} trigger="hover" />
              </Link>
            ))}
          </nav>

          <div className="nav-right">
            <button className="nav-lang" onClick={toggleLang} aria-label="Toggle language">
              {lang === 'ko' ? 'KO' : 'EN'}<span>/</span>{lang === 'ko' ? 'EN' : 'KO'}
            </button>
            <button
              className="nav-theme"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? (lang === 'ko' ? '밝은 화면으로' : 'Light mode') : (lang === 'ko' ? '어두운 화면으로' : 'Dark mode')}
            >
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <circle cx="8" cy="8" r="6.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
                <path d="M8 1.75a6.25 6.25 0 0 1 0 12.5z" fill="currentColor" />
              </svg>
            </button>
            <CopyEmail variant="nav" className="nav-cta" />
            <button
              className={'nav-burger' + (menuOpen ? ' is-open' : '')}
              onClick={() => setMenuOpen(v => !v)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
            >
              <span className="nav-burger-label">{menuOpen ? 'Close' : 'Menu'}</span>
              <span className="nav-burger-lines"><i /><i /></span>
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div className="menu" ref={menuRef}>
          <div className="menu-blur" onClick={() => setMenuOpen(false)} />
          <div className="menu-panel" data-lenis-prevent>
            <nav className="menu-links" aria-label="Menu">
              {menuItems.map(({ label, path }, i) => (
                <Link
                  key={path}
                  to={path}
                  className={'menu-link' + (location.pathname === path || (path !== '/' && location.pathname.startsWith(path + '/')) ? ' is-active' : '')}
                  onClick={close}
                >
                  <span className="menu-link-mask">
                    <span className="menu-link-in">
                      <span className="menu-link-num">{String(i + 1).padStart(2, '0')}</span>
                      <span className="menu-link-label">{label}</span>
                    </span>
                  </span>
                </Link>
              ))}
            </nav>
            <div className="menu-foot">
              <div>
                <span className="menu-foot-k">Email</span>
                <CopyEmail variant="inline" />
              </div>
              <div>
                <span className="menu-foot-k">GitHub</span>
                <a href="https://github.com/imhyensuk" target="_blank" rel="noopener noreferrer">github.com/imhyensuk</a>
              </div>
              <div>
                <span className="menu-foot-k">{lang === 'ko' ? '위치' : 'Based in'}</span>
                <span>Seoul, KR · GMT+9</span>
              </div>
              <button className="menu-lang" onClick={toggleLang}>{t.nav.langToggle} →</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
