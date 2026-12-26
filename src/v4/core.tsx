import React from 'react';
import {continueRender, delayRender, Easing, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import tl from './timeline.json';

/* everything is written in SECONDS, so the film can be re-timed to a voice-over and rendered at any fps */
export const A = tl.acts;
export const V = tl.ev;
export const TOTAL_S = tl.total;
export const useT = () => useCurrentFrame() / useVideoConfig().fps;

const h = delayRender('Alexandria');
const ff = new FontFace('Alexandria', `url(${staticFile('fonts/Alexandria.ttf')}) format('truetype')`, {weight: '100 900'});
ff.load().then(() => {(document.fonts as unknown as {add: (f: FontFace) => void}).add(ff); continueRender(h);}).catch(() => continueRender(h));
export const FONT = "'Alexandria', sans-serif";
export const C = {ink: '#0D1015', paper: '#F5EFE3', sun: '#FFB300', blue: '#0B45E0', sky: '#7FC0FF', green: '#12A150', gold: '#F2B630', white: '#fff'};

export const out = Easing.bezier(0.16, 1, 0.3, 1);
export const io = Easing.bezier(0.72, 0, 0.18, 1);
const cl = (x: number) => Math.max(0, Math.min(1, x));
/** eased progress starting at a, lasting d seconds */
export const pr = (t: number, a: number, d = 0.6, e: (x: number) => number = out) => e(cl((t - a) / d));
/** springy 0→1 with a little overshoot */
export const sp = (t: number, a: number, k = 9, w = 13) => {const x = t - a; return x <= 0 ? 0 : 1 - Math.exp(-k * x) * Math.cos(w * x);};
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

/* ── kinetic type: whole words rise out of a mask (Arabic joins stay intact) ── */
export const Line: React.FC<{text: string; size: number; at: number; until?: number; color?: string; weight?: number; stagger?: number; fast?: boolean; style?: React.CSSProperties}> = ({
  text, size, at, until = 999, color = C.ink, weight = 900, stagger = 0.07, fast = false, style,
}) => {
  const t = useT();
  if (t < at - 0.05 || t > until + 0.6) return null;
  return (
    <div style={{direction: 'rtl', display: 'flex', justifyContent: 'center', gap: size * 0.26, fontFamily: FONT, fontWeight: weight, fontSize: size, lineHeight: 1.5, color, whiteSpace: 'nowrap', letterSpacing: 0, ...style}}>
      {text.split(' ').map((w, i) => {
        const p = pr(t, at + i * stagger, fast ? 0.45 : 0.85);
        const q = pr(t, until + i * 0.02, fast ? 0.16 : 0.32, Easing.in(Easing.quad));
        return (
          <span key={i} style={{display: 'inline-block', overflow: 'hidden', padding: '0.14em 0.08em 0.34em', margin: '-0.14em -0.08em -0.34em'}}>
            <span style={{display: 'inline-block', transform: `translateY(${(1 - p) * 135 - q * 135}%) rotate(${(1 - p) * 7}deg)`, transformOrigin: '100% 100%'}}>{w}</span>
          </span>
        );
      })}
    </div>
  );
};

/* ── the phone: real CSS-3D body with thickness; children live in a 412×892 screen space ── */
export const PW = 412, PH = 892, K = 560 / 412;
export type Cam = {t: number; x: number; y: number; tx?: number; ty?: number; s: number; rx?: number; ry?: number; rz?: number; d?: number};
export const camAt = (t: number, keys: Cam[]) => {
  const full = (c: Cam) => ({x: c.x, y: c.y, tx: c.tx ?? 540, ty: c.ty ?? 1180, s: c.s, rx: c.rx ?? 0, ry: c.ry ?? 0, rz: c.rz ?? 0});
  let cur = full(keys[0]);
  for (let i = 1; i < keys.length; i++) {
    const p = pr(t, keys[i].t, keys[i].d ?? 0.8, io);
    if (p <= 0) break;
    const n = full(keys[i]);
    (Object.keys(cur) as (keyof typeof cur)[]).forEach((k) => {cur = {...cur, [k]: lerp(cur[k], n[k], p)};});
  }
  return cur;
};
const EDGE = 'linear-gradient(100deg,#8d9096 0%,#f3f4f6 8%,#6d7076 20%,#c9ccd1 50%,#5d6066 80%,#eceef0 93%,#7d8086 100%)';
export const Phone: React.FC<{cam: ReturnType<typeof camAt>; children: React.ReactNode; over?: React.ReactNode; float?: number}> = ({cam, children, over, float = 1}) => {
  const t = useT();
  const w = PW * K, hh = PH * K, pad = 15, W = w + pad * 2, H = hh + pad * 2, R = 84;
  const px = cam.tx - cam.s * K * (cam.x - PW / 2), py = cam.ty - cam.s * K * (cam.y - PH / 2);
  const rx = cam.rx + Math.sin(t * 1.3) * 1.6 * float, ry = cam.ry + Math.sin(t * 0.9 + 1) * 2.4 * float;
  return (
    <div style={{position: 'absolute', inset: 0, perspective: 2600, perspectiveOrigin: '50% 55%'}}>
      <div style={{position: 'absolute', left: px - W / 2, top: py - H / 2 + Math.sin(t * 1.7) * 7 * float, width: W, height: H, transformStyle: 'preserve-3d', transform: `scale(${cam.s}) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${cam.rz}deg)`}}>
        {/* soft contact shadow */}
        <div style={{position: 'absolute', inset: 10, borderRadius: R, transform: 'translateZ(-120px) translate(34px, 70px)', boxShadow: '0 0 110px 34px rgba(0,0,0,0.34)', background: 'rgba(0,0,0,0.3)'}} />
        {/* body thickness: stacked slices */}
        {new Array(13).fill(0).map((_, i) => (
          <div key={i} style={{position: 'absolute', inset: i === 0 || i === 12 ? 1.5 : 0, borderRadius: R, background: i === 12 ? '#2a2c31' : EDGE, transform: `translateZ(${-i * 3.2}px)`}} />
        ))}
        {/* front glass */}
        <div style={{position: 'absolute', inset: 4, borderRadius: R - 4, background: '#050608', transform: 'translateZ(0.6px)'}} />
        <div style={{position: 'absolute', left: pad, top: pad, width: w, height: hh, borderRadius: R - pad, overflow: 'hidden', transform: 'translateZ(1.2px)', background: '#fff'}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: PW, height: PH, transform: `scale(${K})`, transformOrigin: '0 0'}}>{children}</div>
          <div style={{position: 'absolute', inset: 0, background: `linear-gradient(${112 + ry}deg, transparent 38%, rgba(255,255,255,0.13) ${47 + ry * 0.8}%, transparent 57%)`, pointerEvents: 'none'}} />
        </div>
        {over ? <div style={{position: 'absolute', left: pad, top: pad, width: PW, height: PH, transform: `translateZ(2px) scale(${K})`, transformOrigin: '0 0', transformStyle: 'preserve-3d'}}>{over}</div> : null}
      </div>
    </div>
  );
};

/* ── app screens ── */
export const app = (n: string) => staticFile(n.includes('/') ? `${n}.jpg` : `app/${n}.jpg`);
export const Full: React.FC<{n: string; o?: number; x?: number}> = ({n, o = 1, x = 0}) => (o <= 0 ? null : <Img src={app(n)} style={{position: 'absolute', left: 0, top: 0, width: PW, height: PH, opacity: o, transform: `translateX(${x}px)`}} />);
/** smooth scroll of a tall capture, with the app's fixed header and bottom bar on top */
export const Scroll: React.FC<{tall: string; tallH: number; bar: string; y: number}> = ({tall, tallH, bar, y}) => (
  <>
    <Img src={app(tall)} style={{position: 'absolute', left: 0, top: -y, width: PW, height: tallH}} />
    <div style={{position: 'absolute', left: 0, top: 0, width: PW, height: 82, overflow: 'hidden'}}><Img src={app(bar)} style={{width: PW, height: PH, display: 'block'}} /></div>
    <div style={{position: 'absolute', left: 0, bottom: 0, width: PW, height: 60, overflow: 'hidden'}}><Img src={app(bar)} style={{width: PW, height: PH, display: 'block', marginTop: -(PH - 60)}} /></div>
  </>
);
export const Tap: React.FC<{x: number; y: number; at: number}> = ({x, y, at}) => {
  const t = useT();
  if (t < at - 0.4 || t > at + 0.55) return null;
  const inn = pr(t, at - 0.4, 0.34), press = t < at ? pr(t, at - 0.1, 0.1) : 1 - pr(t, at, 0.22), r = pr(t, at, 0.5);
  return (
    <>
      <div style={{position: 'absolute', left: x - 23, top: y - 23, width: 46, height: 46, borderRadius: 23, background: 'rgba(13,16,21,0.42)', border: '2.5px solid rgba(255,255,255,0.95)', boxShadow: '0 6px 16px rgba(0,0,0,0.35)', opacity: inn * (1 - pr(t, at + 0.2, 0.25)), transform: `translate(${(1 - inn) * 46}px, ${(1 - inn) * 80}px) scale(${1 - press * 0.26})`}} />
      {t >= at ? <div style={{position: 'absolute', left: x - 23, top: y - 23, width: 46, height: 46, borderRadius: 23, border: '3px solid #fff', opacity: 1 - r, transform: `scale(${1 + r * 2.2})`}} /> : null}
    </>
  );
};
/** spotlight on a real UI row: dims everything else inside the screen */
export const Spot: React.FC<{r: [number, number, number, number]; p: number; color?: string; dim?: number}> = ({r, p, color = C.sun, dim = 0.5}) => (p <= 0.01 ? null : (
  <div style={{position: 'absolute', left: r[0], top: r[1], width: r[2], height: r[3], borderRadius: 13, border: `3px solid ${color}`, boxShadow: `0 0 0 1200px rgba(8,10,14,${dim * p}), 0 0 24px ${color}`, opacity: Math.min(1, p * 1.5), transform: `scale(${1.12 - 0.12 * p})`}} />
));
/** colour field that opens as a circle from a point — the transition between acts */
export const Iris: React.FC<{at: number; color: string; x?: number; y?: number; d?: number; children?: React.ReactNode}> = ({at, color, x = 540, y = 1180, d = 0.95, children}) => {
  const t = useT();
  if (t < at) return null;
  const p = pr(t, at, d, io);
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden', isolation: 'isolate', background: color, clipPath: p >= 1 ? undefined : `circle(${p * 1750}px at ${x}px ${y}px)`}}>{children}</div>;
};
