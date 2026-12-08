/**
 * ProjectVisual — 스크린샷으로 보여 줄 화면이 없는 프로젝트의 워크플로우 도식.
 *  rustai : query → search → fetch → denoise → rank → slim → markdown
 * 단계 이름과 설명은 rustai README 의 파이프라인 설명을 따른다.
 */
import React from 'react';
import './ProjectVisual.css';

const RUSTAI_STEPS = [
  { k: 'QUERY', t: 'research()', d: 'one call' },
  { k: 'SEARCH', t: 'Router', d: '13 provider kinds' },
  { k: 'FETCH', t: 'Client', d: 'robots.txt · Crawl-delay' },
  { k: 'DENOISE', t: 'Extract', d: 'SIMD DOM scan' },
  { k: 'RANK', t: 'BM25', d: '+ optional embeddings' },
  { k: 'SLIM', t: 'Budget', d: 'fits max_tokens' },
  { k: 'OUTPUT', t: 'Markdown', d: 'cited · deduplicated' },
];

function RustaiWorkflow({ compact }) {
  const n = RUSTAI_STEPS.length;
  const W = 400;
  const H = compact ? 300 : 320;
  const rowH = (H - 56) / n;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="pv pv--flow" role="img"
      aria-label="rustai pipeline: query, search, fetch, denoise, rank, slim, markdown">
      <text className="pv-label" x="0" y="12">PIPELINE · rustai.research()</text>
      <text className="pv-label" x={W} y="12" textAnchor="end">18,968 → 1,884 TOK</text>
      <line className="pv-rail" x1="22" y1="34" x2="22" y2={34 + rowH * (n - 1)} />
      <line className="pv-rail pv-rail--live" x1="22" y1="34" x2="22" y2={34 + rowH * (n - 1)} />
      {RUSTAI_STEPS.map((s, i) => {
        const y = 34 + rowH * i;
        const last = i === n - 1;
        return (
          <g key={s.k} className="pv-step" style={{ animationDelay: `${i * 0.45}s` }}>
            <rect className={'pv-node-sq' + (last ? ' is-out' : '')} x="15" y={y - 7} width="14" height="14" />
            <text className="pv-step-k" x="44" y={y + 4}>{String(i + 1).padStart(2, '0')} {s.k}</text>
            <text className="pv-step-t" x="170" y={y + 5}>{s.t}</text>
            <text className="pv-step-d" x={W} y={y + 4} textAnchor="end">{s.d}</text>
            {!last && <line className="pv-sep" x1="44" y1={y + rowH / 2} x2={W} y2={y + rowH / 2} />}
          </g>
        );
      })}
      {/* 토큰 예산 막대: 입력 대비 출력 비율 (README 벤치마크 값) */}
      <g transform={`translate(0 ${H - 14})`}>
        <rect className="pv-bar-bg" x="0" y="0" width={W} height="6" />
        <rect className="pv-bar" x="0" y="0" width={W * (1884 / 18968)} height="6" />
      </g>
    </svg>
  );
}

export default function ProjectVisual({ kind, compact }) {
  if (kind === 'rustai') return <RustaiWorkflow compact={compact} />;
  return null;
}
