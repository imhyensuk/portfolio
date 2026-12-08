import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useLang } from '../../context/LanguageContext';
import TechTag from '../../components/TechTag';
import { gsap, useGsap, lockScroll, unlockScroll, prefersReducedMotion } from '../../lib/motion';
import { Scramble, SplitChars, bindReveals } from '../../components/Text';
import PageHero from '../../components/PageHero';
import ProjectVisual from '../../components/ProjectVisual';
import ProjectMedia, { projectShots } from '../../components/ProjectMedia';
import GithubLink from '../../components/GithubLink';
import SafeImage from '../../components/SafeImage';
import RegistryLinks from '../../components/RegistryLinks';
import { getExtras, pick } from '../../data/projectExtras';
import projectsData from './projects.json';
import './projects.css';

function Gallery({ project, lang }) {
  const shots = projectShots(project);
  const [idx, setIdx] = useState(0);
  const [zoom, setZoom] = useState(false);
  const ex = getExtras(project);

  useEffect(() => { setIdx(0); }, [project.id]);

  if (!shots.length) {
    return (
      <div className="pj-gallery pj-gallery--vis hud">
        <span className="eyebrow pj-gallery-k">FIG. {project.id} — {lang === 'ko' ? '워크플로우' : 'WORKFLOW'}</span>
        <ProjectVisual kind={ex.key} />
      </div>
    );
  }
  const cur = shots[Math.min(idx, shots.length - 1)];
  const caption = pick(cur, lang, 'caption');
  return (
    <div className="pj-gallery">
      <button className={'pj-gallery-img' + (zoom ? ' is-zoom' : '')} onClick={() => setZoom(z => !z)}
        aria-label={zoom ? (lang === 'ko' ? '축소' : 'Shrink') : (lang === 'ko' ? '확대' : 'Enlarge')}>
        <SafeImage src={cur.url} alt={caption} />
      </button>
      <div className="pj-gallery-bar">
        <span className="pj-gallery-cap">{caption}</span>
        {shots.length > 1 && (
          <div className="pj-gallery-nav">
            <button onClick={() => setIdx(i => Math.max(0, i - 1))} disabled={idx === 0} aria-label="Previous">←</button>
            <span className="eyebrow">{idx + 1} / {shots.length}</span>
            <button onClick={() => setIdx(i => Math.min(shots.length - 1, i + 1))} disabled={idx === shots.length - 1} aria-label="Next">→</button>
          </div>
        )}
      </div>
      {shots.length > 1 && (
        <div className="pj-thumbs">
          {shots.map((sh, i) => (
            <button key={sh.src} className={'pj-thumb' + (i === idx ? ' is-on' : '')} onClick={() => setIdx(i)}
              aria-label={`${i + 1}`}>
              <SafeImage src={sh.url} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ProjectModal({ project, onClose, lang }) {
  const ref = useRef(null);
  const ex = getExtras(project);

  useLayoutEffect(() => {
    lockScroll();
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    const ctx = gsap.context(() => {
      if (prefersReducedMotion()) return;
      gsap.from('.modal-bg', { autoAlpha: 0, duration: 0.5 });
      gsap.from('.modal-panel', { xPercent: 100, duration: 0.9, ease: 'expo.out' });
      gsap.from('.modal-title .sc-i', { yPercent: 110, duration: 1, ease: 'expo.out', stagger: 0.03, delay: 0.3 });
    }, ref);
    return () => {
      ctx.revert();
      unlockScroll();
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <div className="modal" ref={ref} role="dialog" aria-modal="true" aria-label={project.title}>
      <div className="modal-bg" onClick={onClose} />
      <div className="modal-panel" data-lenis-prevent>
        <div className="modal-head">
          <span className="eyebrow">[ {project.id} ] {project.category} · {project.year}</span>
          <button className="modal-close" onClick={onClose}>{lang === 'ko' ? '닫기 ✕' : 'Close ✕'}</button>
        </div>
        <div className="modal-body">
          <Gallery project={project} lang={lang} />

          <div className="pj-m-status">
            <span className="status">{pick(project, lang, 'status')}</span>
          </div>
          <h2 className="modal-title"><SplitChars text={pick(project, lang, 'title')} /></h2>
          <p className="modal-sub">{pick(project, lang, 'subtitle')}</p>

          <div className="pj-m-metrics">
            {ex.metrics.map(m => (
              <div key={m.v}><b>{m.v}</b><span className="eyebrow">{pick(m, lang)}</span></div>
            ))}
          </div>

          <span className="modal-k">{lang === 'ko' ? '01 — 개요' : '01 — Overview'}</span>
          <p className="modal-text">{pick(project, lang, 'description')}</p>

          <span className="modal-k">{lang === 'ko' ? '02 — 상세' : '02 — Deep dive'}</span>
          <p className="modal-text">{pick(project, lang, 'detail')}</p>

          <span className="modal-k">{lang === 'ko' ? '03 — 스택' : '03 — Stack'}</span>
          <div className="tags">{project.tags.map(tg => <TechTag key={tg} name={tg} />)}</div>

          <span className="modal-k">{lang === 'ko' ? '04 — 저장소' : '04 — Repository'}</span>
          <GithubLink href={project.github} lang={lang} />
          {project.registries?.length > 0 && (
            <>
              <span className="modal-k">{lang === 'ko' ? '05 — 패키지' : '05 — Packages'}</span>
              <RegistryLinks registries={project.registries} lang={lang} size="lg" />
            </>
          )}
          {!project.github && (
            <p className="body-s pj-m-note">
              {lang === 'ko'
                ? '이 프로젝트의 소스는 아직 공개하지 않았습니다. 코드가 궁금하시면 연락 주세요.'
                : 'The source for this project is not public yet. Get in touch if you would like to see the code.'}
            </p>
          )}

          <div className="modal-actions">
            <GithubLink href={project.github} lang={lang} variant="btn" />
            {project.demo && (
              <a href={project.demo} className="btn btn-ghost" target="_blank" rel="noopener noreferrer">
                {lang === 'ko' ? '데모' : 'Live demo'} <span className="btn-arrow">↗</span>
              </a>
            )}
            {project.paper && (
              <a href={project.paper} className="btn btn-ghost" target="_blank" rel="noopener noreferrer">
                {lang === 'ko' ? '논문' : 'Paper'} <span className="btn-arrow">↗</span>
              </a>
            )}
            {!project.github && (
              <a href="mailto:him21176@gmail.com" className="btn btn-ghost">
                {lang === 'ko' ? '코드 요청' : 'Request access'} <span className="btn-arrow">→</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Projects() {
  const { t, lang } = useLang();
  const pr = t.projects;
  const [params, setParams] = useSearchParams();
  const openId = params.get('open');
  const selected = projectsData.find(p => p.id === openId) || null;
  const preview = useRef(null);
  const [hoverKey, setHoverKey] = useState(null);

  const open = (id) => setParams({ open: id }, { replace: false });
  const close = useCallback(() => setParams({}, { replace: false }), [setParams]);

  const scope = useGsap((root) => {
    bindReveals(root);
    if (prefersReducedMotion()) return;
    root.querySelectorAll('.pj-row').forEach((row) => {
      gsap.from(row.querySelectorAll('.pj-row-title .sc-i'), {
        yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.03,
        scrollTrigger: { trigger: row, start: 'top 85%' },
      });
      gsap.fromTo(row, { '--line': 0 }, {
        '--line': 1, duration: 1.2, ease: 'expo.out',
        scrollTrigger: { trigger: row, start: 'top 90%' },
      });
    });
  }, [lang]);

  /* 커서를 따라다니는 프리뷰 */
  useEffect(() => {
    const el = preview.current;
    if (!el || window.matchMedia('(pointer: coarse)').matches) return undefined;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' });
    const onMove = (e) => { xTo(e.clientX); yTo(e.clientY); };
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  return (
    <div className="projects page" ref={scope}>
      <PageHero
        index="04"
        label={pr.label}
        lines={[pr.title1, pr.title2]}
        lead={lang === 'ko'
          ? '실시간 오디오, 로컬 LLM 리서치, 멀티 에이전트 AI, 온디바이스 AI 바, 메모리 런타임. 스택의 서로 다른 층에서 만든 여섯 가지 작업입니다.'
          : 'Real-time audio, local-LLM research, multi-agent AI, an on-device assistant and a memory runtime — six builds from different layers of the stack.'}
        meta={[
          { k: lang === 'ko' ? '프로젝트' : 'Projects', v: String(projectsData.length).padStart(2, '0') },
          { k: lang === 'ko' ? '공개 저장소' : 'Open source', v: String(projectsData.filter(p => p.github).length).padStart(2, '0') },
          { k: lang === 'ko' ? '연도' : 'Year', v: '2026' },
        ]}
      />

      <section className="sec sec--dark pj-list-sec">
        <div className="wrap">
          <div className="pj-list-head">
            <Scramble className="eyebrow" text={lang === 'ko' ? '[ 인덱스 ] 번호 / 프로젝트 / 스택 / 상태' : '[ INDEX ] NO. / PROJECT / STACK / STATUS'} />
            <span className="eyebrow">{lang === 'ko' ? '클릭해서 열기' : 'Click to open'}</span>
          </div>

          <div className="pj-list" onMouseLeave={() => setHoverKey(null)}>
            {projectsData.map((p) => {
              const ex = getExtras(p);
              return (
                <div
                  key={p.id}
                  className="pj-row"
                  role="button"
                  tabIndex={0}
                  onClick={() => open(p.id)}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(p.id); } }}
                  onMouseEnter={() => setHoverKey(p.id)}
                  data-cursor
                >
                  <span className="pj-row-num">{p.id}</span>
                  <span className="pj-row-main">
                    <span className="h1 pj-row-title"><SplitChars text={p.title} /></span>
                    <span className="pj-row-slogan">{pick(ex.slogan, lang)}</span>
                  </span>
                  <span className="pj-row-desc">
                    <span className="body-s">{pick(p, lang, 'description')}</span>
                    <span className="tags">{p.tags.slice(0, 4).map(tg => <TechTag key={tg} name={tg} />)}</span>
                  </span>
                  <span className="pj-row-side">
                    <span className="status">{pick(p, lang, 'status')}</span>
                    <span className="pj-row-arrow">→</span>
                  </span>
                  <span className="pj-row-gh">
                    <GithubLink href={p.github} lang={lang} />
                    <RegistryLinks registries={p.registries} lang={lang} size="sm" />
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <div className={'pj-preview' + (hoverKey ? ' is-on' : '')} ref={preview} aria-hidden="true">
        <div className="pj-preview-in">
          {projectsData.map(p => (
            <div key={p.id} className={'pj-preview-v' + (hoverKey === p.id ? ' is-on' : '') + (p.screenshots?.length ? ' has-shot' : '')}>
              <ProjectMedia project={p} lang={lang} />
            </div>
          ))}
        </div>
      </div>

      {selected && <ProjectModal project={selected} onClose={close} lang={lang} />}
    </div>
  );
}
