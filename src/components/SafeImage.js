/**
 * SafeImage — 불러오기에 실패하면 깨진 이미지 아이콘 대신 대체 패널을 보여 준다.
 * 이미지는 즉시 요청한다(lazy 로딩은 서버가 끊긴 뒤 스크롤할 때 엑박을 만든다).
 */
import React, { useEffect, useState } from 'react';
import { useLang } from '../context/LanguageContext';

export default function SafeImage({ src, alt = '', className = '', ...rest }) {
  const { lang } = useLang();
  const [failed, setFailed] = useState(false);

  useEffect(() => { setFailed(false); }, [src]);

  if (!src || failed) {
    return (
      <span className={`img-fallback ${className}`} role="img" aria-label={alt}>
        <span className="eyebrow">{lang === 'ko' ? '이미지를 불러오지 못했습니다' : 'Image unavailable'}</span>
      </span>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      decoding="async"
      onError={() => setFailed(true)}
      {...rest}
    />
  );
}
