import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useLang } from '../../context/LanguageContext';
import { gsap, useGsap, whenReady, prefersReducedMotion, scrollToEl } from '../../lib/motion';
import { SplitChars } from '../../components/Text';
import projects from '../projects/projects.json';
import { DOC_TYPES, useDocsIndex, useDocBody, pickDoc, docHref } from './docsData';
import './docs.css';

const slugify = (s) => String(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
const textOf = (children) => React.Children.toArray(children)
  .map(c => (typeof c === 'string' ? c : textOf(c?.props?.children))).join('');

export default function DocArticle() {
  const { slug } = useParams();
  const { lang } = useLang();
  const { docs, error } = useDocsIndex();
  const doc = docs?.find(d => d.slug === slug);
  const { body, error: bodyError, fallback } = useDocBody(doc, lang);
  const proj = doc && projects.find(p => p.id === doc.project);

  const toc = useMemo(() => (body || '').split('\n')
    .filter(l => /^##\s+/.test(l))
    .map(l => { const t = l.replace(/^##\s+/, '').trim(); return { t, id: slugify(t) }; }), [body]);

  const scope = useGsap((root) => {
    if (prefersReducedMotion()) return undefined;
    const chars = root.querySelectorAll('.da-title .sc-i');
    if (!chars.length) return undefined;
    const tl = gsap.timeline({ paused: true })
      .from(chars, { yPercent: 115, duration: 1.1, ease: 'expo.out', stagger: 0.012 })
      .from(root.querySelectorAll('[data-da-fade]'), { autoAlpha: 0, y: 20, duration: 0.8, ease: 'power3.out', stagger: 0.06 }, 0.25);
    return whenReady(() => tl.play());
  }, [slug, lang, !!doc]);

  if (docs && !doc) {
    return (
      <div className="docs page da-missing">
        <div className="wrap">
          <p className="eyebrow is-accent">404</p>
          <h1 className="h1">{lang === 'ko' ? '문서를 찾을 수 없습니다' : 'Document not found'}</h1>
          <Link to="/docs" className="btn btn-ghost">← {lang === 'ko' ? '목록으로' : 'All docs'}</Link>
        </div>
      </div>
    );
  }

  const H2 = ({ children }) => <h2 id={slugify(textOf(children))}>{children}</h2>;
  const A = ({ href, children }) => (
    <a href={href} target={/^https?:/.test(href) ? '_blank' : undefined} rel="noopener noreferrer">{children}</a>
  );

  return (
    <div className="docs page da" ref={scope}>
      <header className="da-hero">
        <div className="wrap">
          <Link to="/docs" className="da-back eyebrow" data-da-fade>
            ← {lang === 'ko' ? '문서 목록' : 'All docs'}
          </Link>
          {doc && (
            <>
              <div className="da-meta" data-da-fade>
                <span className="eyebrow is-accent">{DOC_TYPES[doc.type]?.[lang] || doc.type}</span>
                <span className="eyebrow">{doc.date}</span>
                {doc.status === 'draft' && <span className="dc-draft">{lang === 'ko' ? '초안' : 'Draft'}</span>}
              </div>
              <h1 className="h1 da-title"><SplitChars text={pickDoc(doc, lang, 'title')} /></h1>
              <p className="lead da-summary" data-da-fade>{pickDoc(doc, lang, 'summary')}</p>
              <div className="da-links" data-da-fade>
                {proj && (
                  <Link to={`/projects?open=${proj.id}`} className="btn btn-ghost btn-sm">
                    {proj.title} <span className="btn-arrow">→</span>
                  </Link>
                )}
                {(doc.attachments || []).map(a => (
                  <a key={a.href} className="btn btn-light btn-sm" href={docHref(a.href)} target="_blank" rel="noopener noreferrer">
                    {a.label} <span className="btn-arrow">↗</span>
                  </a>
                ))}
              </div>
            </>
          )}
        </div>
      </header>

      <section className="sec sec--dark da-sec">
        <div className="wrap da-grid">
          <aside className="da-toc">
            {toc.length > 0 && (
              <>
                <span className="eyebrow">{lang === 'ko' ? '목차' : 'Contents'}</span>
                {toc.map((h, i) => (
                  <button key={h.id} onClick={() => scrollToEl(`#${CSS.escape(h.id)}`, -100)}>
                    <span className="accent">{String(i + 1).padStart(2, '0')}</span> {h.t}
                  </button>
                ))}
              </>
            )}
          </aside>
          <article className="md">
            {fallback && body && (
              <p className="da-lang-note">
                {lang === 'ko'
                  ? '이 문서는 아직 한국어 본문이 없어 영어 원문을 보여 드립니다.'
                  : 'This document is not available in English yet, so the Korean original is shown.'}
              </p>
            )}
            {(error || bodyError) && <p className="dc-empty">{lang === 'ko' ? '본문을 불러오지 못했습니다.' : 'Could not load this document.'}</p>}
            {!body && !(error || bodyError) && <p className="eyebrow">Loading…</p>}
            {body && (
              <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ h2: H2, a: A }}>
                {body}
              </ReactMarkdown>
            )}
          </article>
        </div>
      </section>
    </div>
  );
}
