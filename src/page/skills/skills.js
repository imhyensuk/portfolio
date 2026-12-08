import React from 'react';
import { useLang } from '../../context/LanguageContext';
import { gsap, useGsap, prefersReducedMotion } from '../../lib/motion';
import { Scramble, bindReveals } from '../../components/Text';
import PageHero from '../../components/PageHero';
import './skills.css';

const skillGroups = [
  { category: 'Systems & Languages', ko: '시스템 · 언어', skills: [
    { name: 'Rust', level: 80 }, { name: 'C / C++', level: 60 },
    { name: 'Python', level: 95 }, { name: 'JavaScript / TS', level: 90 }, { name: 'SQL', level: 70 }, { name: 'HTML / CSS', level: 85 },
  ]},
  { category: 'AI / ML & Research', ko: 'AI · ML · 연구', skills: [
    { name: 'Machine Learning', level: 75 }, { name: 'Deep Learning', level: 75 },
    { name: 'AI Utility (Claude, ChatGPT, Gemini)', level: 95 }, { name: 'Data Analysis', level: 85 },
    { name: 'XAI / Explainability', level: 70 }, { name: 'Model Management', level: 65 },
  ]},
  { category: 'Applications & Web', ko: '애플리케이션 · 웹', skills: [
    { name: 'React', level: 90 }, { name: 'CSS / Tailwind', level: 85 },
    { name: 'Node.js', level: 65 }, { name: 'REST API', level: 78 },
    { name: 'Tauri', level: 80 }, { name: 'React Native', level: 75 },
    { name: 'FastAPI', level: 60 }, { name: 'Next.js', level: 60 },
    { name: 'Three.js', level: 50 },
  ]},
  { category: 'Other Utilities', ko: '기타', skills: [
    { name: 'Arduino / ESP32', level: 75 }, { name: 'MQTT / BLE', level: 68 },
    { name: 'Sensor Integration', level: 72 }, { name: 'Real-time Systems', level: 70 },
  ]},
];
const tools = ['Git / GitHub', 'Docker', 'Linux', 'VSCode', 'CLion', 'Figma', 'LaTeX', 'Jupyter', 'Cargo', 'CMake'];

export default function Skills() {
  const { t, lang } = useLang();
  const sk = t.skills;
  const total = skillGroups.reduce((n, g) => n + g.skills.length, 0);

  const scope = useGsap((root) => {
    bindReveals(root);
    const rows = root.querySelectorAll('.sk-row');
    if (prefersReducedMotion()) {
      rows.forEach(r => r.style.setProperty('--p', r.dataset.level / 100));
      return;
    }
    rows.forEach((row) => {
      const pct = row.querySelector('.sk-pct');
      const level = Number(row.dataset.level);
      const obj = { v: 0 };
      gsap.to(obj, {
        v: level, duration: 1.4, ease: 'expo.out',
        onUpdate: () => {
          row.style.setProperty('--p', obj.v / 100);
          pct.textContent = String(Math.round(obj.v)).padStart(3, '0');
        },
        scrollTrigger: { trigger: row, start: 'top 92%', once: true },
      });
    });
  }, [lang]);

  return (
    <div className="skills page" ref={scope}>
      <PageHero
        index="03"
        label={sk.label}
        lines={[sk.title1, sk.title2]}
        lead={sk.intro}
        meta={[
          { k: lang === 'ko' ? '영역' : 'Areas', v: String(skillGroups.length).padStart(2, '0') },
          { k: lang === 'ko' ? '기술' : 'Skills', v: String(total) },
          { k: lang === 'ko' ? '도구' : 'Tools', v: String(tools.length) },
        ]}
      />

      <section className="sec sec--dark">
        <div className="wrap">
          {skillGroups.map((g, gi) => (
            <div key={g.category} className="sk-group">
              <div className="sk-group-head" data-reveal>
                <span className="eyebrow">{String(gi + 1).padStart(2, '0')} / {String(skillGroups.length).padStart(2, '0')}</span>
                <h2 className="h2">{lang === 'ko' ? g.ko : g.category}</h2>
                <span className="eyebrow">{g.skills.length} {lang === 'ko' ? '항목' : 'items'}</span>
              </div>
              <div className="sk-rows">
                {g.skills.map(s => (
                  <div key={s.name} className="sk-row" data-level={s.level}>
                    <span className="sk-name">{s.name}</span>
                    <span className="sk-bar"><i /></span>
                    <span className="sk-pct">000</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="sec sec--light sk-tools">
        <div className="wrap">
          <Scramble className="eyebrow" text={`[ ${sk.toolsLabel.toUpperCase()} ]`} />
          <div className="sk-tools-list">
            {tools.map((tool, i) => (
              <span key={tool} className="sk-tool" data-reveal>
                <span className="eyebrow">{String(i + 1).padStart(2, '0')}</span>{tool}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
