/**
 * ProjectMedia — 프로젝트 대표 이미지.
 * 실제 스크린샷이 있으면 첫 장을, 없으면(rustai) 워크플로우 도식을 보여 준다.
 */
import React from 'react';
import ProjectVisual from './ProjectVisual';
import SafeImage from './SafeImage';
import { getExtras } from '../data/projectExtras';
import './ProjectMedia.css';

export function screenshotUrl(filename) {
  if (!filename) return null;
  try {
    return require(`../image/screenshots/${filename}`);
  } catch {
    return null;
  }
}

export function projectShots(project) {
  return (project.screenshots || [])
    .map(s => ({ ...s, url: screenshotUrl(s.src) }))
    .filter(s => s.url);
}

/* 화면을 꽉 채우면 안 되는 그림(도표·아이콘)은 여백을 두고 전체가 보이게 */
const CONTAIN = new Set(['keytrack', 'memopro']);

export default function ProjectMedia({ project, lang, className = '', index = 0, fit }) {
  const shots = projectShots(project);
  fit = fit || (CONTAIN.has(getExtras(project).key) ? 'contain' : 'cover');
  const shot = shots[index] || shots[0];
  if (shot) {
    const alt = lang === 'ko' && shot.captionKo ? shot.captionKo : shot.caption;
    return (
      <div className={`pm pm--shot pm--${fit} ${className}`}>
        <SafeImage src={shot.url} alt={alt} />
      </div>
    );
  }
  return (
    <div className={`pm pm--vis ${className}`}>
      <ProjectVisual kind={getExtras(project).key} />
    </div>
  );
}
