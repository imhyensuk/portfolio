/**
 * docsData — public/content 의 인덱스와 본문을 실행 중에 불러온다.
 * 새 글은 public/content/index.json 에 항목을 추가하고 .md 파일을 두면 된다.
 * (폴더 이름이 /docs 라우트와 겹치면 정적 호스팅에서 새로고침 시 폴더가 열리므로 content 를 쓴다)
 */
import { useEffect, useState } from 'react';

const BASE = `${process.env.PUBLIC_URL || ''}/content`;
let indexCache = null;
const bodyCache = new Map();

export const DOC_TYPES = {
  paper:     { en: 'Paper',         ko: '논문' },
  research:  { en: 'Research note', ko: '연구 노트' },
  benchmark: { en: 'Benchmark',     ko: '벤치마크' },
  report:    { en: 'Report',        ko: '보고서' },
  note:      { en: 'Note',          ko: '메모' },
};

export function docHref(href) {
  if (!href) return href;
  return /^https?:|^mailto:/.test(href) ? href : `${process.env.PUBLIC_URL || ''}${href}`;
}

async function loadIndex() {
  if (indexCache) return indexCache;
  const res = await fetch(`${BASE}/index.json`, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`index.json ${res.status}`);
  const list = await res.json();
  indexCache = list
    .filter(d => d.status !== 'hidden')
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));
  return indexCache;
}

export function useDocsIndex() {
  const [state, setState] = useState({ docs: indexCache, error: null });
  useEffect(() => {
    if (indexCache) return undefined;
    let alive = true;
    loadIndex()
      .then(docs => alive && setState({ docs, error: null }))
      .catch(error => alive && setState({ docs: [], error }));
    return () => { alive = false; };
  }, []);
  return state;
}

/* 사이트 언어에 맞는 본문 파일을 고른다. 영어 파일(fileEn)이 없으면 기본 파일(file)을 쓴다. */
export function docFile(doc, lang) {
  if (!doc) return { key: null, fallback: false };
  if (lang === 'en' && doc.fileEn) return { key: doc.fileEn, fallback: false };
  if (lang === 'ko' && doc.fileKo) return { key: doc.fileKo, fallback: false };
  const fallback = lang === 'en' ? !!doc.file : !doc.file && !!doc.fileEn;
  return { key: doc.file || doc.fileEn, fallback };
}

export function useDocBody(doc, lang) {
  const { key, fallback } = docFile(doc, lang);
  const [state, setState] = useState({ key, body: key ? bodyCache.get(key) : null, error: null });
  useEffect(() => {
    if (!key) return undefined;
    if (bodyCache.has(key)) { setState({ key, body: bodyCache.get(key), error: null }); return undefined; }
    let alive = true;
    setState({ key, body: null, error: null });
    fetch(`${BASE}/${key}`, { cache: 'no-cache' })
      .then(r => { if (!r.ok) throw new Error(`${key} ${r.status}`); return r.text(); })
      .then(text => { bodyCache.set(key, text); if (alive) setState({ key, body: text, error: null }); })
      .catch(error => alive && setState({ key, body: null, error }));
    return () => { alive = false; };
  }, [key]);
  /* 언어가 바뀐 직후에는 이전 언어의 본문을 보여 주지 않는다 */
  const body = state.key === key ? state.body : (key ? bodyCache.get(key) ?? null : null);
  return { body, error: state.key === key ? state.error : null, fallback };
}

export const pickDoc = (doc, lang, key) =>
  (lang === 'ko' && doc[`${key}Ko`]) ? doc[`${key}Ko`] : doc[key];
