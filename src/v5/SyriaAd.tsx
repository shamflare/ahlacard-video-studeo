import React from 'react';
import {AbsoluteFill, Audio, Img, random, Sequence, staticFile, useVideoConfig} from 'remotion';
import {Mascot, MascotActs} from '../v2/Mascot';
import {app, C, Cam, camAt, FONT, Full, io, Iris, lerp, Line, PH, Phone, pr, PW, Scroll, sp, Spot, Tap, useT} from '../v4/core';
import mouth from './mouth.json';
import tl from './timeline.json';

const A = tl.acts, V = tl.ev;
export const SYRIA_SECONDS = tl.total;
const EMOJI = "'Noto Color Emoji'";
const top = (y: number): React.CSSProperties => ({position: 'absolute', left: 0, right: 0, top: y});
const SY = {name: 'سيريتل', c: '#D40D12', d: '#A3060A', f: '#fff', logo: 'syria/syriatel.png'};
const MT = {name: 'MTN', c: '#FFCB05', d: '#E0A900', f: C.ink, logo: 'syria/mtn.png'};
type Co = typeof SY;

/* the quiz host: a fresh Cardo per act, acting in local time, lips from the voice track */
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

/* ═════ HOOK — a challenge thrown at the viewer ═════ */
const Hook: React.FC = () => {
  const t = useT();
  const p = sp(t, V.panels, 6, 9), up = pr(t, V.panels - 0.1, 0.6, io), band = pr(t, V.ask - 0.35, 0.6, io);
  const vs = sp(t, V.panels + 0.35, 9, 13) * (1 - band), shake = Math.max(0, 1 - Math.abs(t - V.panels - 0.32) / 0.3) * 14;
  const bob = Math.sin(t * 2.4) * 10;
  return (
    <AbsoluteFill style={{background: C.ink, transform: `translate(${Math.sin(t * 90) * shake}px, ${Math.cos(t * 77) * shake}px)`}}>
      <Rays c="rgba(255,255,255,0.05)" y={900} />
      <div style={{...top(620), opacity: 1 - up, transform: `scale(${1 + up * 0.4})`}}>
        <Line text="تحدٍّ سريع" size={196} color={C.sun} at={V.title} />
        <div style={{height: 10}} /><Line text="جاهز؟" size={110} color="#fff" weight={800} at={V.title + 0.6} />
      </div>
      {[SY, MT].map((co, i) => (
        <div key={co.name} style={{position: 'absolute', inset: 0, background: `linear-gradient(${i ? 0 : 180}deg, ${co.c}, ${co.d})`, clipPath: i ? `polygon(0 ${1040 + band * 205}px, 100% ${880 + band * 205}px, 100% 100%, 0 100%)` : `polygon(0 0, 100% 0, 100% ${880 - band * 205}px, 0 ${1040 - band * 205}px)`, transform: `translateX(${(1 - p) * (i ? -1150 : 1150)}px)`}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: (i ? 1235 : 215) + (i ? band * 105 : -band * 85), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, transform: `translateY(${(i ? -1 : 1) * bob}px)`}}>
            <LogoTile co={co} size={330} />
            <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 118, color: co.f, lineHeight: 1.45}}>{co.name}</div>
          </div>
        </div>
      ))}
      <div style={{position: 'absolute', left: 540 - 120, top: 960 - 120, width: 240, height: 240, borderRadius: 120, background: C.ink, color: '#fff', fontFamily: FONT, fontWeight: 900, fontSize: 100, lineHeight: '232px', textAlign: 'center', transform: `scale(${vs}) rotate(${-8 + (1 - vs) * 60}deg)`}}>VS</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 795, height: 330, display: 'flex', flexDirection: 'column', justifyContent: 'center', opacity: band}}>
        <Line text="هل تعرف الشركة" size={100} color="#fff" at={V.ask} />
        <Line text="من أول 3 أرقام؟" size={100} color={C.sun} at={V.ask + 0.35} />
      </div>
    </AbsoluteFill>
  );
};

/* ═════ the new tab ═════ */
const Tab: React.FC = () => {
  const t = useT();
  const cam = camAt(t, [
    {t: 0, x: 206, y: 446, ty: 2050, s: 0.95, rx: 22, ry: -32, rz: 8},
    {t: A.tab + 0.1, x: 206, y: 446, ty: 1250, s: 1, rx: 5, ry: -12, rz: 1, d: 1.4},
    {t: V.tabTap - 1.15, x: 206, y: 205, ty: 1040, s: 1.66, rx: 4, ry: 7, d: 1.1},
    {t: V.tabTap + 1.0, x: 206, y: 230, ty: 1050, s: 1.78, rx: 2, ry: -4, d: 1.6},
  ]);
  const on = t >= V.tabTap + 0.06;
  return (
    <>
      <div style={top(170)}><Line text="جديد في أهلا كارد" size={104} at={A.tab + 0.45} until={V.tabTap - 0.2} /></div>
      <div style={top(330)}><Line text="قسم الموبايل" size={66} weight={700} at={A.tab + 0.75} until={V.tabTap - 0.3} /></div>
      <div style={top(176)}><Line text="رقم سوري" size={178} at={V.tabTap + 0.25} /></div>
      <Phone cam={cam}>
        <Full n="syria/tr" />{on ? <Full n="syria/sy-0" o={pr(t, V.tabTap + 0.06, 0.2)} /> : null}
        <Spot r={[206, 142, 95, 40]} p={pr(t, V.tabTap - 0.75, 0.35) * (1 - pr(t, V.tabTap + 0.5, 0.3))} color={C.green} dim={0.3} />
        <Tap x={253} y={162} at={V.tabTap} />
      </Phone>
      <div style={top(1530)}><Badge text="سيريتل + MTN" at={V.tabTap + 0.9} bg={C.ink} fg="#fff" size={74} rot={-3} /></div>
    </>
  );
};

/* ═════ question screen: digits, two answers, 3-2-1 ═════ */
const Quiz: React.FC<{n: string; round: string; from: number; dig: number; c: number; end: number}> = ({n, round, from, dig, c, end}) => {
  const t = useT();
  const k = (t - c) / V.count, left = 3 - Math.floor(k), f = k - Math.floor(k), live = k >= 0 && k < 3;
  const beat = live ? Math.exp(-f * 7) : 0;
  return (
    <>
      <Rays c="rgba(255,255,255,0.055)" y={560} />
      <div style={top(120)}><Badge text={round} at={from + 0.35} bg="#fff" fg={C.ink} size={56} /></div>
      <div style={{...top(300), display: 'flex', justifyContent: 'center', gap: 26, direction: 'ltr', perspective: 1400}}>
        {n.split('').map((d, i) => {
          const p = sp(t, dig + i * 0.3, 7, 10);
          return <div key={i} style={{width: 262, height: 340, borderRadius: 52, background: '#fff', color: C.ink, fontFamily: FONT, fontWeight: 900, fontSize: 250, lineHeight: '322px', textAlign: 'center', transform: `rotateX(${(1 - p) * 95}deg) translateY(${Math.sin(t * 2.2 + i) * 6}px)`, opacity: t < dig + i * 0.3 ? 0 : 1, boxShadow: '0 40px 80px rgba(0,0,0,0.45), inset 0 -10px 0 rgba(0,0,0,0.08)'}}>{d}</div>;
        })}
      </div>
      <div style={top(700)}><Line text="خمّن الشركة!" size={96} color={C.sun} at={dig + 0.95} /></div>
      <div style={{...top(900), display: 'flex', justifyContent: 'center', gap: 34, direction: 'rtl'}}>
        {[SY, MT].map((co, i) => {
          const p = sp(t, dig + 1.15 + i * 0.18, 8, 12), hot = live && Math.floor(k * 2) % 2 === i ? 1 : 0;
          return (
            <div key={co.name} style={{width: 474, height: 330, borderRadius: 60, background: co.c, color: co.f, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, transform: `translateY(${(1 - p) * 1150}px) scale(${1 + hot * 0.045}) rotate(${hot * (i ? 1.6 : -1.6)}deg)`, boxShadow: `0 30px 70px rgba(0,0,0,0.4), 0 0 0 ${hot * 12}px rgba(255,255,255,0.95)`}}>
              <LogoTile co={co} size={150} />
              <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 84, lineHeight: 1.4}}>{co.name}</div>
            </div>
          );
        })}
      </div>
      {live || (k >= 3 && t < end + 1) ? (
        <div style={{position: 'absolute', left: 540 - 180, top: 1330, width: 360, height: 360, transform: `scale(${1 + beat * 0.16})`}}>
          <svg viewBox="0 0 100 100" width={360} height={360} style={{position: 'absolute', transform: 'rotate(-90deg)'}}>
            <circle cx={50} cy={50} r={44} fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.18)" strokeWidth={8} />
            <circle cx={50} cy={50} r={44} fill="none" stroke={C.sun} strokeWidth={8} strokeLinecap="round" strokeDasharray={276.5} strokeDashoffset={276.5 * Math.min(1, k / 3)} />
          </svg>
          <div style={{position: 'absolute', inset: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 210, lineHeight: '342px', color: '#fff', opacity: live ? 1 : 0}}>{left}</div>
        </div>
      ) : null}
      <Host from={dig + 1.2} x={30} y={1500} size={270} acts={{waveUntil: dig + 2.3}} />
    </>
  );
};

/* ═════ the site answers — on the third digit ═════ */
const Answer: React.FC<{co: Co; tag: 'a' | 'b'; from: number; digs: number[]; rest: number; packs: number; n: number; scrollAt: number; scrollTo: number; children?: (t: number) => React.ReactNode; cams?: Cam[]; until?: number}> = ({co, tag, from, digs, rest, packs, n, scrollAt, scrollTo, children, cams = [], until}) => {
  const t = useT();
  const hit = digs[2];
  const k = t < digs[0] ? 0 : t < digs[1] ? 1 : t < digs[2] ? 2 : t < rest ? 3 : Math.min(10, 4 + Math.floor((t - rest) / V.restStep));
  const y = lerp(0, scrollTo, pr(t, scrollAt, 2.7, io));
  const tension = t > digs[1] && t < hit ? (t - digs[1]) / (hit - digs[1]) : 0;
  const cam = camAt(t, [
    {t: 0, x: 206, y: 225, ty: 1500, s: 1.5, rx: 14, ry: 16, rz: -4},
    {t: from + 0.05, x: 206, y: 226, ty: 960, s: 1.86, rx: 3, ry: 5, d: 0.9},
    {t: digs[1] + 0.05, x: 190, y: 226, ty: 960, s: 2.12, rx: 1, ry: -3, d: hit - digs[1] - 0.1},
    {t: hit, x: 206, y: 446, ty: 1300, s: 1, rx: 5, ry: -13, rz: 1.5, d: 0.75},
    {t: rest - 0.1, x: 206, y: 446, ty: 1290, s: 1.04, rx: 3, ry: 10, rz: -1, d: 1.8},
    ...cams,
  ]);
  const boom = t >= hit ? Math.exp(-(t - hit) * 6) : 0, cnt = Math.round(lerp(0, n, pr(t, packs + 0.15, 1.1)));
  return (
    <>
      <Iris at={hit - 0.16} color={co.c} x={840} y={960} d={0.6}><Rays c={co.name === 'MTN' ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.09)'} y={900} /></Iris>
      <div style={top(200)}><Line text="لنسأل الموقع…" size={104} at={from + 0.3} until={hit - 0.4} /></div>
      <div style={{position: 'absolute', inset: 0, transform: `translate(${Math.sin(t * 95) * (boom * 16 + tension * 4)}px, ${Math.cos(t * 81) * (boom * 16 + tension * 3)}px)`}}>
        <div style={top(100)}><Line text={`${co.name}!`} size={236} color={co.f} at={hit + 0.12} until={packs - 0.35} /></div>
        <div style={top(418)}><Line text="عرفها من الرقم الثالث" size={70} weight={800} color={co.f} at={hit + 0.55} until={packs - 0.4} /></div>
        {t >= packs && t < (until ?? 999) + 0.6 ? (
          <div style={{...top(118), opacity: until ? 1 - pr(t, until, 0.35) : 1}}>
            <div style={{display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 34, direction: 'rtl', fontFamily: FONT, fontWeight: 900, color: co.f, transform: `scale(${sp(t, packs, 9, 13)})`}}><span style={{fontSize: 250, lineHeight: 1.2, fontVariantNumeric: 'tabular-nums'}}>{cnt}</span><span style={{fontSize: 120}}>باقة</span></div>
          </div>
        ) : null}
        <div style={top(424)}><Line text="تظهر فورًا بلا زر كشف" size={70} weight={800} color={co.f} at={packs + 0.35} until={until} /></div>
        <Phone cam={cam} float={t < hit ? 0.3 : 1}>
          {k >= 10 ? <Scroll tall={`syria/${tag}-tall`} tallH={2600} bar={`syria/${tag}-10`} y={y} /> : <Full n={k === 0 ? 'syria/sy-0' : `syria/${tag}-${k}`} />}
          <div style={{position: 'absolute', inset: 0, background: '#fff', opacity: boom * 0.7}} />
          {children ? children(t) : null}
        </Phone>
      </div>
      <Confetti at={hit} cs={co.name === 'MTN' ? [C.ink, '#fff', '#0B45E0', '#fff'] : ['#fff', C.sun, '#fff', C.ink]} />
      <Host from={hit - 0.15} x={14} y={1545} size={240} acts={{celebrate: [hit, hit + 2.2], slams: [hit + 0.25, hit + 0.85, hit + 1.45]}} />
    </>
  );
};
const Sheet: React.FC<{t: number}> = ({t}) => {
  const p = pr(t, V.sheet, 0.6);
  return (
    <>
      <Tap x={263} y={524} at={V.tapCard} />
      {p > 0 ? (
        <>
          <div style={{position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)', opacity: p}} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 407 + (1 - p) * 500, height: PH - 407, overflow: 'hidden', borderRadius: '22px 22px 0 0'}}><Img src={app('syria/b-sheet')} style={{position: 'absolute', top: -407, left: 0, width: PW, height: PH}} /></div>
        </>
      ) : null}
      <Spot r={[13, 579, 386, 54]} p={pr(t, V.number, 0.35) * (1 - pr(t, V.profit - 0.35, 0.3))} color={C.green} dim={0.25} />
      <Spot r={[20, 767, 372, 38]} p={pr(t, V.profit, 0.35)} color={C.green} dim={0.25} />
    </>
  );
};

/* ═════ keep-this card: every prefix below was tested on the live site ═════ */
const PRE = [{co: SY, n: ['093', '098', '099'], at: V.red}, {co: MT, n: ['094', '095', '096'], at: V.yellow}];
const Save: React.FC = () => {
  const t = useT();
  return (
    <>
      <Rays c="rgba(255,255,255,0.05)" y={300} />
      <div style={top(130)}><Line text="احفظها عندك!" size={124} color={C.sun} at={A.save + 0.45} /></div>
      <div style={top(330)}><Line text="بدايات الأرقام السورية" size={68} weight={700} color="#fff" at={A.save + 0.8} /></div>
      {PRE.map(({co, n, at}, i) => {
        const p = sp(t, at - 0.35, 7, 10);
        return (
          <div key={co.name} style={{position: 'absolute', left: 50, top: 500 + i * 540, width: 980, height: 500, borderRadius: 80, background: `linear-gradient(160deg, ${co.c}, ${co.d})`, transform: `translateX(${(1 - p) * (i ? -1200 : 1200)}px) rotate(${(1 - p) * (i ? -6 : 6)}deg)`, boxShadow: '0 40px 90px rgba(0,0,0,0.45)'}}>
            <div style={{display: 'flex', direction: 'rtl', alignItems: 'center', gap: 30, padding: '34px 50px 0'}}>
              <LogoTile co={co} size={140} />
              <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 98, color: co.f, lineHeight: 1.3}}>{co.name}</div>
            </div>
            <div style={{display: 'flex', direction: 'ltr', justifyContent: 'center', gap: 26, marginTop: 34}}>
              {n.map((x, k) => {
                const q = sp(t, at + 0.25 + k * V.chip, 10, 14);
                return <div key={x} style={{width: 282, height: 210, borderRadius: 48, background: '#fff', color: C.ink, fontFamily: FONT, fontWeight: 900, fontSize: 124, lineHeight: '196px', textAlign: 'center', transform: `scale(${q}) rotate(${(1 - q) * 14}deg)`, boxShadow: 'inset 0 -9px 0 rgba(0,0,0,0.09)'}}>{x}</div>;
              })}
            </div>
          </div>
        );
      })}
      <Host from={A.save + 0.7} x={410} y={1560} size={250} acts={{waveUntil: V.red, celebrate: [V.yellow + 1.6, 999], slams: [V.yellow + 1.7]}} />
    </>
  );
};

/* ═════ score — asks the viewer to answer ═════ */
const Score: React.FC = () => {
  const t = useT();
  return (
    <>
      <Rays c="rgba(255,255,255,0.08)" y={900} />
      <div style={top(330)}><Line text="كم أصبت؟" size={172} color="#fff" at={A.score + 0.45} /></div>
      <div style={{...top(760), display: 'flex', justifyContent: 'center', gap: 34, direction: 'ltr'}}>
        {[['0', '😅'], ['1', '👍'], ['2', '🏆']].map(([n, e], i) => {
          const p = sp(t, V.s0 + i * 0.4, 8, 12), win = i === 2 ? sp(t, V.s0 + 1.35, 6, 9) : 0;
          return (
            <div key={n} style={{width: 296, height: 400, borderRadius: 60, background: i === 2 ? C.sun : '#fff', color: C.ink, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `translateY(${(1 - p) * 1300}px) rotate(${(i - 1) * 4 * p}deg) scale(${1 + win * 0.09})`, boxShadow: '0 36px 80px rgba(0,0,0,0.3)'}}>
              <div style={{fontFamily: EMOJI, fontSize: 130, lineHeight: '170px'}}>{e}</div>
              <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 118, lineHeight: 1.35}}>{n}/2</div>
            </div>
          );
        })}
      </div>
      <div style={top(1240)}><Badge text="اكتب نتيجتك في التعليقات" at={V.comment} bg={C.ink} fg="#fff" size={66} rot={-2} /></div>
      <div style={{...top(1395), textAlign: 'center', fontFamily: EMOJI, fontSize: 130, opacity: pr(t, V.comment + 0.4, 0.3), transform: `translateY(${Math.abs(Math.sin(t * 4)) * 34}px)`}}>👇</div>
      <Host from={A.score + 0.6} x={36} y={1480} size={300} acts={{waveUntil: V.s0, celebrate: [V.s0 + 0.7, V.comment + 0.6], slams: [V.s0 + 0.8]}} />
    </>
  );
};

const End: React.FC = () => {
  const t = useT(), L = sp(t, V.logo, 6.5, 10), url = sp(t, V.logo + 1.5, 8, 12), sh = lerp(-30, 135, pr(t, V.logo + 0.5, 0.9, io));
  return (
    <>
      {[SY.c, MT.c, C.green].map((c, i) => {
        const p = pr(t, V.logo - 0.05 + i * 0.09, 1.2);
        return <div key={c} style={{position: 'absolute', left: 540 - 1000 * p, top: 560 - 1000 * p, width: 2000 * p, height: 2000 * p, borderRadius: '50%', border: `${(1 - p) * 120}px solid ${c}`, boxSizing: 'border-box'}} />;
      })}
      <div style={{position: 'absolute', left: 540 - 340, top: 300, width: 680, transform: `scale(${L})`}}>
        <div style={{position: 'absolute', inset: '-90px -110px', background: 'radial-gradient(closest-side, rgba(242,182,48,0.34), transparent)'}} />
        <Img src={staticFile('brand/logo.png')} style={{width: 680, display: 'block', position: 'relative', filter: 'drop-shadow(0 0 3px rgba(255,214,120,0.9))'}} />
        <div style={{position: 'absolute', inset: 0, background: `linear-gradient(115deg, transparent ${sh - 11}%, rgba(255,255,255,0.9) ${sh}%, transparent ${sh + 11}%)`, WebkitMaskImage: `url(${staticFile('brand/logo.png')})`, WebkitMaskSize: '100% 100%'}} />
      </div>
      <div style={top(775)}><Line text="شحن الخطوط السورية" size={82} color="#fff" at={V.logo + 0.5} /></div>
      <div style={{...top(950), display: 'flex', justifyContent: 'center', gap: 30}}>{[SY, MT].map((co, i) => <div key={co.name} style={{transform: `scale(${sp(t, V.logo + 1.0 + i * 0.15, 9, 13)})`}}><LogoTile co={co} size={150} /></div>)}</div>
      <div style={{...top(1165), display: 'flex', justifyContent: 'center'}}><div style={{background: C.sun, color: C.ink, fontFamily: FONT, fontWeight: 900, fontSize: 96, padding: '22px 74px 34px', borderRadius: 999, transform: `scale(${url * (1 + Math.max(0, Math.sin((t - V.logo - 2.2) * 5.2)) * 0.025)})`}}>ahlacard.com</div></div>
      <Host from={V.logo + 0.5} x={372} y={1395} size={330} acts={{waveUntil: 999, winkAt: tl.total - 1.4}} />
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
      {on(A.tab, A.q1) ? <Iris at={A.tab} color={C.paper} y={960}><Tab /></Iris> : null}
      {on(A.q1, A.a1) ? <Iris at={A.q1} color={C.ink} y={1050}><Quiz n="093" round="الجولة الأولى" from={A.q1} dig={V.q1Dig} c={V.c1} end={A.a1} /></Iris> : null}
      {on(A.a1, A.q2) ? <Iris at={A.a1} color={C.paper} y={1510}><Answer co={SY} tag="a" from={A.a1} digs={V.a1Dig} rest={V.a1Rest} packs={V.p1} n={48} scrollAt={V.s1} scrollTo={1050} /></Iris> : null}
      {on(A.q2, A.a2) ? <Iris at={A.q2} color="#141B3C" y={1200}><Quiz n="094" round="الجولة الثانية" from={A.q2} dig={V.q2Dig} c={V.c2} end={A.a2} /></Iris> : null}
      {on(A.a2, A.save) ? (
        <Iris at={A.a2} color={C.paper} y={1510}>
          <Answer co={MT} tag="b" from={A.a2} digs={V.a2Dig} rest={V.a2Rest} packs={V.p2} n={51} scrollAt={V.s2} scrollTo={463} until={V.tapCard - 0.5}
            cams={[{t: V.tapCard - 0.9, x: 230, y: 500, ty: 1180, s: 1.3, rx: 3, ry: -6, d: 1.0}, {t: V.sheet + 0.15, x: 206, y: 640, ty: 1180, s: 1.68, rx: 2, ry: 4, d: 1.1}, {t: V.profit - 0.4, x: 206, y: 740, ty: 1180, s: 1.72, rx: 0, ry: -4, d: 1.0}]}>
            {(x) => <Sheet t={x} />}
          </Answer>
          <div style={top(250)}><Badge text="الرقم جاهز" size={112} bg={C.ink} fg="#fff" rot={-2} at={V.number - 0.1} until={V.profit - 0.4} /></div>
          <div style={top(250)}><Badge text="وربحك واضح" size={112} bg={C.green} fg="#fff" rot={2} at={V.profit + 0.05} /></div>
        </Iris>
      ) : null}
      {on(A.save, A.score) ? <Iris at={A.save} color={C.ink} y={1300}><Save /></Iris> : null}
      {on(A.score, A.end) ? <Iris at={A.score} color={C.green} y={1180}><Score /></Iris> : null}
      {t >= A.end ? <Iris at={A.end} color={C.ink} y={1450}><End /></Iris> : null}
      <Grain />
      {audio ? <Audio src={staticFile(audio)} /> : null}
    </AbsoluteFill>
  );
};
