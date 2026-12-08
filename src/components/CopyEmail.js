/**
 * CopyEmail — 이메일 주소를 클립보드에 복사하는 버튼.
 *  variant: 'nav'    내비게이션 CTA
 *           'block'  주소가 크게 보이는 박스
 *           'inline' 텍스트 링크 형태
 */
import React, { useEffect, useRef, useState } from 'react';
import { useLang } from '../context/LanguageContext';
import './CopyEmail.css';

export const EMAIL = 'him21176@gmail.com';

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    /* 권한이 없는 환경(http, 오래된 브라우저) 대비 */
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }
}

export default function CopyEmail({ variant = 'inline', className = '' }) {
  const { lang } = useLang();
  const [state, setState] = useState('idle'); // idle | copied | failed
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const onClick = async (e) => {
    e.stopPropagation();
    const ok = await copyText(EMAIL);
    setState(ok ? 'copied' : 'failed');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState('idle'), 1800);
  };

  const label = {
    idle: lang === 'ko' ? '이메일 복사' : 'Copy email',
    copied: lang === 'ko' ? '복사됨 ✓' : 'Copied ✓',
    failed: lang === 'ko' ? '복사 실패' : 'Copy failed',
  }[state];

  return (
    <button
      type="button"
      className={`ce ce--${variant} ${state !== 'idle' ? `is-${state}` : ''} ${className}`}
      onClick={onClick}
      aria-label={`${label}: ${EMAIL}`}
    >
      {variant === 'nav' ? (
        <span className="ce-label">{label}</span>
      ) : (
        <>
          <span className="ce-addr">{EMAIL}</span>
          <span className="ce-label">{label}</span>
        </>
      )}
      <span className="ce-live" aria-live="polite">{state === 'copied' ? label : ''}</span>
    </button>
  );
}
