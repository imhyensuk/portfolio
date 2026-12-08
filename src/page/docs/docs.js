import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLang } from '../../context/LanguageContext';
import { gsap, useGsap, prefersReducedMotion } from '../../lib/motion';
import { Scramble, bindReveals } from '../../components/Text';
import PageHero from '../../components/PageHero';
import projects from '../projects/projects.json';
import { DOC_TYPES, useDocsIndex, pickDoc } from './docsData';
import './docs.css';

export default function Docs() {
  const { lang } = useLang();
  const { docs, error } = useDocsIndex();
  const [type, setType] = useState('all');
  const [query, setQuery] = useState('');

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (docs || []).filter(d => (type === 'all' || d.type === type) && (!q || [
      d.title, d.titleKo, d.summary, d.summaryKo, ...(d.tags || []),
    ].join(' ').toLowerCase().includes(q)));
  }, [docs, type, query]);

  const counts = useMemo(() => {
    const c = { all: (docs || []).length };
    (docs || []).forEach(d => { c[d.type] = (c[d.type] || 0) + 1; });
    return c;
  }, [docs]);

  const scope = useGsap((root) => {
    bindReveals(root);
    if (prefersReducedMotion()) return;
    root.querySelectorAll('.dc-row').forEach((row) => {
      gsap.fromTo(row, { '--line': 0 }, {
        '--line': 1, duration: 1.2, ease: 'expo.out',
        scrollTrigger: { trigger: row, start: 'top 92%' },
      });
    });
  }, [lang, list.length, type]);

  const types = ['all', ...Object.keys(DOC_TYPES).filter(k => counts[k])];

  return (
    <div className="docs page" ref={scope}>
      <PageHero
        index="05"
        label={lang === 'ko' ? '문서' : 'Docs'}
        lines={lang === 'ko' ? ['연구', '아카이브'] : ['Research', 'Archive']}
        lead={lang === 'ko'
          ? '프로젝트를 만들며 남긴 연구 노트, 벤치마크, 논문을 모으는 공간입니다.'
          : 'Research notes, benchmarks and papers written along the way.'}
        meta={[
          { k: lang === 'ko' ? '문서' : 'Entries', v: String(counts.all || 0).padStart(2, '0') },
        ]}
      />

      <section className="sec sec--dark dc-sec">
        <div className="wrap">
          <div className="dc-tools">
            <div className="dc-filters" role="tablist" aria-label={lang === 'ko' ? '문서 유형' : 'Document type'}>
              {types.map(k => (
                <button
                  key={k}
                  role="tab"
                  aria-selected={type === k}
                  className={'dc-filter' + (type === k ? ' is-on' : '')}
                  onClick={() => setType(k)}
                >
                  {k === 'all' ? (lang === 'ko' ? '전체' : 'All') : DOC_TYPES[k][lang]}
                  <span>{String(counts[k] || 0).padStart(2, '0')}</span>
                </button>
              ))}
            </div>
            <label className="dc-search">
              <span className="eyebrow">{lang === 'ko' ? '검색' : 'Search'}</span>
              <input
                type="search"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder={lang === 'ko' ? '제목, 요약, 태그' : 'Title, summary, tag'}
              />
            </label>
          </div>

          <div className="dc-head">
            <Scramble className="eyebrow" text={lang === 'ko' ? '[ 목록 ] 날짜 / 유형 / 제목 / 프로젝트' : '[ INDEX ] DATE / TYPE / TITLE / PROJECT'} />
          </div>

          {error && (
            <p className="dc-empty">{lang === 'ko' ? '문서 목록을 불러오지 못했습니다.' : 'Could not load the document index.'}</p>
          )}
          {!error && docs && list.length === 0 && (
            <p className="dc-empty">{lang === 'ko' ? '조건에 맞는 문서가 없습니다.' : 'No documents match.'}</p>
          )}

          <div className="dc-list">
            {list.map((d) => {
              const proj = projects.find(p => p.id === d.project);
              return (
                <Link
                  key={d.slug}
                  to={`/docs/${d.slug}`}
                  className="dc-row"
                  data-cursor
                >
                  <span className="dc-date">{d.date}</span>
                  <span className="dc-type">
                    <span className="eyebrow is-accent">{DOC_TYPES[d.type]?.[lang] || d.type}</span>
                    {d.status === 'draft' && <span className="dc-draft">{lang === 'ko' ? '초안' : 'Draft'}</span>}
                  </span>
                  <span className="dc-main">
                    <span className="dc-title">{pickDoc(d, lang, 'title')}</span>
                    <span className="body-s dc-summary">{pickDoc(d, lang, 'summary')}</span>
                    <span className="tags">{(d.tags || []).map(t => <span key={t} className="tag">{t}</span>)}</span>
                  </span>
                  <span className="dc-side">
                    {proj && <span className="eyebrow">{proj.id} — {proj.title}</span>}
                    <span className="dc-arrow">→</span>
                  </span>
                </Link>
              );
            })}
          </div>

          <p className="dc-foot body-s" data-reveal>
            {lang === 'ko'
              ? '새 문서는 public/content/index.json 에 항목을 추가하고 마크다운 파일을 두면 목록에 나타납니다.'
              : 'Add an entry to public/content/index.json and a markdown file to publish a new document.'}
          </p>
        </div>
      </section>
    </div>
  );
}
