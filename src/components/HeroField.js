/**
 * HeroField — 흑백 와이어프레임 지형.
 * 멀리서 가까이 순서로 등고선을 그리며 아래를 검게 채워 가려지게 한다(painter's algorithm).
 * progressRef.current(0~1)가 커질수록 카메라가 지형 위로 전진한다.
 */
import React, { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../lib/motion';
import { useTheme } from '../lib/theme';

function terrain(x, z, t) {
  return (
    Math.sin(x * 1.7 + z * 0.9 + t * 0.35) * 0.55 +
    Math.sin(x * 3.1 - z * 1.3 + t * 0.2) * 0.28 +
    Math.sin(x * 0.6 + z * 2.2) * 0.45 +
    Math.cos(x * 5.3 + z * 3.7 - t * 0.5) * 0.12
  );
}

export default function HeroField({ progressRef, className = '' }) {
  const canvas = useRef(null);
  const theme = useTheme();

  useEffect(() => {
    const cv = canvas.current;
    const ctx = cv.getContext('2d');
    const reduced = prefersReducedMotion();
    let w = 0; let h = 0; let raf = 0; let visible = true;
    let mx = 0; let my = 0; let smx = 0; let smy = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.6);
    const bg = theme === 'light' ? '#ffffff' : '#0a0a0a';
    const fg = theme === 'light' ? '10,10,10' : '255,255,255';

    const resize = () => {
      const r = cv.getBoundingClientRect();
      w = r.width; h = r.height;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const LINES = 44;
    const PTS = 72;
    const start = performance.now();

    const draw = (now) => {
      const t = reduced ? 0 : (now - start) / 1000;
      const p = progressRef?.current ?? 0;
      smx += (mx - smx) * 0.05;
      smy += (my - smy) * 0.05;

      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const horizon = h * (0.34 - p * 0.12) + smy * 18;
      const travel = t * 0.12 + p * 6;
      const spanX = 3.4;

      for (let j = LINES; j >= 1; j -= 1) {
        const depth = j / LINES;                 // 1 = 가장 멀리
        const z = depth * 9 + travel;
        const persp = 1 / (0.18 + depth * 1.6);
        const baseY = horizon + (h - horizon) * (1 - depth) * 1.05 + persp * 6;
        const amp = persp * h * (0.07 + p * 0.03);

        const xs = new Float32Array(PTS + 1);
        const ys = new Float32Array(PTS + 1);
        for (let i = 0; i <= PTS; i += 1) {
          const u = i / PTS - 0.5;
          const wx = u * spanX / (0.3 + depth * 0.7) + smx * 0.25;
          ys[i] = baseY - Math.max(-0.2, terrain(wx, z, t)) * amp;
          xs[i] = w / 2 + u * w * (1.25 + (1 - depth) * 0.9);
        }

        // 1) 선 아래를 검게 채워 더 먼 선을 가린다
        ctx.beginPath();
        ctx.moveTo(xs[0], ys[0]);
        for (let i = 1; i <= PTS; i += 1) ctx.lineTo(xs[i], ys[i]);
        ctx.lineTo(xs[PTS], h + 10);
        ctx.lineTo(xs[0], h + 10);
        ctx.closePath();
        ctx.fillStyle = bg;
        ctx.fill();

        // 2) 윤곽선
        ctx.beginPath();
        ctx.moveTo(xs[0], ys[0]);
        for (let i = 1; i <= PTS; i += 1) ctx.lineTo(xs[i], ys[i]);
        const alpha = Math.min(0.85, 0.06 + (1 - depth) * 0.75);
        ctx.strokeStyle = `rgba(${fg},${alpha})`;
        ctx.lineWidth = 0.6 + (1 - depth) * 0.9;
        ctx.stroke();
      }

      // 스캔 라인
      const scanY = (t * 60) % (h + 200) - 100;
      const g = ctx.createLinearGradient(0, scanY - 80, 0, scanY);
      g.addColorStop(0, `rgba(${fg},0)`);
      g.addColorStop(1, `rgba(${fg},0.05)`);
      ctx.fillStyle = g;
      ctx.fillRect(0, scanY - 80, w, 80);

      if (!reduced && visible) raf = requestAnimationFrame(draw);
    };

    const onMove = (e) => {
      mx = e.clientX / window.innerWidth - 0.5;
      my = e.clientY / window.innerHeight - 0.5;
    };

    const io = new IntersectionObserver(([entry]) => {
      const was = visible;
      visible = entry.isIntersecting;
      if (visible && !was && !reduced) raf = requestAnimationFrame(draw);
    });

    resize();
    io.observe(cv);
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMove);
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
    };
  }, [progressRef, theme]);

  return <canvas ref={canvas} className={className} aria-hidden="true" />;
}
