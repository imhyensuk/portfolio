import React, { useCallback, useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';

import { LanguageProvider, useLang } from './context/LanguageContext';
import { initLenis, destroyLenis, ScrollTrigger } from './lib/motion';
import Preloader from './components/Preloader';
import { Cursor, ScrollRail, Grain, RouteCurtain } from './components/Chrome';
import Footer from './components/Footer';
import Nav from './page/nav/nav';
import Home from './page/home/home';
import About from './page/about/about';
import Skills from './page/skills/skills';
import Projects from './page/projects/projects';
import Download from './page/download/download';
import Contact from './page/contact/contact';
import Docs from './page/docs/docs';
import DocArticle from './page/docs/docArticle';

function AppInner() {
  const { lang } = useLang();
  /* 프리로더는 세션당 한 번만 — 새로고침·딥링크에서는 바로 본문을 보여준다 */
  const [ready, setReady] = useState(() => {
    let seen = false;
    try { seen = sessionStorage.getItem('ihs:loaded') === '1'; } catch {}
    if (seen) document.documentElement.classList.add('is-ready');
    return seen;
  });

  useEffect(() => {
    initLenis();
    return () => destroyLenis();
  }, []);

  /* 프리로더가 끝나면 페이지의 인트로 애니메이션이 시작되도록 신호를 보낸다 */
  const onLoaded = useCallback(() => {
    setReady(true);
    try { sessionStorage.setItem('ihs:loaded', '1'); } catch {}
    document.documentElement.classList.add('is-ready');
    window.dispatchEvent(new Event('app:ready'));
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, []);

  return (
    <Router>
      {!ready && <Preloader onDone={onLoaded} lang={lang} />}
      <RouteCurtain />
      <Grain />
      <Cursor />
      <ScrollRail />
      <Nav />
      <main className="app-main">
        <Routes>
          <Route path="/"         element={<Home />} />
          <Route path="/about"    element={<About />} />
          <Route path="/skills"   element={<Skills />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/download" element={<Download />} />
          <Route path="/docs"     element={<Docs />} />
          <Route path="/docs/:slug" element={<DocArticle />} />
          <Route path="/contact"  element={<Contact />} />
          <Route path="*"         element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </Router>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AppInner />
    </LanguageProvider>
  );
}
