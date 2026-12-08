/**
 * GithubLink — 프로젝트 저장소 링크.
 * href 가 없으면(비공개 저장소) 링크 대신 상태 표시만 한다.
 *  variant: 'chip'  카드·행 안의 작은 링크 (저장소 경로 표시)
 *           'btn'   모달 등의 버튼
 */
import React from 'react';
import './GithubLink.css';

function Mark() {
  return (
    <svg className="gh-mark" viewBox="0 0 16 16" aria-hidden="true">
      <path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

export default function GithubLink({ href, lang, variant = 'chip', className = '' }) {
  const stop = (e) => e.stopPropagation();

  if (!href) {
    return (
      <span className={`gh gh--${variant} gh--private ${className}`} title={lang === 'ko' ? '공개되지 않은 저장소' : 'Repository is not public'}>
        <Mark />
        <span>{lang === 'ko' ? '비공개 저장소' : 'Private repo'}</span>
      </span>
    );
  }

  const path = href.replace(/^https?:\/\/(www\.)?/, '');
  return (
    <a
      className={`gh gh--${variant} ${className}`}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={stop}
      aria-label={`GitHub — ${path}`}
    >
      <Mark />
      <span className="gh-path">{variant === 'btn' ? 'GitHub' : path}</span>
      <span className="gh-arrow">↗</span>
    </a>
  );
}
