/**
 * home.js — armory.in 구성을 참고한 롱 스크롤 홈
 *  01 HERO       : 고정(pin) 스테이지 + 흑백 지형 캔버스, 스크롤에 따라 대사가 교차
 *  02 INTRO      : 밝은 섹션, 단어 스크럽 리빌 + 카운트업 수치
 *  03 WORK       : 스택 카드 (PMS · rustai · secreai)
 *  04 CAPABILITY : 3열 역량 + 스크롤 속도 연동 마퀴
 *  05 STATEMENT  : 고정 선언문 교차
 *  06 INDEX      : 다른 페이지로 가는 카드
 */
import React, { useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLang } from '../../context/LanguageContext';
import { gsap, ScrollTrigger, useGsap, whenReady, prefersReducedMotion } from '../../lib/motion';
import { WordReveal, Scramble, SplitChars, bindReveals } from '../../components/Text';
import HeroField from '../../components/HeroField';
import ProjectMedia from '../../components/ProjectMedia';
import SafeImage from '../../components/SafeImage';
import GithubLink from '../../components/GithubLink';
import RegistryLinks from '../../components/RegistryLinks';
import TechTag from '../../components/TechTag';
import { useTheme } from '../../lib/theme';
import { getExtras, pick } from '../../data/projectExtras';
import projects from '../projects/projects.json';
import profileImage from '../../image/profile01.jpeg';
import './home.css';

const COPY = {
  en: {
    heroTag: '[ SYS ] PORTFOLIO — 2026',
    heroEyebrow: 'Developer / Researcher / Builder',
    heroSub: 'Real-time systems in Rust, retrieval for local models,\nand multi-agent AI — built end to end, measured before claimed.',
    scroll: 'Scroll to explore',
    dialogues: [
      { tag: '[ 01 · PMS ]', text: 'Audio built to reach the stage in under fifteen milliseconds.' },
      { tag: '[ 02 · RUSTAI ]', text: 'Research that fits inside a small model’s window.' },
      { tag: '[ 03 · SECREAI ]', text: 'Forty-eight experts. One question. In parallel.' },
      { tag: '[ 04 · KEYTRACK ]', text: 'A mechanical keyboard in about a megabyte.' },
      { tag: '[ 05 · BREWER ]', text: 'An assistant that never leaves the laptop.' },
      { tag: '[ 06 · MEMOPRO ]', text: 'Fifteen gigabytes of weights, trained on eight.' },
    ],
    final: ['Not just written.', 'Built. Measured. Shipped.'],
    introTag: '[ 01 ] INTRODUCING',
    intro: 'I am a senior studying Public Administration and Big Data Analytics, and I build software end to end — from the real-time audio thread to the interface on your phone. Former sound engineer. I care about latency, tokens and honest numbers.',
    workTag: '[ 02 ] SELECTED WORK',
    workLead: 'Six projects across different layers of the stack — each one built from the core outward.',
    allProjects: 'All projects',
    open: 'Open case',
    capTag: '[ 03 ] WHAT I DO',
    capHead: 'Design it. Build it. Measure it. Ship it.',
    caps: [
      { k: 'Systems', t: 'Real-time & native', d: 'Rust cores that own the hot path. Lock-free queues around the audio thread, jitter buffers, FFI into Swift and Kotlin.', tags: ['Rust', 'C/C++', 'Tauri', 'FFI'] },
      { k: 'Intelligence', t: 'Retrieval & agents', d: 'Token-budgeted retrieval, BM25 + embeddings, multi-agent orchestration with tool use and RBAC.', tags: ['LLM', 'RAG', 'PyO3', 'FastAPI'] },
      { k: 'Product', t: 'Interfaces people use', d: 'React and native apps with a design system that starts from one token file — and a reason for every pixel.', tags: ['React', 'Swift', 'Kotlin', 'Design'] },
    ],
    stateA: 'AI lowered the barrier to writing code.',
    stateB: 'I want to lower the barrier to building what you need.',
    stateBtnA: 'Get in touch',
    stateBtnB: 'About me',
    indexTag: '[ 05 ] INDEX',
    indexHead: 'Keep exploring',
    index: [
      { p: '/about', k: 'Profile', t: 'About', d: 'Background, journey and the sound-engineer years.' },
      { p: '/skills', k: 'Stack', t: 'Skills', d: 'Languages, AI tooling and the environments I ship in.' },
      { p: '/docs', k: 'Archive', t: 'Docs', d: 'Research notes, benchmarks and papers.' },
      { p: '/download', k: 'Release', t: 'Download', d: 'Builds, packages and source code.' },
    ],
    readMore: 'Open',
  },
  ko: {
    heroTag: '[ SYS ] 포트폴리오 — 2026',
    heroEyebrow: '개발자 / 연구자 / 빌더',
    heroSub: 'Rust 실시간 시스템, 로컬 모델을 위한 리서치,\n멀티 에이전트 AI — 처음부터 끝까지 만들고, 측정한 뒤 말합니다.',
    scroll: '스크롤해서 둘러보기',
    dialogues: [
      { tag: '[ 01 · PMS ]', text: '15밀리초 안에 무대에 닿도록 설계한 오디오.' },
      { tag: '[ 02 · RUSTAI ]', text: '작은 모델의 창에 딱 맞는 리서치.' },
      { tag: '[ 03 · SECREAI ]', text: '마흔여덟 명의 전문가, 하나의 질문, 동시에.' },
      { tag: '[ 04 · KEYTRACK ]', text: '약 1MB에 담은 기계식 키보드 소리.' },
      { tag: '[ 05 · BREWER ]', text: '노트북 밖으로 나가지 않는 비서.' },
      { tag: '[ 06 · MEMOPRO ]', text: '15GB 가중치를, 8GB에서 학습.' },
    ],
    final: ['코드만 쓰지 않습니다.', '만들고, 재고, 내놓습니다.'],
    introTag: '[ 01 ] 소개',
    intro: '행정학과 빅데이터분석학을 함께 공부하는 4학년으로, 실시간 오디오 스레드부터 휴대폰 속 인터페이스까지 소프트웨어를 끝에서 끝까지 만듭니다. 사운드 엔지니어 출신으로 지연 시간, 토큰, 그리고 정직한 숫자를 중요하게 생각합니다.',
    workTag: '[ 02 ] 주요 작업',
    workLead: '스택의 서로 다른 층에서 만든 여섯 개의 프로젝트. 모두 코어에서 바깥으로 쌓아 올렸습니다.',
    allProjects: '전체 프로젝트',
    open: '자세히 보기',
    capTag: '[ 03 ] 하는 일',
    capHead: '설계하고, 만들고, 측정하고, 내놓습니다.',
    caps: [
      { k: 'Systems', t: '실시간 · 네이티브', d: '핫 패스를 책임지는 Rust 코어. 오디오 스레드 주변의 락프리 큐, 지터버퍼, Swift·Kotlin FFI.', tags: ['Rust', 'C/C++', 'Tauri', 'FFI'] },
      { k: 'Intelligence', t: '리트리벌 · 에이전트', d: '토큰 예산 기반 리트리벌, BM25 + 임베딩, 도구 호출과 RBAC를 갖춘 멀티 에이전트 오케스트레이션.', tags: ['LLM', 'RAG', 'PyO3', 'FastAPI'] },
      { k: 'Product', t: '쓰이는 인터페이스', d: '토큰 파일 하나에서 시작하는 디자인 시스템과, 모든 픽셀에 이유가 있는 React·네이티브 앱.', tags: ['React', 'Swift', 'Kotlin', 'Design'] },
    ],
    stateA: 'AI는 코드를 쓰는 문턱을 낮췄습니다.',
    stateB: '저는 필요한 것을 만드는 문턱을 낮추고 싶습니다.',
    stateBtnA: '연락하기',
    stateBtnB: '소개 보기',
    indexTag: '[ 05 ] 목차',
    indexHead: '더 둘러보기',
    index: [
      { p: '/about', k: 'Profile', t: '소개', d: '배경, 걸어온 길, 사운드 엔지니어 시절.' },
      { p: '/skills', k: 'Stack', t: '기술', d: '언어, AI 도구, 그리고 개발 환경.' },
      { p: '/docs', k: 'Archive', t: '문서', d: '연구 노트, 벤치마크, 논문.' },
      { p: '/download', k: 'Release', t: '다운로드', d: '빌드, 패키지, 소스 코드.' },
    ],
    readMore: '열기',
  },
};

const MARQUEE = ['RUST', 'REACT', 'TAURI', 'PYTHON', 'PYO3', 'FASTAPI', 'SWIFT', 'KOTLIN', 'LLM', 'RAG', 'DSP', 'GSAP'];

function Words({ text, className }) {
  return (
    <span className={className}>
      {text.split(/(\s+)/).map((w, i) => (/^\s+$/.test(w) ? w : <span key={i} className="hw">{w}</span>))}
    </span>
  );
}

/* ───────────────────────── HERO ───────────────────────── */
function Hero({ c, t }) {
  const progress = useRef(0);
  const introDone = useRef(false);
  const theme = useTheme();

  const scope = useGsap((root) => {
    const fg = getComputedStyle(root).color;
    const q = gsap.utils.selector(root);
    const reduced = prefersReducedMotion();

    // 인트로 (프리로더 이후) — 언어·테마 전환으로 다시 만들어질 때는 재생하지 않는다
    const intro = gsap.timeline({ paused: true });
    if (!reduced && !introDone.current) {
      intro
        .from(q('.hh-canvas'), { scale: 1.15, autoAlpha: 0, duration: 1.8, ease: 'expo.out' })
        .from(q('.hh-title .sc-i'), { yPercent: 115, duration: 1.3, ease: 'expo.out', stagger: 0.035 }, 0.1)
        .from(q('[data-hh-fade]'), { autoAlpha: 0, y: 20, duration: 1, ease: 'power3.out', stagger: 0.08 }, 0.5);
    }

    // 스크롤 스토리
    const dlg = q('.hh-dlg');
    gsap.set(dlg, { autoAlpha: 0 });
    gsap.set(q('.hh-final'), { autoAlpha: 0 });
    gsap.set(q('.hw'), { opacity: 0.1 });

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: root,
        start: 'top top',
        end: () => `+=${window.innerHeight * (dlg.length + 1.5) * 0.55}`,
        pin: q('.hh-stage')[0],
        scrub: 0.8,
        onUpdate: (self) => {
          progress.current = self.progress;
          const steps = dlg.length + 2;
          const step = Math.min(steps - 1, Math.floor(self.progress * steps));
          q('.hh-step').forEach((el, i) => el.classList.toggle('is-on', i <= step));
        },
      },
    });

    tl.to(q('.hh-intro'), { autoAlpha: 0, y: -80, duration: 1 }, 0.2)
      .to(q('.hh-canvas-wrap'), { scale: 1.25, duration: 1.4 + dlg.length * 2.6 + 1 }, 0);

    dlg.forEach((el, i) => {
      const at = 1.4 + i * 2.6;
      const words = el.querySelectorAll('.hw');
      tl.to(el, { autoAlpha: 1, duration: 0.3 }, at)
        .to(words, { opacity: 1, color: '#ff4d17', stagger: 0.06, duration: 0.3 }, at + 0.1)
        .to(words, { color: fg, stagger: 0.06, duration: 0.3 }, at + 0.45)
        .to(el, { autoAlpha: 0, y: -40, duration: 0.5 }, at + 2.1);
    });

    const finAt = 1.4 + dlg.length * 2.6;
    const fin = q('.hh-final')[0];
    tl.to(fin, { autoAlpha: 1, duration: 0.3 }, finAt)
      .to(fin.querySelectorAll('.hw'), { opacity: 1, color: fg, stagger: 0.05, duration: 0.3 }, finAt + 0.05)
      .to({}, { duration: 0.6 });

    return whenReady(() => { introDone.current = true; intro.play(); });
  }, [c, theme]);

  return (
    <section className="hh" ref={scope}>
      <div className="hh-stage">
        <div className="hh-canvas-wrap">
          <HeroField progressRef={progress} className="hh-canvas" />
        </div>
        <div className="hh-vignette" />

        <div className="hh-hud hh-hud--top wrap" data-hh-fade>
          <Scramble className="eyebrow" trigger="mount" delay={0.6} text={c.heroTag} />
          <span className="eyebrow hh-live"><i /> {t.contact.locationValue}</span>
        </div>

        <div className="hh-intro wrap">
          <Scramble className="eyebrow" trigger="mount" delay={0.8} text={c.heroEyebrow} />
          <h1 className="display hh-title">
            <SplitChars text="IM" />
            <SplitChars text="HYEONSEOK" />
          </h1>
          <div className="hh-intro-row" data-hh-fade>
            <p className="lead hh-sub">{c.heroSub}</p>
            <div className="hh-cta">
              <Link to="/projects" className="btn btn-light btn-lg">
                {t.home.ctaProjects} <span className="btn-arrow">→</span>
              </Link>
              <Link to="/contact" className="btn btn-ghost btn-lg">
                {t.home.ctaContact}
              </Link>
            </div>
          </div>
        </div>

        {c.dialogues.map((d) => (
          <div className="hh-dlg wrap" key={d.tag}>
            <span className="eyebrow hh-dlg-tag">{d.tag}</span>
            <h2 className="h1 hh-dlg-t"><Words text={d.text} /></h2>
          </div>
        ))}

        <div className="hh-final wrap">
          <h2 className="h1 hh-dlg-t">
            <Words text={c.final[0]} /><br />
            <Words text={c.final[1]} />
          </h2>
        </div>

        <div className="hh-hud hh-hud--bottom wrap" data-hh-fade>
          <span className="eyebrow hh-scroll"><i />{c.scroll}</span>
          <div className="hh-steps">
            {Array.from({ length: c.dialogues.length + 2 }, (_, i) => <span key={i} className="hh-step" />)}
          </div>
          <span className="eyebrow">37.5665° N / 126.9780° E</span>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── INTRO ───────────────────────── */
function Intro({ c, t }) {
  const h = t.home;
  const stats = [
    { n: h.stat1Num, l: h.stat1Label },
    { n: h.stat2Num, l: h.stat2Label },
    { n: h.stat3Num, l: h.stat3Label },
    { n: h.stat4Num, l: h.stat4Label },
  ];

  const scope = useGsap((root) => {
    bindReveals(root);
    if (prefersReducedMotion()) return;
    gsap.fromTo(root.querySelector('.hi-photo'),
      { clipPath: 'inset(100% 0% 0% 0%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', ease: 'expo.inOut', duration: 1.4,
        scrollTrigger: { trigger: root.querySelector('.hi-photo'), start: 'top 80%' } });
    gsap.fromTo(root.querySelector('.hi-photo img'), { yPercent: -8, scale: 1.15 }, {
      yPercent: 8, scale: 1.15, ease: 'none',
      scrollTrigger: { trigger: root.querySelector('.hi-photo'), start: 'top bottom', end: 'bottom top', scrub: true },
    });
    root.querySelectorAll('.hi-stat-n').forEach((el) => {
      const raw = el.dataset.value;
      const m = raw.match(/^(\D*)(\d+)(.*)$/);
      if (!m) return;
      const obj = { v: 0 };
      gsap.to(obj, {
        v: Number(m[2]), duration: 1.6, ease: 'power3.out',
        onUpdate: () => { el.textContent = `${m[1]}${Math.round(obj.v)}${m[3]}`; },
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      });
    });
  }, [c]);

  return (
    <section className="sec sec--light hi" ref={scope}>
      <div className="wrap">
        <div className="hi-head">
          <Scramble className="eyebrow" text={c.introTag} />
          <span className="eyebrow">IM HYEONSEOK — {h.eyebrow}</span>
        </div>
        <div className="hi-grid">
          <WordReveal as="h2" tone="light" className="statement" text={c.intro} />
          <figure className="hi-photo hud">
            <SafeImage src={profileImage} alt="Im Hyeonseok" />
            <figcaption className="eyebrow">FIG. 01 — SEOUL, KR</figcaption>
          </figure>
        </div>
        <div className="hi-stats">
          {stats.map(s => (
            <div className="hi-stat" key={s.l} data-reveal>
              <span className="hi-stat-n" data-value={s.n}>{s.n}</span>
              <span className="eyebrow">{s.l}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── WORK ───────────────────────── */
function Work({ c, lang }) {
  const navigate = useNavigate();

  const scope = useGsap((root) => {
    bindReveals(root);
    if (prefersReducedMotion()) return;
    const cards = root.querySelectorAll('.stack-card');
    cards.forEach((card, i) => {
      const next = cards[i + 1];
      if (!next) return;
      /* filter 대신 검은 막의 opacity 로 어둡게 — 둘 다 컴포지터에서 처리돼 매 프레임 리페인트가 없다 */
      gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 15%', scrub: true },
      })
        .to(card.querySelector('.stack-inner'), { scale: 0.9 }, 0)
        .to(card.querySelector('.stack-shade'), { opacity: 0.65 }, 0);
    });
    cards.forEach((card) => {
      gsap.from(card.querySelectorAll('.stack-title .sc-i'), {
        yPercent: 110, ease: 'expo.out', duration: 1.1, stagger: 0.03,
        scrollTrigger: { trigger: card, start: 'top 70%' },
      });
    });
  }, [lang]);

  return (
    <section className="sec sec--dark hw-sec" ref={scope}>
      <div className="wrap">
        <div className="hw-head">
          <div>
            <Scramble className="eyebrow" text={c.workTag} />
            <h2 className="h1 hw-title" data-reveal>Selected<br />Work</h2>
          </div>
          <div className="hw-head-r" data-reveal>
            <p className="lead">{c.workLead}</p>
            <Link to="/projects" className="btn btn-ghost">
              {c.allProjects} ({projects.length}) <span className="btn-arrow">→</span>
            </Link>
          </div>
        </div>

        <div className="stack">
          {projects.map((p, i) => {
            const ex = getExtras(p);
            return (
              <article
                key={p.id}
                className="stack-card"
                style={{ '--i': i }}
                onClick={() => navigate(`/projects?open=${p.id}`)}
                data-cursor
              >
                <div className="stack-inner">
                  <div className="stack-shade" aria-hidden="true" />
                  <div className="stack-l">
                    <div className="stack-meta">
                      <span className="stack-num">{p.id}</span>
                      <span className="eyebrow">{p.category} · {p.year}</span>
                      <span className="status">{pick(p, lang, 'status')}</span>
                    </div>
                    <h3 className="display stack-title"><SplitChars text={p.title} /></h3>
                    <p className="stack-slogan">{pick(ex.slogan, lang)}</p>
                    <p className="body-s stack-desc">{pick(p, lang, 'subtitle')}</p>
                    <div className="stack-metrics">
                      {ex.metrics.map(m => (
                        <div key={m.v}>
                          <b>{m.v}</b>
                          <span className="eyebrow">{pick(m, lang)}</span>
                        </div>
                      ))}
                    </div>
                    <div className="tags stack-tags">{p.tags.slice(0, 5).map(tg => <TechTag key={tg} name={tg} />)}</div>
                    <div className="stack-foot">
                      <div className="stack-links">
                        <GithubLink href={p.github} lang={lang} />
                        <RegistryLinks registries={p.registries} lang={lang} size="sm" />
                      </div>
                      <Link to={`/projects?open=${p.id}`} className="stack-open" onClick={(e) => e.stopPropagation()}>{c.open} <span className="btn-arrow">→</span></Link>
                    </div>
                  </div>
                  <div className={'stack-r' + (p.screenshots?.length ? ' has-shot' : ' hud')}>
                    <span className="eyebrow stack-fig">
                      FIG. {p.id} — {p.screenshots?.length ? (lang === 'ko' ? '실제 화면' : 'SCREENSHOT') : (lang === 'ko' ? '워크플로우' : 'WORKFLOW')}
                    </span>
                    <ProjectMedia project={p} lang={lang} />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── CAPABILITIES ───────────────────────── */
function Capabilities({ c }) {
  const scope = useGsap((root) => {
    bindReveals(root);
    if (prefersReducedMotion()) return;
    const track = root.querySelector('.mq-track');
    const loop = gsap.to(track, { xPercent: -50, duration: 28, ease: 'none', repeat: -1 });
    ScrollTrigger.create({
      trigger: root,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: (self) => {
        const v = gsap.utils.clamp(-6, 6, self.getVelocity() / 300);
        gsap.to(loop, { timeScale: (self.direction < 0 ? -1 : 1) * (1 + Math.abs(v)), duration: 0.3, overwrite: true });
      },
    });
  }, [c]);

  return (
    <section className="sec sec--white hc" ref={scope}>
      <div className="wrap">
        <Scramble className="eyebrow" text={c.capTag} />
        <WordReveal as="h2" tone="light" className="h1 hc-head" text={c.capHead} />
        <div className="hc-grid">
          {c.caps.map((cap, i) => (
            <div className="hc-item" key={cap.k} data-reveal>
              <div className="hc-top">
                <span className="eyebrow">{String(i + 1).padStart(2, '0')} / {cap.k}</span>
                <span className={`hc-icon hc-icon--${i}`}><i /><i /><i /></span>
              </div>
              <h3 className="h3">{cap.t}</h3>
              <p className="hc-d">{cap.d}</p>
              <div className="tags">{cap.tags.map(tg => <span key={tg} className="tag">{tg}</span>)}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="mq" aria-hidden="true">
        <div className="mq-track">
          {[...MARQUEE, ...MARQUEE].map((w, i) => (
            <span key={i} className={'mq-w' + (i % 2 ? ' is-outline' : '')}>{w}<i>✕</i></span>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── STATEMENT ───────────────────────── */
function Statement({ c }) {
  const theme = useTheme();
  const scope = useGsap((root) => {
    const fg = getComputedStyle(root).color;
    const q = gsap.utils.selector(root);
    const [a, b] = q('.hs-line');
    gsap.set(q('.hw'), { opacity: 0.1 });
    gsap.set(b, { autoAlpha: 0 });
    gsap.set(q('.hs-cta'), { autoAlpha: 0, y: 20 });
    gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: root,
        start: 'top top',
        end: () => `+=${window.innerHeight * 2.2}`,
        pin: q('.hs-stage')[0],
        scrub: 0.8,
      },
    })
      .to(a.querySelectorAll('.hw'), { opacity: 1, color: '#ff4d17', stagger: 0.1, duration: 0.3 })
      .to(a.querySelectorAll('.hw'), { color: fg, stagger: 0.1, duration: 0.3 }, 0.3)
      .to(a, { autoAlpha: 0, y: -40, duration: 0.4 }, '+=0.6')
      .fromTo(b, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.3 })
      .to(b.querySelectorAll('.hw'), { opacity: 1, color: '#ff4d17', stagger: 0.1, duration: 0.3 })
      .to(b.querySelectorAll('.hw'), { color: fg, stagger: 0.1, duration: 0.3 }, '<0.3')
      .to(q('.hs-cta'), { autoAlpha: 1, y: 0, duration: 0.4 })
      .to({}, { duration: 0.6 });
  }, [c, theme]);

  return (
    <section className="hs" ref={scope}>
      <div className="hs-stage">
        <div className="hs-grid" />
        <div className="wrap hs-inner">
          <Scramble className="eyebrow" text="[ 04 ] MANIFESTO" />
          <div className="hs-lines">
            <h2 className="h1 hs-line"><Words text={c.stateA} /></h2>
            <h2 className="h1 hs-line"><Words text={c.stateB} /></h2>
          </div>
          <div className="hs-cta">
            <Link to="/contact" className="btn btn-light btn-lg">
              {c.stateBtnA} <span className="btn-arrow">→</span>
            </Link>
            <Link to="/about" className="btn btn-ghost btn-lg">{c.stateBtnB}</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── INDEX ───────────────────────── */
function Index({ c }) {
  const scope = useGsap((root) => bindReveals(root), [c]);
  return (
    <section className="sec sec--dark hx" ref={scope}>
      <div className="wrap">
        <div className="hx-head">
          <Scramble className="eyebrow" text={c.indexTag} />
          <h2 className="h2" data-reveal>{c.indexHead}</h2>
        </div>
        <div className="hx-grid">
          {c.index.map((it, i) => (
            <Link key={it.p} to={it.p} className="hx-card" data-reveal>
              <span className="eyebrow">{String(i + 1).padStart(2, '0')} — {it.k}</span>
              <span className="hx-t">{it.t}</span>
              <span className="hx-d">{it.d}</span>
              <span className="hx-more">{c.readMore} <span className="btn-arrow">→</span></span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const { t, lang } = useLang();
  const c = COPY[lang];
  return (
    <div className="home page">
      <Hero c={c} t={t} />
      <Intro c={c} t={t} />
      <Work c={c} lang={lang} />
      <Capabilities c={c} />
      <Statement c={c} />
      <Index c={c} />
    </div>
  );
}
