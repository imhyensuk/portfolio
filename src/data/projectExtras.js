/* projects.json 을 보강하는 표시용 데이터 (핵심 수치 · 한 줄 선언) — key: project.title */
const extras = {
  PMS: {
    key: 'pms',
    slogan: { en: 'Real-time audio. No hardware.', ko: '하드웨어 없는 실시간 오디오.' },
    metrics: [
      { v: '≤15ms', en: 'E2E latency target', ko: 'E2E 지연 목표' },
      { v: '32ch', en: 'Console input', ko: '콘솔 입력' },
      { v: '884', en: 'Rust tests', ko: 'Rust 테스트' },
    ],
  },
  rustai: {
    key: 'rustai',
    slogan: { en: 'Fewer tokens. Same answer.', ko: '더 적은 토큰, 같은 답.' },
    metrics: [
      { v: '1,884', en: 'Tokens to answer (vs 18,968)', ko: '답변까지 토큰 (vs 18,968)' },
      { v: '0.11s', en: '200 docs processed', ko: '문서 200개 처리' },
      { v: 'v0.3.0', en: 'PyPI · crates.io', ko: 'PyPI · crates.io' },
    ],
  },
  KeyTrack: {
    key: 'keytrack',
    slogan: { en: 'Every keystroke, a switch.', ko: '타이핑마다 스위치 소리.' },
    metrics: [
      { v: '~1 MB', en: 'App size (README)', ko: '앱 크기 (README)' },
      { v: '~11 MB', en: 'Memory footprint', ko: '메모리 풋프린트' },
      { v: '0%', en: 'Idle CPU', ko: '대기 중 CPU' },
    ],
  },
  Brewer: {
    key: 'brewer',
    slogan: { en: 'Your Mac answers. Nothing leaves it.', ko: '내 Mac이 답하고, 밖으로 나가지 않습니다.' },
    metrics: [
      { v: '0', en: 'Cloud calls for answers', ko: '답변용 클라우드 호출' },
      { v: '11', en: 'Verified local models', ko: '검증한 로컬 모델' },
      { v: '8GB', en: 'Mac it is tuned for', ko: '기준으로 맞춘 Mac' },
    ],
  },
  memopro: {
    key: 'memopro',
    slogan: { en: 'Bigger than memory. Same result.', ko: '메모리보다 커도, 결과는 그대로.' },
    metrics: [
      { v: '15.2GB', en: 'Model trained on an 8GB Mac', ko: '8GB Mac에서 학습한 모델' },
      { v: '1.27×', en: 'Faster than device_map=auto (T4)', ko: 'device_map=auto 대비 (T4)' },
      { v: '0 B', en: 'SSD writes during runs', ko: '실행 중 SSD 쓰기' },
    ],
  },
  secreai: {
    key: 'secreai',
    slogan: { en: 'One question. A room of experts.', ko: '하나의 질문, 전문가들의 회의.' },
    metrics: [
      { v: '48', en: 'Expert agents', ko: '전문가 에이전트' },
      { v: '5', en: 'Access tiers (RBAC)', ko: '접근 등급 (RBAC)' },
      { v: '∥', en: 'Parallel LLM calls', ko: '병렬 LLM 호출' },
    ],
  },
};

export function getExtras(project) {
  return extras[project.title] || { key: 'generic', slogan: { en: '', ko: '' }, metrics: [] };
}

export function pick(obj, lang, base) {
  if (!obj) return '';
  if (base) return lang === 'ko' && obj[`${base}Ko`] ? obj[`${base}Ko`] : obj[base];
  return obj[lang] ?? obj.en;
}
