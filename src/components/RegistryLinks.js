/**
 * RegistryLinks — 패키지 레지스트리(PyPI, crates.io) 링크 버튼.
 * project.registries = [{ label, href, install }]
 */
import React from 'react';
import './RegistryLinks.css';

function Mark({ label }) {
  if (label === 'PyPI') {
    return (
      <svg className="rg-mark" viewBox="0 0 16 16" aria-hidden="true">
        <path fill="currentColor" d="M8 1 2 4.2v7.6L8 15l6-3.2V4.2L8 1zm0 1.7 4.3 2.3L8 7.3 3.7 5 8 2.7zM3.3 6.2 7.3 8.4v4.7l-4-2.1V6.2zm5.4 6.9V8.4l4-2.2V11l-4 2.1z" />
      </svg>
    );
  }
  return (
    <svg className="rg-mark" viewBox="0 0 16 16" aria-hidden="true">
      <path fill="currentColor" d="M8 1 1.5 4.5v7L8 15l6.5-3.5v-7L8 1zm0 1.6 4.8 2.6L8 7.8 3.2 5.2 8 2.6zM3 6.5l4.3 2.3v4.6L3 11.1V6.5zm5.7 6.9V8.8L13 6.5v4.6l-4.3 2.3z" />
    </svg>
  );
}

export default function RegistryLinks({ registries, lang, size = 'md', className = '' }) {
  if (!registries?.length) return null;
  return (
    <div className={`rg rg--${size} ${className}`}>
      {registries.map((r) => (
        <a
          key={r.href}
          className="rg-btn"
          href={r.href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          title={r.install}
          aria-label={`${r.label} — ${lang === 'ko' ? '패키지 페이지 열기' : 'open package page'}`}
        >
          <Mark label={r.label} />
          <span className="rg-label">{r.label}</span>
          {size !== 'sm' && r.install && <code className="rg-install">{r.install}</code>}
          <span className="rg-arrow">↗</span>
        </a>
      ))}
    </div>
  );
}
