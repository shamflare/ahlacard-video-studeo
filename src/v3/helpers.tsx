import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import tl from './timeline.json';
import {easeIn, easeOut, FONT, GOLD_GRADIENT} from '../theme';

export const FPS = tl.fps;
export const T = (s: number) => Math.round(s * FPS);
export const TOTAL = T(tl.total);
export type SceneId = keyof typeof tl.scenes;
export const S = (id: SceneId) => ({from: T(tl.scenes[id][0]), to: T(tl.scenes[id][1])});
export const E = (id: keyof typeof tl.events) => T(tl.events[id]);
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** 0→1 over [a, a+len] with ease-out. */
export const ramp = (f: number, a: number, len = 12) => interpolate(f, [a, a + len], [0, 1], {easing: easeOut, ...clamp});

/**
 * Global-frame scene wrapper with the same cinematic cross-zoom as the other ads:
 * punches in from a blurred zoom, exits by zooming past camera (16-frame overlap).
 */
export const Shell: React.FC<{from: number; to: number; first?: boolean; last?: boolean; children: React.ReactNode}> = ({
  from,
  to,
  first,
  last,
  children,
}) => {
  const f = useCurrentFrame();
  const O = 8;
  if (f < from - (first ? 0 : O) || f > to + (last ? 0 : O)) return null;
  const enter = first ? 1 : interpolate(f, [from - O, from + O], [0, 1], {easing: easeOut, ...clamp});
  const exit = last ? 0 : interpolate(f, [to - O, to + O], [0, 1], {easing: easeIn, ...clamp});
  const scale = (0.84 + 0.16 * enter) * (1 + exit * 0.4);
  const blur = (1 - enter) * 22 + exit * 28;
  return (
    <AbsoluteFill style={{transform: `scale(${scale})`, filter: blur > 0.2 ? `blur(${blur}px)` : undefined, opacity: Math.min(enter, 1 - exit)}}>
      {children}
    </AbsoluteFill>
  );
};

/** Gold-bordered dark pill used for tags, chips and toasts. */
export const Pill: React.FC<{children: React.ReactNode; p?: number; gold?: boolean; size?: number; style?: React.CSSProperties}> = ({
  children,
  p = 1,
  gold = false,
  size = 44,
  style,
}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 14,
      direction: 'rtl',
      whiteSpace: 'nowrap',
      padding: `${size * 0.22}px ${size * 0.7}px ${size * 0.34}px`,
      borderRadius: 999,
      fontFamily: FONT,
      fontWeight: 800,
      fontSize: size,
      ...(gold
        ? {background: GOLD_GRADIENT, color: '#140d02', boxShadow: '0 0 40px rgba(242,182,48,0.6)'}
        : {background: 'rgba(14,12,8,0.88)', color: '#FFE08A', border: '3px solid #F2B630', boxShadow: '0 10px 40px rgba(0,0,0,0.6), 0 0 26px rgba(242,182,48,0.35)'}),
      opacity: p,
      transform: `translateY(${(1 - p) * 30}px) scale(${0.85 + 0.15 * p})`,
      ...style,
    }}
  >
    {children}
  </div>
);

/** Finger tap: press dot + expanding gold ring. */
export const TapAt: React.FC<{x: number; y: number; at: number}> = ({x, y, at}) => {
  const f = useCurrentFrame();
  if (f < at - 10 || f > at + 24) return null;
  const press = interpolate(f - at, [-10, 0, 8], [0, 1, 0], clamp);
  const t = interpolate(f - at, [0, 22], [0, 1], clamp);
  return (
    <>
      <div style={{position: 'absolute', left: x - 42, top: y - 42, width: 84, height: 84, borderRadius: '50%', background: 'rgba(255,255,255,0.5)', border: '3px solid #fff', opacity: press, transform: `scale(${1 - press * 0.2})`}} />
      <div style={{position: 'absolute', left: x - 42, top: y - 42, width: 84, height: 84, borderRadius: '50%', border: '6px solid #FFE08A', opacity: (1 - t) * (f >= at ? 1 : 0), transform: `scale(${1 + t * 2.4})`}} />
    </>
  );
};
