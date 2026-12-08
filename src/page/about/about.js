import React from 'react';
import { Link } from 'react-router-dom';
import { useLang } from '../../context/LanguageContext';
import { gsap, useGsap, prefersReducedMotion } from '../../lib/motion';
import { WordReveal, Scramble, bindReveals } from '../../components/Text';
import PageHero from '../../components/PageHero';
import GithubLink from '../../components/GithubLink';
import SafeImage from '../../components/SafeImage';
import RegistryLinks from '../../components/RegistryLinks';
import projects from '../projects/projects.json';
import profileImage from '../../image/profile01.jpeg';
import './about.css';

const TAGS = ['Public Administration', 'Big Data Analytics', 'Python', 'Rust', 'C', 'C++', 'JavaScript', 'CSS', 'HTML', 'ML/DL', 'React', 'Tauri', 'React Native', 'Web', 'Application'];

export default function About() {
  const { t, lang } = useLang();
  const a = t.about;

  const scope = useGsap((root) => {
    bindReveals(root);
    if (prefersReducedMotion()) return;
    const photo = root.querySelector('.ab-photo');
    gsap.fromTo(photo, { clipPath: 'inset(0% 0% 100% 0%)' }, {
      clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut',
      scrollTrigger: { trigger: photo, start: 'top 80%' },
    });
    gsap.fromTo(photo.querySelector('img'), { yPercent: -10, scale: 1.2 }, {
      yPercent: 10, scale: 1.2, ease: 'none',
      scrollTrigger: { trigger: photo, start: 'top bottom', end: 'bottom top', scrub: true },
    });
    /* 타임라인: 스크롤에 따라 세로 진행선이 채워진다 */
    gsap.fromTo(root.querySelector('.ab-tl-fill'), { scaleY: 0 }, {
      scaleY: 1, ease: 'none',
      scrollTrigger: { trigger: root.querySelector('.ab-tl'), start: 'top 70%', end: 'bottom 60%', scrub: true },
    });
    root.querySelectorAll('.ab-tl-item').forEach((item) => {
      gsap.to(item, {
        '--on': 1, duration: 0.3,
        scrollTrigger: { trigger: item, start: 'top 62%', toggleActions: 'play none none reverse' },
      });
    });
  }, [lang]);

  return (
    <div className="about page" ref={scope}>
      <PageHero
        index="02"
        label={a.label}
        lines={lang === 'ko' ? ['안녕하세요,', '임현석입니다'] : ["Hello, I'm", 'Hyeonseok']}
        lead={lang === 'ko'
          ? '데이터와 소프트웨어 사이에서, 소리를 다루던 귀로 시스템을 만듭니다.'
          : 'Between data and software — building systems with the ears of a former sound engineer.'}
        meta={[
          { k: lang === 'ko' ? '학년' : 'Year', v: t.home.stat1Num },
          { k: lang === 'ko' ? '전공' : 'Majors', v: '02' },
          { k: lang === 'ko' ? '프로젝트' : 'Projects', v: '06' },
          { k: lang === 'ko' ? '거점' : 'Base', v: 'SEOUL' },
        ]}
      />

      <section className="sec sec--light ab-intro">
        <div className="wrap ab-grid">
          <div className="ab-photo-col">
            <figure className="ab-photo hud">
              <SafeImage src={profileImage} alt="Im Hyeonseok" />
            </figure>
            <div className="ab-photo-cap">
              <span className="eyebrow">FIG. 02 — PORTRAIT</span>
            </div>
          </div>
          <div className="ab-text">
            <Scramble className="eyebrow" text={lang === 'ko' ? '[ 01 ] 프로필' : '[ 01 ] PROFILE'} />
            <WordReveal as="p" tone="light" className="ab-desc" text={a.desc} />
            <div className="ab-tags" data-reveal>
              {TAGS.map(tag => <span key={tag} className="tag">{tag}</span>)}
            </div>
          </div>
        </div>
      </section>

      <section className="sec sec--dark">
        <div className="wrap">
          <div className="ab-tl-head">
            <Scramble className="eyebrow" text={lang === 'ko' ? '[ 02 ] 걸어온 길' : '[ 02 ] CAREER JOURNEY'} />
            <h2 className="h1" data-reveal>{lang === 'ko' ? '타임라인' : 'Timeline'}</h2>
          </div>
          <div className="ab-tl">
            <div className="ab-tl-track"><div className="ab-tl-fill" /></div>
            {a.timelineItems.map(({ year, month, title, desc, project }, i) => (
              <div key={`${year}-${i}`} className="ab-tl-item" data-reveal>
                <span className="ab-tl-dot" />
                <span className="ab-tl-year">
                  {year}
                  {month && <span className="eyebrow ab-tl-month">{month}</span>}
                </span>
                <div className="ab-tl-body">
                  <span className="eyebrow">{String(i + 1).padStart(2, '0')}</span>
                  <h3 className="h3">{title}</h3>
                  <p className="body-s">{desc}</p>
                  {project && (
                    <div className="ab-tl-links">
                      <Link className="ab-tl-link" to={`/projects?open=${project}`}>
                        {lang === 'ko' ? '프로젝트 보기' : 'View project'} <span className="btn-arrow">→</span>
                      </Link>
                      <GithubLink href={projects.find(pr => pr.id === project)?.github} lang={lang} />
                      <RegistryLinks registries={projects.find(pr => pr.id === project)?.registries} lang={lang} size="sm" />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
