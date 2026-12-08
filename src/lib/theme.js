/**
 * theme.js — 흑/백 반전 테마.
 * 상태는 <html data-theme> 하나뿐이다. 첫 페인트 전 적용은 public/index.html 의 인라인 스크립트가 맡는다.
 */
import { useSyncExternalStore } from 'react';

const KEY = 'ihs:theme';
const listeners = new Set();

export const getTheme = () => document.documentElement.dataset.theme || 'dark';

export function toggleTheme() {
  const next = getTheme() === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next === 'dark' ? '#0a0a0a' : '#ffffff');
  try { localStorage.setItem(KEY, next); } catch {}
  listeners.forEach((l) => l());
}

const subscribe = (cb) => { listeners.add(cb); return () => listeners.delete(cb); };

export function useTheme() {
  return useSyncExternalStore(subscribe, getTheme);
}
