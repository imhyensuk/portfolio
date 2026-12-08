import React, { useEffect, useRef, useCallback } from 'react';
import './IntroAnimation.css';

/* ============================================================
   IntroAnimation
   ─────────────────────────────────────────────────────────
   Props:
     onDone  {Function}  인트로 완전히 사라진 후 호출
     lang    {'en'|'ko'} 언어 (기본 'en')

   시퀀스:
     0.0s  ─ 배경 그리드, 코너 브라켓, 수평선 등장
     0.1s  ─ 로고링 스핀 등장
     0.5s  ─ 이니셜 IHS 페이드인
     0.5s  ─ 타이틀 1·2·3줄 순차 슬라이드업 (0.5/0.65/0.80s)
     1.05s ─ 태그라인 등장
     1.1s  ─ 프로그레스 바 + 카운터 등장
     1.1s  ─ 파티클 캔버스 애니메이션 시작
     ~3.0s ─ 프로그레스 100% 도달
     3.3s  ─ 커튼 아웃트로 (위/아래 패널)
     3.9s  ─ DOM 제거 + onDone() 호출
============================================================ */

/* ────────────────────────────────────────
   언어별 복사본
──────────────────────────────────────── */
const COPY = {
  en: {
    line1: 'Im',
    line2: 'Hyeon',
    line3: 'seok',
    tagline: 'Developer · Researcher · Builder',
    statusPhrases: ['Initializing', 'Loading assets', 'Rendering', 'Almost there', 'Ready'],
    sideLeft:  'Portfolio · 2025',
    sideRight: 'Systems · AI · IoT',
  },
  ko: {
    line1: '임',
    line2: '현',
    line3: '석',
    tagline: '개발자 · 연구자 · 빌더',
    statusPhrases: ['초기화 중', '에셋 로딩', '렌더링', '거의 완료', '준비 완료'],
    sideLeft:  '포트폴리오 · 2025',
    sideRight: 'Systems · AI · IoT',
  },
};

/* ────────────────────────────────────────
   파티클 클래스 (Canvas 드로잉용)
──────────────────────────────────────── */
class Particle {
  constructor(canvas) {
    this.canvas = canvas;
    this.reset(true);
  }
  reset(initial = false) {
    const { width, height } = this.canvas;
    /* 화면 가장자리 근방에서 시작 */
    const edge = Math.floor(Math.random() * 4);
    if (edge === 0) { this.x = Math.random() * width;  this.y = -10; }
    else if (edge === 1) { this.x = width + 10;  this.y = Math.random() * height; }
    else if (edge === 2) { this.x = Math.random() * width;  this.y = height + 10; }
    else { this.x = -10; this.y = Math.random() * height; }

    if (initial) {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
    }

    const angle = Math.random() * Math.PI * 2;
    const speed = 0.18 + Math.random() * 0.22;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;

    this.life    = 0;
    this.maxLife = 280 + Math.random() * 220;
    this.size    = 0.8 + Math.random() * 1.4;

    /* 골드·베이지·화이트 팔레트에서 랜덤 */
    const palettes = [
      'rgba(200,169,110,',   // gold
      'rgba(240,236,227,',   // beige
      'rgba(200,169,110,',   // gold (weight up)
      'rgba(180,152,100,',   // darker gold
    ];
    this.colorBase = palettes[Math.floor(Math.random() * palettes.length)];
    this.drift = (Math.random() - 0.5) * 0.006; // 랜덤 곡선 drift
  }
  update() {
    this.life++;
    this.vx += this.drift;
    this.x += this.vx;
    this.y += this.vy;
    if (this.life > this.maxLife ||
        this.x < -20 || this.x > this.canvas.width + 20 ||
        this.y < -20 || this.y > this.canvas.height + 20) {
      this.reset();
    }
  }
  draw(ctx) {
    const progress = this.life / this.maxLife;
    /* 생애 곡선: 페이드인 → 유지 → 페이드아웃 */
    let alpha;
    if (progress < 0.15)      alpha = progress / 0.15;
    else if (progress < 0.75) alpha = 1;
    else                       alpha = 1 - (progress - 0.75) / 0.25;
    alpha *= 0.38; /* 전체 불투명도 상한 */

    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = this.colorBase + alpha + ')';
    ctx.fill();
  }
}

/* ────────────────────────────────────────
   메인 컴포넌트
──────────────────────────────────────── */
export default function IntroAnimation({ onDone, lang = 'en' }) {
  const introRef    = useRef(null);
  const canvasRef   = useRef(null);
  const fillRef     = useRef(null);
  const counterRef  = useRef(null);
  const statusRef   = useRef(null);
  const dotsRef     = useRef([]);       // 도트 pip 엘리먼트 배열
  const doneRef     = useRef(false);

  const c = COPY[lang] || COPY.en;

  /* ─── 아웃트로 + DOM 제거 ─── */
  const triggerOutro = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;

    const el = introRef.current;
    if (!el) { onDone?.(); return; }

    /* 커튼 닫힘 */
    el.classList.add('intro--outro');

    /* 커튼 완료(~620ms) 후 잠시 대기 → exit 페이드 */
    setTimeout(() => {
      el.classList.add('intro--exit');
      /* 페이드(300ms) 후 DOM 제거 + 콜백 */
      setTimeout(() => {
        onDone?.();
      }, 320);
    }, 650);
  }, [onDone]);

  /* ─── 파티클 캔버스 루프 ─── */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const resize = () => {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    /* 파티클 80개 */
    const PARTICLE_COUNT = 80;
    const particles = Array.from({ length: PARTICLE_COUNT }, () => new Particle(canvas));

    let rafId;
    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      /* 중앙에서 멀수록 연결선 그리기 (그물망 효과) */
      const cx = canvas.width  / 2;
      const cy = canvas.height / 2;

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const pa = particles[i], pb = particles[j];
          const dx = pa.x - pb.x, dy = pa.y - pb.y;
          const dist = Math.sqrt(dx*dx + dy*dy);
          if (dist < 110) {
            const alpha = (1 - dist / 110) * 0.07;
            ctx.beginPath();
            ctx.moveTo(pa.x, pa.y);
            ctx.lineTo(pb.x, pb.y);
            ctx.strokeStyle = `rgba(200,169,110,${alpha})`;
            ctx.lineWidth   = 0.6;
            ctx.stroke();
          }
        }
      }

      particles.forEach(p => { p.update(); p.draw(ctx); });
      rafId = requestAnimationFrame(loop);
    };
    loop();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  /* ─── 프로그레스 카운터 ─── */
  useEffect(() => {
    const TOTAL_DURATION = 2100; // ms — 프로그레스 0→100
    const STEPS          = 100;
    const INTERVAL       = TOTAL_DURATION / STEPS;
    const DOT_COUNT      = 5;

    let current = 0;

    const timer = setInterval(() => {
      current += 1;

      /* fill 바 */
      if (fillRef.current)    fillRef.current.style.width = current + '%';

      /* 카운터 */
      if (counterRef.current) counterRef.current.textContent = current + '%';

      /* 상태 레이블 */
      if (statusRef.current) {
        const idx = Math.min(
          Math.floor((current / 100) * (c.statusPhrases.length - 1)),
          c.statusPhrases.length - 1
        );
        statusRef.current.textContent = c.statusPhrases[idx];
      }

      /* 도트 pip */
      const litCount = Math.ceil((current / 100) * DOT_COUNT);
      dotsRef.current.forEach((dot, i) => {
        if (!dot) return;
        if (i < litCount) dot.classList.add('lit');
        else              dot.classList.remove('lit');
      });

      if (current >= 100) {
        clearInterval(timer);
        /* 완료 후 잠깐 멈춤 → 아웃트로 */
        setTimeout(triggerOutro, 380);
      }
    }, INTERVAL);

    /* body 스크롤 잠금 */
    document.body.style.overflow = 'hidden';

    return () => {
      clearInterval(timer);
      document.body.style.overflow = '';
    };
  }, [triggerOutro, c.statusPhrases]);

  return (
    <div className="intro" ref={introRef} aria-hidden="true" role="presentation">

      {/* ── 분위기 레이어 ── */}
      <div className="intro-grain" />
      <div className="intro-scanlines" />
      <div className="intro-grid" />
      <div className="intro-bloom" />

      {/* ── 파티클 캔버스 ── */}
      <canvas className="intro-canvas" ref={canvasRef} />

      {/* ── 커튼 패널 (아웃트로용) ── */}
      <div className="intro-curtain intro-curtain--top" />
      <div className="intro-curtain intro-curtain--bottom" />

      {/* ── 코너 브라켓 ── */}
      <div className="intro-corner intro-corner--tl" />
      <div className="intro-corner intro-corner--tr" />
      <div className="intro-corner intro-corner--bl" />
      <div className="intro-corner intro-corner--br" />

      {/* ── 수평 분할선 ── */}
      <div className="intro-h-line intro-h-line--top" />
      <div className="intro-h-line intro-h-line--bottom" />

      {/* ── 좌우 세로 텍스트 ── */}
      <span className="intro-side intro-side--left">{c.sideLeft}</span>
      <span className="intro-side intro-side--right">{c.sideRight}</span>

      {/* ════════════════════════════════
          중앙 콘텐츠
      ════════════════════════════════ */}
      <div className="intro-center">

        {/* 로고마크 */}
        <div className="intro-logomark">
          {/* 바깥 회전링 — 텍스트 경로 */}
          <div className="intro-ring-outer">
            <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <path id="iCircle" d="M60,6 a54,54 0 1,1 -0.001,0" fill="none" />
              </defs>
              <text fontSize="9.8" fill="currentColor" letterSpacing="3.8">
                <textPath href="#iCircle" startOffset="0%">
                  IHS · Developer · Researcher · Builder ·&nbsp;
                </textPath>
              </text>
            </svg>
          </div>

          {/* 중간 링 */}
          <div className="intro-ring-mid" />
          {/* 안쪽 링 */}
          <div className="intro-ring-inner" />
          {/* 이니셜 */}
          <div className="intro-initials">IHS</div>
          {/* 비콘 도트 */}
          <div className="intro-beacon" />
        </div>

        {/* 타이틀 3줄 슬라이드업 */}
        <div className="intro-title-block">
          <div className="intro-line">
            <span className="intro-line-inner">{c.line1}</span>
          </div>
          <div className="intro-line">
            <span className="intro-line-inner">{c.line2}</span>
          </div>
          <div className="intro-line">
            <span className="intro-line-inner">{c.line3}</span>
          </div>
        </div>

        {/* 태그라인 */}
        <div className="intro-tagline">
          <span className="intro-tagline-line" />
          {c.tagline}
          <span className="intro-tagline-line intro-tagline-line--r" />
        </div>

        {/* 프로그레스 바 + 카운터 */}
        <div className="intro-loader">
          <div className="intro-bar-track">
            <div className="intro-bar-fill" ref={fillRef} />
          </div>

          <div className="intro-bar-meta">
            <span className="intro-counter" ref={counterRef}>0%</span>
            <span className="intro-status-label">
              <span ref={statusRef}>{c.statusPhrases[0]}</span>
              <span className="intro-blink" />
            </span>
          </div>

          {/* 도트 pip 진행 인디케이터 */}
          <div className="intro-dots">
            {Array.from({ length: 5 }, (_, i) => (
              <div
                key={i}
                className="intro-dot-pip"
                ref={el => { dotsRef.current[i] = el; }}
              />
            ))}
          </div>
        </div>

      </div>{/* /intro-center */}
    </div>
  );
}