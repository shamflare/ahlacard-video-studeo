import React from 'react';
import {AbsoluteFill, Audio, Img, random, Sequence, staticFile, useVideoConfig} from 'remotion';
import {Mascot, MascotActs} from '../v2/Mascot';
import {app, C, camAt, FONT, Full, io, Iris, lerp, Line, PH, Phone, pr, PW, Scroll, sp, Spot, Tap, useT} from '../v4/core';
import mouth from './mouth.json';
import tl from './timeline.json';

const A = tl.acts, V = tl.ev;
export const SYRIA_SECONDS = tl.total;
const top = (y: number): React.CSSProperties => ({position: 'absolute', left: 0, right: 0, top: y});
const SY = {name: 'سيريتل', c: '#D40D12', d: '#A3060A', f: '#fff', logo: 'syria/syriatel.png'};
const MT = {name: 'MTN', c: '#FFCB05', d: '#E0A900', f: C.ink, logo: 'syria/mtn.png'};
type Co = typeof SY;

/* the host: a fresh Cardo per act, acting in local time, lips from the voice track */
const Host: React.FC<{from: number; x: number; y: number; size: number; acts?: Partial<MascotActs>; flip?: boolean}> = ({from, x, y, size, acts, flip}) => {
  const {fps} = useVideoConfig();
  const m0 = Math.round(from * 30), F = (s: number) => Math.round((s - from) * 30);
  const a: MascotActs = {waveUntil: 0, celebrate: [99999, 99999], slams: [], ctaFrom: 99999, winkAt: 99999};
  if (acts) {
    if (acts.waveUntil !== undefined) a.waveUntil = F(acts.waveUntil);
    if (acts.celebrate) a.celebrate = [F(acts.celebrate[0]), F(acts.celebrate[1])];
    if (acts.slams) a.slams = acts.slams.map(F);
    if (acts.ctaFrom !== undefined) a.ctaFrom = F(acts.ctaFrom);
    if (acts.winkAt !== undefined) a.winkAt = F(acts.winkAt);
  }
  return (
    <Sequence from={Math.round(from * fps)} layout="none">
      <div style={{position: 'absolute', left: x, top: y, transform: flip ? 'scaleX(-1)' : undefined}}>
        <Mascot size={size} mouth={{open: mouth.open.slice(m0), wide: mouth.wide.slice(m0)}} acts={a} />
      </div>
    </Sequence>
  );
};
/* rotating game-show rays */
const Rays: React.FC<{c: string; o?: number; y?: number}> = ({c, o = 1, y = 760}) => {
  const t = useT();
  return <div style={{position: 'absolute', left: 540 - 1700, top: y - 1700, width: 3400, height: 3400, borderRadius: '50%', opacity: o, transform: `rotate(${t * 5}deg)`, background: `repeating-conic-gradient(${c} 0deg 10deg, transparent 10deg 20deg)`, maskImage: 'radial-gradient(circle, #000 0%, transparent 62%)', WebkitMaskImage: 'radial-gradient(circle, #000 0%, transparent 62%)'}} />;
};
const Badge: React.FC<{text: string; at: number; bg: string; fg: string; size?: number; rot?: number; until?: number}> = ({text, at, bg, fg, size = 58, rot = 0, until = 999}) => {
  const t = useT();
  const p = sp(t, at, 9, 13), q = pr(t, until, 0.3);
  if (t < at || q >= 1) return null;
  return <div style={{display: 'flex', justifyContent: 'center'}}><div style={{direction: 'rtl', background: bg, color: fg, fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1.5, padding: `${size * 0.16}px ${size * 0.85}px ${size * 0.3}px`, borderRadius: size * 0.62, whiteSpace: 'nowrap', transform: `scale(${p * (1 - q * 0.3)}) rotate(${rot + (1 - p) * -12}deg)`, opacity: 1 - q, boxShadow: '0 22px 50px rgba(0,0,0,0.28)'}}>{text}</div></div>;
};
const Confetti: React.FC<{at: number; cs: string[]}> = ({at, cs}) => {
  const t = useT() - at;
  if (t < 0 || t > 3.6) return null;
  return (
    <>
      {new Array(80).fill(0).map((_, i) => {
        const r = (k: string) => random(`cf${k}${i}`), side = i % 2 ? 1 : -1;
        const vx = side * (160 + r('x') * 620), vy = -(2150 + r('y') * 1500);
        const x = 540 - side * 460 * (0.7 + r('o') * 0.3) + vx * (1 - Math.exp(-1.5 * t)) / 1.5 * 1.35, y = 2020 + vy * (1 - Math.exp(-1.6 * t)) / 1.6 + 330 * t * t;
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: 16 + r('w') * 16, height: 26 + r('h') * 18, borderRadius: r('q') > 0.6 ? 20 : 4, background: cs[(i >> 1) % cs.length], opacity: t > 2.8 ? (3.6 - t) / 0.8 : 1, transform: `rotate(${r('a') * 360 + t * 300 * side}deg) scaleY(${Math.cos(t * (5 + r('s') * 6))})`}} />;
      })}
    </>
  );
};
const LogoTile: React.FC<{co: Co; size: number}> = ({co, size}) => (
  <div style={{width: size, height: size, borderRadius: size * 0.24, background: '#fff', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 26px 60px rgba(0,0,0,0.32)'}}>
    <Img src={staticFile(co.logo)} style={{width: '86%', height: '86%', objectFit: 'contain'}} />
  </div>
);

/* a real-looking SIM: stacked slices give it thickness, clipped corner, gold chip */
const SIMCLIP = 'polygon(0 6%, 1.6% 1.6%, 6% 0, 72% 0, 100% 21%, 100% 94%, 98.4% 98.4%, 94% 100%, 6% 100%, 1.6% 98.4%, 0 94%)';
const Sim: React.FC<{co: Co; w: number; ry: number; rx?: number; rz: number}> = ({co, w, ry, rx = 0, rz}) => {
  const h = w * 1.3;
  return (
    <div style={{width: w, height: h, position: 'relative', transformStyle: 'preserve-3d', transform: `rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`}}>
      {new Array(9).fill(0).map((_, i) => <div key={i} style={{position: 'absolute', inset: 0, clipPath: SIMCLIP, background: i ? co.d : co.c, filter: i ? 'brightness(0.72)' : undefined, transform: `translateZ(${-i * 2.6}px)`}} />)}
      <div style={{position: 'absolute', inset: 0, clipPath: SIMCLIP, background: `linear-gradient(150deg, ${co.c} 30%, ${co.d})`, transform: 'translateZ(1px)'}}>
        <div style={{position: 'absolute', left: w * 0.1, top: h * 0.09, width: w * 0.34, height: w * 0.34, borderRadius: w * 0.09, background: '#fff', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Img src={staticFile(co.logo)} style={{width: '88%', height: '88%', objectFit: 'contain'}} /></div>
        <svg viewBox="0 0 100 78" style={{position: 'absolute', left: w * 0.19, top: h * 0.45, width: w * 0.62, height: w * 0.484}}>
          <rect x={1} y={1} width={98} height={76} rx={13} fill="#F3CE72" stroke="#A87412" strokeWidth={2} />
          <path d="M1 26H34M1 52H34M66 26H99M66 52H99M34 1V77M66 1V77M34 39H66" stroke="#A87412" strokeWidth={2.4} fill="none" />
          <rect x={41} y={22} width={18} height={34} rx={6} fill="#FFE6A3" stroke="#A87412" strokeWidth={2} />
        </svg>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: h * 0.025, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: w * 0.155, lineHeight: 1.3, color: co.f}}>{co.name}</div>
        <div style={{position: 'absolute', inset: 0, background: `linear-gradient(${115 + ry}deg, transparent 36%, rgba(255,255,255,0.3) ${46 + ry * 0.6}%, transparent 58%)`}} />
      </div>
    </div>
  );
};

/* ═════ HOOK — the announcement ═════ */
const Hook: React.FC = () => {
  const t = useT();
  const d = V.drop, k = pr(t, d - 0.08, 0.55, io), hit = t >= d ? Math.exp(-(t - d) * 5) : 0;
  return (
    <AbsoluteFill style={{background: C.ink, transform: `translate(${Math.sin(t * 90) * hit * 16}px, ${Math.cos(t * 77) * hit * 16}px)`}}>
      <Rays c="rgba(255,255,255,0.05)" y={820} />
      <Iris at={d - 0.16} color={C.sun} y={1120} d={0.6}><Rays c="rgba(255,255,255,0.28)" y={1120} /></Iris>
      <div style={top(660)}><Badge text="جديد" at={V.new} bg={C.sun} fg={C.ink} size={150} rot={-5} until={V.title - 0.35} /></div>
      <div style={top(lerp(700, 170, k))}>
        <Line text="شحن الخطوط" size={128} color={t < d ? '#fff' : C.ink} at={V.title} />
        <Line text="السورية" size={188} color={t < d ? C.sun : C.ink} at={V.title + 0.45} style={{marginTop: -34}} />
      </div>
      {[MT, SY].map((co, i) => {
        const a = d + 0.02 + i * 0.12, p = sp(t, a, 5.5, 8);
        if (t < a) return null;
        return (
          <div key={co.name} style={{position: 'absolute', left: (i ? 550 : 90), top: 745, perspective: 1500, transform: `translate(${(1 - p) * (i ? 900 : -900)}px, ${(1 - p) * 700 + Math.sin(t * 1.9 + i * 2) * 16}px)`, filter: 'drop-shadow(0 50px 50px rgba(0,0,0,0.32))'}}>
            <Sim co={co} w={440} ry={(1 - p) * (i ? 320 : -320) + Math.sin(t * 1.3 + i) * 15} rx={5} rz={i ? 7 : -7} />
          </div>
        );
      })}
      <div style={top(1475)}><Badge text="وصلت إلى أهلا كارد!" at={d + 0.65} bg={C.ink} fg="#fff" size={84} rot={-2} /></div>
      <Confetti at={d} cs={[SY.c, '#fff', C.ink, C.green]} />
    </AbsoluteFill>
  );
};

/* ═════ where to find it ═════ */
const Tab: React.FC = () => {
  const t = useT();
  const cam = camAt(t, [
    {t: 0, x: 206, y: 446, ty: 2050, s: 0.95, rx: 22, ry: -32, rz: 8},
    {t: A.tab + 0.1, x: 206, y: 446, ty: 1250, s: 1, rx: 5, ry: -12, rz: 1, d: 1.4},
    {t: V.tabTap - 1.2, x: 206, y: 205, ty: 1040, s: 1.62, rx: 4, ry: 7, d: 1.2},
    {t: V.tabTap + 0.9, x: 206, y: 225, ty: 1050, s: 1.72, rx: 2, ry: -4, d: 1.6},
  ]);
  return (
    <>
      <div style={top(186)}><Line text="من قسم الموبايل" size={98} at={A.tab + 0.45} until={V.tabTap - 0.1} /></div>
      <div style={top(176)}><Line text="رقم سوري" size={178} at={V.tabTap + 0.35} /></div>
      <Phone cam={cam}>
        <Full n="syria/tr" />{t >= V.tabTap + 0.06 ? <Full n="syria/sy-0" o={pr(t, V.tabTap + 0.06, 0.2)} /> : null}
        <Spot r={[206, 142, 95, 40]} p={pr(t, V.tabTap - 0.75, 0.35) * (1 - pr(t, V.tabTap + 0.6, 0.3))} color={C.green} dim={0.2} />
        <Tap x={253} y={162} at={V.tabTap} />
      </Phone>
    </>
  );
};

/* ═════ one smooth top-up: type → choose → charge ═════ */
type Ev = {type: number; packs: number; scroll: number; card: number; sheet: number; ok: number};
const Demo: React.FC<{co: Co; tag: 'a' | 'b'; from: number; n: number; to: number; ev: Ev; last: string; dir: number}> = ({co, tag, from, n, to, ev, last, dir}) => {
  const t = useT();
  const k = Math.max(0, Math.min(10, Math.floor((t - ev.type) / V.typeStep) + 1));
  const y = lerp(0, to, pr(t, ev.scroll, ev.card - ev.scroll - 0.75, io)), p = pr(t, ev.sheet, 0.6), cnt = Math.round(lerp(0, n, pr(t, ev.packs + 0.1, 1.0)));
  const cam = camAt(t, [
    {t: 0, x: 206, y: 446, ty: 2050, s: 0.95, rx: 20, ry: 30 * dir, rz: -7 * dir},
    {t: from + 0.05, x: 206, y: 446, ty: 1290, s: 1, rx: 5, ry: 13 * dir, rz: -dir, d: 1.1},
    {t: ev.type - 0.6, x: 206, y: 300, ty: 1130, s: 1.6, rx: 4, ry: -6 * dir, d: 1.0},
    {t: ev.packs - 0.35, x: 206, y: 446, ty: 1300, s: 1.02, rx: 5, ry: -12 * dir, rz: dir, d: 1.0},
    {t: ev.card - 0.9, x: 220, y: 490, ty: 1230, s: 1.2, rx: 3, ry: 6 * dir, d: 1.0},
    {t: ev.sheet + 0.1, x: 206, y: 655, ty: 1270, s: 1.5, rx: 3, ry: -4 * dir, d: 1.1},
  ]);
  const sheetHead = t >= ev.sheet;
  return (
    <>
      <Rays c={co.name === 'MTN' ? 'rgba(255,255,255,0.26)' : 'rgba(255,255,255,0.08)'} y={1100} />
      <div style={{...top(150), display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 34, direction: 'rtl', opacity: 1 - pr(t, ev.type - 0.7, 0.3)}}>
        <div style={{transform: `scale(${sp(t, from + 0.4, 8, 12)})`}}><LogoTile co={co} size={210} /></div>
        <Line text={co.name} size={168} color={co.f} at={from + 0.45} />
      </div>
      <div style={top(176)}><Line text="اكتب الرقم" size={158} color={co.f} at={ev.type - 0.35} until={ev.packs - 0.5} /></div>
      <div style={top(120)}><Line text="اختر الباقة" size={146} color={co.f} at={ev.packs - 0.1} until={ev.sheet - 0.35} /></div>
      {t >= ev.packs && t < ev.sheet + 0.2 ? <div style={{...top(350), display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 16, direction: 'rtl', fontFamily: FONT, fontWeight: 800, fontSize: 80, color: co.f, transform: `scale(${sp(t, ev.packs + 0.1, 9, 13)})`, opacity: 1 - pr(t, ev.sheet - 0.35, 0.3)}}><span style={{fontWeight: 900, fontVariantNumeric: 'tabular-nums'}}>{cnt}</span>باقة</div> : null}
      <Phone cam={cam}>
        {k >= 10 ? <Scroll tall={`syria/${tag}-tall`} tallH={2600} bar={`syria/${tag}-10`} y={y} /> : <Full n={k === 0 ? 'syria/sy-0' : `syria/${tag}-${k}`} />}
        <Tap x={263} y={524} at={ev.card} />
        {p > 0 ? (
          <>
            <div style={{position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.58)', opacity: p}} />
            <div style={{position: 'absolute', left: 0, right: 0, top: 407 + (1 - p) * 500, height: PH - 407, overflow: 'hidden', borderRadius: '22px 22px 0 0'}}><Img src={app(`syria/${tag}-sheet`)} style={{position: 'absolute', top: -407, left: 0, width: PW, height: PH}} /></div>
          </>
        ) : null}
        <Spot r={[12, 829, 388, 50]} p={pr(t, ev.ok - 0.85, 0.35)} color="#fff" dim={0.12} />
        <Tap x={206} y={854} at={ev.ok} />
      </Phone>
      {sheetHead ? <div style={top(225)}><Badge text={last} at={ev.sheet + 0.45} bg={co.name === 'MTN' ? C.ink : '#fff'} fg={co.name === 'MTN' ? '#fff' : SY.c} size={128} rot={-2 * dir} /></div> : null}
    </>
  );
};

/* ═════ recap ═════ */
const STEPS = ['اكتب الرقم', 'اختر الباقة', 'اشحن'];
const Steps: React.FC = () => {
  const t = useT();
  return (
    <>
      <Rays c="rgba(255,255,255,0.08)" y={960} />
      <div style={top(190)}><Line text="سلسة وسهلة" size={132} color="#fff" at={A.steps + 0.4} /></div>
      {STEPS.map((x, i) => {
        const p = sp(t, V.st[i], 7.5, 11), c = sp(t, V.st[i] + 0.4, 10, 14);
        return (
          <div key={x} style={{position: 'absolute', left: 70, right: 70, top: 520 + i * 310, height: 260, borderRadius: 74, background: '#fff', display: 'flex', direction: 'rtl', alignItems: 'center', gap: 36, padding: '0 42px', transform: `translateX(${(1 - p) * (i % 2 ? -1250 : 1250)}px) rotate(${(1 - p) * (i % 2 ? -7 : 7)}deg)`, boxShadow: '0 36px 80px rgba(0,0,0,0.26)'}}>
            <div style={{width: 168, height: 168, borderRadius: 54, background: C.sun, color: C.ink, fontFamily: FONT, fontWeight: 900, fontSize: 112, lineHeight: '158px', textAlign: 'center', flexShrink: 0}}>{i + 1}</div>
            <div style={{flex: 1, fontFamily: FONT, fontWeight: 900, fontSize: 82, color: C.ink, whiteSpace: 'nowrap', lineHeight: 1.4}}>{x}</div>
            <svg viewBox="0 0 24 24" width={100} height={100} style={{transform: `scale(${c})`, flexShrink: 0}}><circle cx={12} cy={12} r={12} fill={C.green} /><path d="M6.5 12.4l3.7 3.7 7.3-7.6" stroke="#fff" strokeWidth={2.8} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
        );
      })}
      <Host from={A.steps + 0.7} x={395} y={1480} size={290} acts={{waveUntil: V.st[0], celebrate: [V.st[2] + 0.3, 999], slams: [V.st[0] + 0.1, V.st[1] + 0.1, V.st[2] + 0.3]}} />
    </>
  );
};

const End: React.FC = () => {
  const t = useT(), L = sp(t, V.logo, 6.5, 10), url = sp(t, V.url, 8, 12), sh = lerp(-30, 135, pr(t, V.logo + 0.5, 0.9, io));
  return (
    <>
      {[SY.c, MT.c, C.green].map((c, i) => {
        const p = pr(t, V.logo - 0.05 + i * 0.09, 1.2);
        return <div key={c} style={{position: 'absolute', left: 540 - 1000 * p, top: 520 - 1000 * p, width: 2000 * p, height: 2000 * p, borderRadius: '50%', border: `${(1 - p) * 120}px solid ${c}`, boxSizing: 'border-box'}} />;
      })}
      <div style={{position: 'absolute', left: 540 - 340, top: 260, width: 680, transform: `scale(${L})`}}>
        <div style={{position: 'absolute', inset: '-90px -110px', background: 'radial-gradient(closest-side, rgba(242,182,48,0.34), transparent)'}} />
        <Img src={staticFile('brand/logo.png')} style={{width: 680, display: 'block', position: 'relative', filter: 'drop-shadow(0 0 3px rgba(255,214,120,0.9))'}} />
        <div style={{position: 'absolute', inset: 0, background: `linear-gradient(115deg, transparent ${sh - 11}%, rgba(255,255,255,0.9) ${sh}%, transparent ${sh + 11}%)`, WebkitMaskImage: `url(${staticFile('brand/logo.png')})`, WebkitMaskSize: '100% 100%'}} />
      </div>
      <div style={top(740)}><Line text="خطوط تركية وسورية" size={92} color="#fff" at={V.both} /></div>
      <div style={top(880)}><Line text="في مكان واحد" size={92} color={C.sun} at={V.both + 0.4} /></div>
      <div style={{...top(1120), display: 'flex', justifyContent: 'center'}}><div style={{background: C.sun, color: C.ink, fontFamily: FONT, fontWeight: 900, fontSize: 96, padding: '22px 74px 34px', borderRadius: 999, transform: `scale(${url * (1 + Math.max(0, Math.sin((t - V.url - 0.7) * 5.2)) * 0.025)})`}}>ahlacard.com</div></div>
      <Host from={V.logo + 0.5} x={372} y={1370} size={330} acts={{waveUntil: 999, winkAt: tl.total - 1.4}} />
    </>
  );
};

const Grain: React.FC = () => {
  const k = Math.floor(useT() * 12);
  return <div style={{position: 'absolute', inset: -200, backgroundImage: `url(${staticFile('app/grain.png')})`, backgroundPosition: `${random(`a${k}`) * 256}px ${random(`b${k}`) * 256}px`, opacity: 0.08, mixBlendMode: 'overlay'}} />;
};
export const SyriaAd: React.FC<{audio?: string}> = ({audio}) => {
  const t = useT(), on = (a: number, b: number) => t >= a && t < b + 1;
  return (
    <AbsoluteFill style={{background: C.ink, overflow: 'hidden'}}>
      {on(0, A.tab) ? <Hook /> : null}
      {on(A.tab, A.sy) ? <Iris at={A.tab} color={C.paper} y={1000}><Tab /></Iris> : null}
      {on(A.sy, A.mt) ? <Iris at={A.sy} color={SY.c} y={1000}><Demo co={SY} tag="a" from={A.sy} n={48} to={1341} last="واشحن!" dir={-1} ev={{type: V.syType, packs: V.syPacks, scroll: V.syScroll, card: V.syCard, sheet: V.sySheet, ok: V.syOk}} /></Iris> : null}
      {on(A.mt, A.steps) ? <Iris at={A.mt} color={MT.c} y={1670}><Demo co={MT} tag="b" from={A.mt} n={51} to={463} last="بكل سهولة" dir={1} ev={{type: V.mtType, packs: V.mtPacks, scroll: V.mtScroll, card: V.mtCard, sheet: V.mtSheet, ok: V.mtOk}} /></Iris> : null}
      {on(A.steps, A.end) ? <Iris at={A.steps} color={C.green} y={1670}><Steps /></Iris> : null}
      {t >= A.end ? <Iris at={A.end} color={C.ink} y={1000}><End /></Iris> : null}
      <Grain />
      {audio ? <Audio src={staticFile(audio)} /> : null}
    </AbsoluteFill>
  );
};
