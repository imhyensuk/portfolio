/**
 * TechTag — 기술 태그. 오픈소스 저장소가 있는 라이브러리·언어는 GitHub 로 연결한다.
 * 개념(RAG, DSP …)이나 서비스(Gemini …)는 일반 태그로 둔다.
 */
import React from 'react';

const REPOS = {
  Rust: 'rust-lang/rust',
  Python: 'python/cpython',
  Swift: 'swiftlang/swift',
  Kotlin: 'JetBrains/kotlin',
  React: 'facebook/react',
  Tauri: 'tauri-apps/tauri',
  PyO3: 'PyO3/pyo3',
  FastAPI: 'fastapi/fastapi',
  MongoDB: 'mongodb/mongo',
  Supabase: 'supabase/supabase',
  cpal: 'RustAudio/cpal',
  objc2: 'madsmtm/objc2',
};

/* 카드 전체가 클릭 가능한 곳에 들어가므로 이벤트가 부모로 번지지 않게 막는다 */
const stop = (e) => e.stopPropagation();

export default function TechTag({ name }) {
  const repo = REPOS[name];
  if (!repo) return <span className="tag">{name}</span>;
  return (
    <a
      className="tag tag--link"
      href={`https://github.com/${repo}`}
      target="_blank"
      rel="noopener noreferrer"
      onClick={stop}
      onKeyDown={stop}
      title={`github.com/${repo}`}
    >
      {name}<span aria-hidden="true">↗</span>
    </a>
  );
}
