import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { useLang } from '../../context/LanguageContext';
import { gsap, useGsap, lockScroll, unlockScroll, prefersReducedMotion } from '../../lib/motion';
import { Scramble, SplitChars, bindReveals } from '../../components/Text';
import PageHero from '../../components/PageHero';
import ProjectMedia from '../../components/ProjectMedia';
import SafeImage from '../../components/SafeImage';
import projects from '../projects/projects.json';
import downloadData from './download.json';
import './download.css';

function previewSrc(filename) {
  if (!filename) return null;
  try {
    return require(`../../image/downloads/${filename}`);
  } catch {
    return null;
  }
}

const SPEC_KEYS = {
  en: { os: 'OS', cpu: 'CPU', ram: 'RAM', storage: 'Storage', runtime: 'Runtime', audio: 'Audio', network: 'Network', dependencies: 'Depends', notes: 'Notes' },
  ko: { os: 'OS', cpu: 'CPU', ram: '램', storage: '저장공간', runtime: '런타임', audio: '오디오', network: '네트워크', dependencies: '의존성', notes: '참고' },
};

const L = (item, lang, key) => (lang === 'ko' && item[`${key}Ko`] ? item[`${key}Ko`] : item[key]);
const isExternal = (href) => /^https?:/.test(href);

function Install({ cmd, lang }) {
  const [copied, setCopied] = useState(false);
  const copy = (e) => {
    e.stopPropagation();
    navigator.clipboard?.writeText(cmd).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };
  return (
    <button className="dl-install" onClick={copy} title={cmd}>
      <span className="dl-install-p">$</span>
      <code>{cmd}</code>
      <span className="eyebrow">{copied ? (lang === 'ko' ? '복사됨' : 'Copied') : (lang === 'ko' ? '복사' : 'Copy')}</span>
    </button>
  );
}

function LinkButtons({ links, lang, size = '' }) {
  return links.map((l) => (
    <a
      key={l.href}
      href={l.href}
      className={`btn ${l.primary ? 'btn-light' : 'btn-ghost'} ${size}`}
      target={isExternal(l.href) ? '_blank' : undefined}
      rel={isExternal(l.href) ? 'noopener noreferrer' : undefined}
      onClick={(e) => e.stopPropagation()}
    >
      {lang === 'ko' ? l.labelKo : l.label} <span className="btn-arrow">{isExternal(l.href) ? '↗' : '→'}</span>
    </a>
  ));
}

function DownloadModal({ item, onClose, lang }) {
  const ref = useRef(null);
  const img = previewSrc(item.preview);
  const specs = L(item, lang, 'minSpecs');
  const keys = SPEC_KEYS[lang];

  useLayoutEffect(() => {
    lockScroll();
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    const ctx = gsap.context(() => {
      if (prefersReducedMotion()) return;
      gsap.from('.modal-bg', { autoAlpha: 0, duration: 0.5 });
      gsap.from('.modal-panel', { xPercent: 100, duration: 0.9, ease: 'expo.out' });
      gsap.from('.dl-spec', { autoAlpha: 0, x: 20, duration: 0.6, stagger: 0.05, delay: 0.4, ease: 'power3.out' });
    }, ref);
    return () => {
      ctx.revert();
      unlockScroll();
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <div className="modal" ref={ref} role="dialog" aria-modal="true" aria-label={item.name}>
      <div className="modal-bg" onClick={onClose} />
      <div className="modal-panel" data-lenis-prevent>
        <div className="modal-head">
          <span className="eyebrow">{L(item, lang, 'type')} · {item.version} · {item.size}</span>
          <button className="modal-close" onClick={onClose}>{lang === 'ko' ? '닫기 ✕' : 'Close ✕'}</button>
        </div>
        <div className="modal-body">
          <div className="dl-m-preview hud">
            {img ? <SafeImage src={img} alt="" /> : (
              <ProjectMedia project={projects.find(p => p.id === item.projectId) || {}} lang={lang} />
            )}
          </div>
          <span className="status dl-m-status">{L(item, lang, 'status')}</span>
          <h2 className="modal-title">{L(item, lang, 'name')}</h2>
          <p className="modal-text">{L(item, lang, 'description')}</p>
          {item.install && <Install cmd={item.install} lang={lang} />}

          <span className="modal-k">{lang === 'ko' ? '01 — 상세' : '01 — Details'}</span>
          <p className="modal-text">{L(item, lang, 'detail')}</p>

          <span className="modal-k">{lang === 'ko' ? '02 — 플랫폼' : '02 — Platforms'}</span>
          <div className="tags">{item.platform.map(p => <span key={p} className="tag">{p}</span>)}</div>

          {specs && (
            <>
              <span className="modal-k">{lang === 'ko' ? '03 — 최소 사양' : '03 — Minimum requirements'}</span>
              <div className="dl-specs">
                {Object.entries(specs).map(([k, v]) => (
                  <div key={k} className="dl-spec">
                    <span className="eyebrow">{keys[k] || k}</span>
                    <span>{v}</span>
                  </div>
                ))}
              </div>
            </>
          )}

          <div className="modal-actions">
            <LinkButtons links={item.links} lang={lang} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Download() {
  const { t, lang } = useLang();
  const dl = t.download;
  const [selected, setSelected] = useState(null);
  const close = useCallback(() => setSelected(null), []);

  const scope = useGsap((root) => {
    bindReveals(root);
    if (prefersReducedMotion()) return;
    root.querySelectorAll('.dl-row').forEach((row) => {
      gsap.from(row.querySelectorAll('.sc-i'), {
        yPercent: 110, duration: 1, ease: 'expo.out', stagger: 0.02,
        scrollTrigger: { trigger: row, start: 'top 88%' },
      });
    });
  }, [lang]);

  return (
    <div className="download page" ref={scope}>
      <PageHero
        index="06"
        label={dl.label}
        lines={[dl.title1, dl.title2]}
        lead={dl.intro}
        meta={[
          { k: lang === 'ko' ? '릴리스' : 'Releases', v: String(downloadData.length).padStart(2, '0') },
          { k: lang === 'ko' ? '공개 배포' : 'Public', v: String(downloadData.filter(d => d.links.some(l => /^https?:/.test(l.href))).length).padStart(2, '0') },
        ]}
      />

      <section className="sec sec--dark dl-sec">
        <div className="wrap">
          <div className="dl-head">
            <Scramble className="eyebrow" text={lang === 'ko' ? '[ 릴리스 ] 이름 / 유형 / 버전 / 크기 / 받는 곳' : '[ RELEASES ] NAME / TYPE / VERSION / SIZE / SOURCE'} />
          </div>
          <div className="dl-list">
            {downloadData.map((item, i) => (
              <div key={item.id} className="dl-row" onClick={() => setSelected(item)} data-cursor>
                <span className="dl-glyph">{item.icon}</span>
                <div className="dl-main">
                  <span className="dl-main-meta">
                    <span className="eyebrow">{item.projectId} — {L(item, lang, 'type')}</span>
                    <span className="status">{L(item, lang, 'status')}</span>
                  </span>
                  <h3 className="h2 dl-name"><SplitChars text={L(item, lang, 'name')} /></h3>
                  <p className="body-s">{L(item, lang, 'description')}</p>
                  {item.install && <Install cmd={item.install} lang={lang} />}
                </div>
                <div className="dl-meta">
                  <span><span className="eyebrow">Ver.</span>{item.version}</span>
                  <span><span className="eyebrow">Size</span>{item.size}</span>
                  <div className="tags">{item.platform.map(p => <span key={p} className="tag">{p}</span>)}</div>
                </div>
                <div className="dl-actions">
                  <LinkButtons links={item.links.filter(l => l.primary)} lang={lang} size="btn-sm" />
                  <span className="dl-more">{lang === 'ko' ? '상세 →' : 'Details →'}</span>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {selected && <DownloadModal item={selected} onClose={close} lang={lang} />}
    </div>
  );
}
