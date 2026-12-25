import React from 'react';
import {AbsoluteFill, Audio, Img, random, Sequence, staticFile, useVideoConfig} from 'remotion';
import {Mascot} from '../v2/Mascot';
import mouth from './mouth.json';
import {A, app, C, camAt, FONT, Full, io, Iris, K, lerp, Line, out, PH, Phone, pr, PW, Scroll, sp, Spot, Tap, TOTAL_S, useT, V} from './core';

const at = (top: number): React.CSSProperties => ({position: 'absolute', left: 0, right: 0, top});
const EMOJI = "'Noto Color Emoji'";

/* ═════════ 0 · HOOK — the customer wants a number no package has ═════════ */
const PackCard: React.FC<{n: string; x: number; at: number; rot: number}> = ({n, x, at: a, rot}) => {
  const t = useT();
  const p = sp(t, a, 8, 12), no = sp(t, V.none, 11, 16);
  if (t < a) return null;
  return (
    <div style={{position: 'absolute', left: x - 215, top: 1010, width: 430, height: 470, borderRadius: 56, background: '#fff', boxShadow: '0 40px 80px rgba(13,16,21,0.2)', transform: `translateY(${(1 - p) * 900 + no * 26}px) rotate(${rot * p + no * rot * 0.8}deg) scale(${1 - no * 0.06})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: FONT}}>
      <div style={{fontSize: 42, fontWeight: 600, color: '#8b8f98', direction: 'rtl'}}>باقة</div>
      <div style={{fontSize: 142, fontWeight: 900, color: C.ink, lineHeight: 1.25, opacity: 1 - no * 0.35}}>{n}</div>
      {no > 0 ? (
        <>
          <div style={{position: 'absolute', left: 28, top: 236, width: 374 * pr(t, V.none, 0.2), height: 20, borderRadius: 10, background: '#F0342C', transform: 'rotate(-9deg)', transformOrigin: '50% 50%'}} />
          <div style={{position: 'absolute', right: -26, top: -26, width: 112, height: 112, borderRadius: 56, background: '#F0342C', color: '#fff', fontSize: 66, fontWeight: 900, lineHeight: '106px', textAlign: 'center', transform: `scale(${sp(t, V.none + 0.12, 10, 15)})`}}>✕</div>
        </>
      ) : null}
    </div>
  );
};
const Hook: React.FC = () => {
  const t = useT();
  const b = sp(t, V.bubble, 9, 13), up = pr(t, V.p1009 - 0.25, 0.6, io);
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: lerp(690, 330, up), display: 'flex', justifyContent: 'center', transform: `scale(${b * lerp(1 + Math.min(t, 4) * 0.022, 0.86, up)})`, transformOrigin: '50% 100%'}}>
        <div style={{position: 'relative', background: C.green, color: '#fff', borderRadius: 70, borderBottomRightRadius: 14, padding: '34px 70px 54px', fontFamily: FONT, direction: 'rtl', textAlign: 'right', boxShadow: '0 40px 90px rgba(18,161,80,0.35)'}}>
          <div style={{fontSize: 44, fontWeight: 600, opacity: 0.85}}>زبونك</div>
          <div style={{fontSize: 104, fontWeight: 800, lineHeight: 1.3, whiteSpace: 'nowrap'}}>بدي <span style={{fontWeight: 900, fontSize: 176, display: 'inline-block', transform: `scale(${1 + 0.13 * Math.exp(-Math.pow((t - 2.1) / 0.55, 2))})`, transformOrigin: '50% 70%'}}>1375</span></div>
          <div style={{fontSize: 60, fontWeight: 700, opacity: 0.95}}>على بيغو لايف</div>
        </div>
      </div>
      <PackCard n="1500" x={300} at={V.p1500} rot={-6} />
      <PackCard n="1009" x={780} at={V.p1009} rot={5} />
      <div style={at(1570)}><Line text="لا توجد باقة بهذا العدد" size={78} at={V.none + 0.1} /></div>
    </AbsoluteFill>
  );
};

/* ═════════ 1 · ANY QUANTITY ═════════ */
const TYPED = ['1', '13', '137', '1375'];
const ANY = [['333', '333'], ['7890', '7,890'], ['12345', '12,345'], ['500000', '500,000']] as const;
const ANY_STEP = V.anyStep;
const Qty: React.FC = () => {
  const t = useT();
  const scroll = lerp(0, 640, pr(t, V.scroll, V.scrollDur, io));
  const inBigo = pr(t, V.tapBigo + 0.12, 0.42), sheet = pr(t, V.sheet, 0.55);
  const typed = Math.floor((t - V.type) / V.typeStep), anyI = Math.floor((t - V.any) / ANY_STEP);
  const qty = anyI >= 0 ? `qty-${ANY[Math.min(anyI, 3)][0]}` : typed >= 0 ? `qty-${TYPED[Math.min(typed, 3)]}` : t > V.type - 0.2 ? 'qty-empty' : 'qty-50';
  const cam = camAt(t, [
    {t: 0, x: 206, y: 446, ty: 1950, s: 0.9, rx: 24, ry: -30, rz: 8},
    {t: A.qty + 0.05, x: 206, y: 446, ty: 1210, s: 1, rx: 5, ry: -13, rz: 1.5, d: 1.5},
    {t: V.tapBigo - 1.1, x: 250, y: 505, ty: 1190, s: 1.22, ry: 9, rx: 2, d: 1.0},
    {t: V.tapBigo + 0.2, x: 206, y: 400, ty: 1160, s: 1.08, ry: 12, rx: 3, rz: -1, d: 1.0},
    {t: V.type - 0.95, x: 206, y: 452, ty: 1120, s: 1.9, ry: -4, rx: 3, d: 1.1},
    {t: V.profit - 0.6, x: 206, y: 700, ty: 1200, s: 1.9, ry: 5, rx: -2, d: 0.9},
    {t: V.any - 0.6, x: 206, y: 446, ty: 1270, s: 1.02, ry: -14, rx: 5, rz: 2, d: 1.0},
    {t: A.num - 0.5, x: 206, y: 446, ty: 1270, s: 1.08, ry: 6, rx: 2, rz: -1, d: 0.9},
  ]);
  return (
    <>
      <div style={at(170)}>
        <Line text="أكثر من 140 قسمًا" size={104} at={A.qty + 0.35} until={V.tapBigo - 0.75} />
      </div>
      <div style={at(322)}><Line text="ألعاب وتطبيقات" size={60} weight={600} at={A.qty + 0.6} until={V.tapBigo - 0.8} /></div>
      <div style={at(190)}><Line text="البيع بالكمية" size={122} at={V.tapBigo + 0.65} until={V.tapBuy + 0.1} /></div>
      {anyI >= 0 ? (
        <div style={{...at(118), height: 330, overflow: 'hidden', textAlign: 'center', fontFamily: FONT, fontWeight: 900, color: C.ink, fontVariantNumeric: 'tabular-nums'}}>
          {ANY.map(([, l], i) => {
            const a = V.any + i * ANY_STEP, p = pr(t, a, 0.42), q = i < 3 ? pr(t, a + ANY_STEP, 0.36) : 0;
            return p > 0 && q < 1 ? <div key={l} style={{position: 'absolute', left: 0, right: 0, fontSize: l.length > 6 ? 232 : 262, lineHeight: '320px', transform: `translateY(${(1 - p) * 330 - q * 330}px)`}}>{l}</div> : null;
          })}
        </div>
      ) : null}
      <div style={at(440)}><Line text="اشحن العدد الذي تريده" size={76} weight={800} at={V.any + 0.1} /></div>
      <Phone cam={cam}>
        <Scroll tall="store-tall" tallH={2600} bar="store" y={scroll} />
        <Tap x={336} y={1090 - 640} at={V.tapBigo} />
        <Full n="bigo" o={inBigo > 0 ? 1 : 0} x={-(1 - inBigo) * PW} />
        <div style={{position: 'absolute', inset: 0, opacity: pr(t, V.tapBigo + 0.7, 0.4) * (1 - sheet)}}>
          <Spot r={[215, 200, 188, 236]} p={pr(t, V.tapBigo + 0.75, 0.4)} color="#7C4DE0" dim={0.24} />
        </div>
        <Tap x={304} y={407} at={V.tapBuy} />
        {sheet > 0 ? (
          <>
            <div style={{position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.62)', opacity: sheet}} />
            <div style={{position: 'absolute', left: 0, right: 0, top: 274 + (1 - sheet) * 640, height: PH - 274, overflow: 'hidden', borderRadius: '22px 22px 0 0'}}>
              <Img src={app(qty)} style={{position: 'absolute', top: -274, left: 0, width: PW, height: PH}} />
            </div>
          </>
        ) : null}
        <Spot r={[12, 427, 388, 50]} p={pr(t, V.type - 0.25, 0.3) * (1 - pr(t, V.total - 0.1, 0.25))} dim={0.24} />
        <Spot r={[12, 480, 388, 46]} p={pr(t, V.total, 0.3) * (1 - pr(t, V.profit - 0.35, 0.25))} color={C.green} dim={0.24} />
        <Spot r={[22, 762, 368, 46]} p={pr(t, V.profit, 0.35) * (1 - pr(t, V.any - 0.3, 0.25))} color={C.green} dim={0.26} />
      </Phone>
      <div style={{...at(1500), opacity: pr(t, V.type - 0.2, 0.3) * (1 - pr(t, V.profit - 0.4, 0.3))}}><Tag at={V.type - 0.2} until={V.profit - 0.45} text="اكتب العدد… أي عدد" /></div>
      <div style={at(560)}><Tag at={V.profit + 0.1} until={V.any - 0.4} text="وربحك أمامك قبل الشراء" /></div>
    </>
  );
};
const Tag: React.FC<{at: number; until: number; text: string; bg?: string; fg?: string}> = ({at: a, until, text, bg = C.ink, fg = '#fff'}) => {
  const t = useT();
  if (t < a || t > until + 0.35) return null;
  const p = sp(t, a, 10, 13), q = pr(t, until, 0.3);
  return (
    <div style={{display: 'flex', justifyContent: 'center'}}>
      <div style={{direction: 'rtl', background: bg, color: fg, fontFamily: FONT, fontWeight: 800, fontSize: 64, padding: '14px 56px 24px', borderRadius: 36, whiteSpace: 'nowrap', transform: `translateY(${(1 - p) * 90}px) rotate(${(1 - p) * -5}deg) scale(${1 - q * 0.2})`, opacity: Math.min(1, p * 2) * (1 - q), boxShadow: '0 26px 60px rgba(0,0,0,0.3)'}}>{text}</div>
    </div>
  );
};

/* ═════════ 2 · ONE NUMBER REVEALS EVERYTHING ═════════ */
// real offer cards cut from the live page (css px in the tall capture)
const CARD = (i: number) => ({x: i % 2 ? 13 : 210, y: 410 + Math.floor(i / 2) * 190.6, w: 190, h: 184});
const FLY = [{x: 880, y: 690, r: 9, s: 1.72}, {x: 205, y: 830, r: -10, s: 1.66}, {x: 900, y: 1090, r: -6, s: 1.8}, {x: 185, y: 1230, r: 7, s: 1.78}, {x: 875, y: 1500, r: 8, s: 1.66}, {x: 225, y: 1630, r: -8, s: 1.72}];
const OfferCard: React.FC<{i: number}> = ({i}) => {
  const t = useT();
  const c = CARD(i), f = FLY[i], a = V.offers + 0.12 + i * 0.06;
  const p = pr(t, a, 0.75), back = pr(t, V.offScroll - 0.55 + i * 0.03, 0.5, io), v = p * (1 - back);
  if (v <= 0.001) return null;
  const sx = 540 + (c.x + c.w / 2 - PW / 2) * K, sy = 1250 + (c.y + c.h / 2 - PH / 2) * K;
  const x = lerp(sx, f.x, v), y = lerp(sy, f.y, v) + Math.sin(t * 2 + i) * 9 * v, s = lerp(K, f.s, v);
  return (
    <div style={{position: 'absolute', left: x - c.w / 2, top: y - c.h / 2, width: c.w, height: c.h, borderRadius: 15, overflow: 'hidden', transform: `perspective(900px) scale(${s}) rotateZ(${f.r * v}deg) rotateY(${(i % 2 ? 1 : -1) * 14 * v}deg)`, boxShadow: `0 ${26 * v}px ${50 * v}px rgba(0,0,0,0.4)`}}>
      <Img src={app('offers-tall')} style={{position: 'absolute', left: -c.x, top: -c.y, width: PW, height: 2700}} />
    </div>
  );
};
const Num: React.FC = () => {
  const t = useT();
  const digits = Math.max(0, Math.min(10, Math.floor((t - V.numType) / V.numStep) + 1));
  const det = t >= V.detected, off = t >= V.offers;
  const scroll = lerp(0, 1180, pr(t, V.offScroll, V.offScrollDur, io));
  const flash = det ? 1 - pr(t, V.detected, 0.5) : 0, logo = sp(t, V.detected, 7, 11) * (1 - pr(t, V.tapOffers - 0.55, 0.35));
  const cam = camAt(t, [
    {t: 0, x: 206, y: 446, ty: 2050, s: 0.95, rx: 20, ry: 34, rz: -9},
    {t: A.num + 0.25, x: 206, y: 446, ty: 1250, s: 1, rx: 4, ry: 14, rz: -1.5, d: 1.4},
    {t: V.numType - 0.9, x: 206, y: 262, ty: 1010, s: 1.68, rx: 5, ry: -7, d: 1.1},
    {t: V.detected + 0.1, x: 206, y: 300, ty: 1130, s: 1.5, rx: 3, ry: 8, d: 0.9},
    {t: V.offers - 0.05, x: 206, y: 446, ty: 1250, s: 1, d: 0.5},
    {t: V.offScroll - 0.1, x: 206, y: 446, ty: 1250, s: 1.12, ry: -9, rx: 4, d: 2.4},
  ]);
  // whip on the time cut (waiting is cut out, as in any edit)
  const whip = Math.max(0, 1 - Math.abs(t - V.offers) / 0.14);
  return (
    <>
      <div style={at(176)}><Line text="رقم واحد يكفي" size={134} color="#fff" at={A.num + 0.3} until={V.numType - 0.7} /></div>
      <div style={at(176)}><Line text="اكتب رقم الزبون" size={106} color="#fff" at={V.numType - 0.3} until={V.detected - 0.35} /></div>
      <div style={at(176)}><Line text="يتعرّف على الشركة تلقائيًا" size={74} color="#fff" at={V.detected + 0.05} until={V.tapOffers - 0.1} /></div>
      <div style={{position: 'absolute', inset: 0, filter: whip > 0 ? `blur(${whip * 26}px)` : undefined, transform: `translateX(${(t < V.offers ? -1 : 1) * whip * 260}px) scale(${1 + whip * 0.12})`}}>
        <Phone cam={cam} float={off && t < V.offScroll + 0.2 ? 0.25 : 1}>
          {off ? <Scroll tall="offers-tall" tallH={2700} bar="mob-offers" y={scroll} /> : det ? <Full n="mob-turkcell" /> : <Full n={`mob-${digits}`} />}
          {!det ? <Spot r={[12, 193, 388, 60]} p={pr(t, V.numType - 0.3, 0.3) * (1 - pr(t, V.tapDetect - 0.4, 0.2))} dim={0.24} /> : null}
          <Tap x={206} y={280} at={V.tapDetect} />
          {det && !off ? <Spot r={[13, 259, 191, 42]} p={pr(t, V.tapOffers - 0.75, 0.3)} color="#FF4FA0" dim={0.24} /> : null}
          <Tap x={108} y={280} at={V.tapOffers} />
          <div style={{position: 'absolute', inset: 0, background: '#fff', opacity: flash * 0.55}} />
        </Phone>
        {new Array(6).fill(0).map((_, i) => <OfferCard key={i} i={i} />)}
      </div>
      {logo > 0.01 ? (
        <div style={{position: 'absolute', left: 540 - 150, top: 1420, width: 300, height: 300, borderRadius: 84, overflow: 'hidden', transform: `scale(${logo}) rotate(${(1 - logo) * -30}deg)`, boxShadow: '0 40px 90px rgba(0,0,0,0.45)', border: '10px solid #fff'}}>
          <Img src={staticFile('app/operator.png')} style={{width: '100%', height: '100%', objectFit: 'cover', display: 'block'}} />
        </div>
      ) : null}
      <div style={at(118)}><Line text="23 عرضًا" size={190} color={C.sun} at={V.offers + 0.3} /></div>
      <div style={at(394)}><Line text="خاصة بهذا الرقم" size={72} weight={700} color="#fff" at={V.offers + 0.5} /></div>
    </>
  );
};

/* ═════════ 3 · BILLS TOUR ═════════ */
const BILLS = [
  {k: 'elec', n: 'كهرباء', e: '⚡', c: '#FFC21A', f: C.ink, x: 357, q: 11},
  {k: 'water', n: 'ماء', e: '💧', c: '#12B5E5', f: C.ink, x: 267, q: 16},
  {k: 'gas', n: 'غاز طبيعي', e: '🔥', c: '#FF5A2B', f: C.ink, x: 177, q: 9},
  {k: 'net', n: 'إنترنت', e: '🌐', c: '#6C4CF5', f: '#fff', x: 87, q: 9},
  {k: 'tel', n: 'اتصالات', e: '📞', c: '#12A150', f: '#fff', x: 41, q: 4},
  {k: 'priv', n: 'قنوات تلفزيونية', e: '📺', c: '#E0368C', f: '#fff', x: 54, q: 3},
] as const;
const Bills: React.FC = () => {
  const t = useT();
  const at0 = V.billFrom, st = V.billStep, idx = Math.max(0, Math.min(5, Math.floor((t - at0) / st)));
  const cam = camAt(t, [
    {t: 0, x: 206, y: 446, ty: 2000, s: 0.95, rx: 20, ry: -30, rz: 6},
    {t: A.bills + 0.15, x: 206, y: 446, ty: 1240, s: 1.04, rx: 4, ry: -10, d: 1.4},
    ...BILLS.map((_, i) => ({t: at0 + i * st, x: 206, y: 430, ty: 1240, s: 1.06, rx: 4, ry: i % 2 ? 11 : -11, rz: i % 2 ? 1.2 : -1.2, d: 0.75})),
  ]);
  return (
    <>
      {BILLS.map((b, i) => (i > 0 && i >= idx - 1 && i <= idx ? <Iris key={b.k} at={at0 + i * st} color={b.c} d={0.6} x={540 + (b.x - 206) * K} y={860} /> : null))}
      <div style={at(200)}><Line text="وفواتير زبائنك أيضًا" size={92} at={A.bills + 0.25} until={at0 - 0.32} /></div>
      {BILLS.map((b, i) => {
        const a = at0 + i * st, end = i < 5 ? a + st - 0.17 : 99;
        if (t < a - 0.02 || t > end + 0.5) return null;
        const p = sp(t, a, 10, 14), q = i < 5 ? pr(t, end, 0.25) : 0;
        return (
          <React.Fragment key={b.k}>
            <div style={at(128)}><Line text={b.n} size={i === 5 ? 118 : 158} color={b.f} at={a} until={end} stagger={0.04} fast /></div>
            <div style={at(368)}><Line text={`${b.q} ${b.q > 10 ? 'جهة' : 'جهات'}`} size={64} weight={700} color={b.f} at={a + 0.05} until={end} stagger={0.03} fast /></div>
            <div style={{position: 'absolute', right: i % 2 ? undefined : 34, left: i % 2 ? 34 : undefined, top: 1430, zIndex: 5, fontFamily: EMOJI, fontSize: 250, lineHeight: '300px', transform: `scale(${p * (1 - q)}) rotate(${(i % 2 ? -1 : 1) * (12 - p * 24)}deg)`, filter: 'drop-shadow(0 24px 30px rgba(0,0,0,0.3))'}}>{b.e}</div>
          </React.Fragment>
        );
      })}
      <Phone cam={cam} float={0.5}>
        <Full n={`bill-${BILLS[idx].k}`} />
        {idx > 0 ? <Full n={`bill-${BILLS[idx - 1].k}`} o={1 - pr(t, at0 + idx * st, 0.22)} /> : null}
        <Tap x={BILLS[idx].x} y={184} at={at0 + idx * st + 0.02} />
      </Phone>
    </>
  );
};

/* ═════════ 4 · FINALE ═════════ */
const RECAP = [
  {t: 'العدد الذي تريده', c: C.sun, f: C.ink, a: V.r1},
  {t: 'عروض كل رقم', c: C.blue, f: '#fff', a: V.r2},
  {t: 'الفواتير في مكان واحد', c: C.green, f: '#fff', a: V.r3},
];
const M0 = Math.round((V.logo + 0.3) * 30);
const MOUTH = {open: mouth.open.slice(M0), wide: mouth.wide.slice(M0)};
const End: React.FC = () => {
  const t = useT();
  const {fps} = useVideoConfig();
  const go = pr(t, V.logo - 0.3, 0.6, io), L = sp(t, V.logo, 6.5, 10), url = sp(t, V.logo + 0.55, 8, 12);
  const shine = lerp(-30, 135, pr(t, V.logo + 0.45, 0.9, io));
  return (
    <>
      {RECAP.map((r, i) => {
        const p = sp(t, r.a, 9, 13);
        if (t < r.a || go >= 1) return null;
        return (
          <div key={r.t} style={{position: 'absolute', left: 60, right: 60, top: 460 + i * 330, height: 290, borderRadius: 72, background: r.c, color: r.f, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: FONT, fontWeight: 900, fontSize: i === 2 ? 76 : 98, whiteSpace: 'nowrap', transform: `translate(${(1 - p) * (i % 2 ? -1200 : 1200)}px, ${go * (900 - (460 + i * 330) - 145)}px) scale(${1 - go * 0.95}) rotate(${(1 - p) * (i % 2 ? -8 : 8)}deg)`}}>{r.t}</div>
        );
      })}
      {t >= V.logo - 0.05 ? (
        <>
          {[C.sun, C.blue, C.green].map((c, i) => {
            const p = pr(t, V.logo - 0.05 + i * 0.08, 1.1);
            return <div key={c} style={{position: 'absolute', left: 540 - 1000 * p, top: 640 - 1000 * p, width: 2000 * p, height: 2000 * p, borderRadius: '50%', border: `${(1 - p) * 120}px solid ${c}`, boxSizing: 'border-box'}} />;
          })}
          <div style={{position: 'absolute', left: 540 - 360, top: 370, width: 720, transform: `scale(${L})`}}>
            <div style={{position: 'absolute', inset: '-90px -110px', background: 'radial-gradient(closest-side, rgba(242,182,48,0.34), transparent)'}} />
            <Img src={staticFile('brand/logo.png')} style={{width: 720, display: 'block', position: 'relative', filter: 'drop-shadow(0 0 3px rgba(255,214,120,0.9))'}} />
            <div style={{position: 'absolute', inset: 0, background: `linear-gradient(115deg, transparent ${shine - 11}%, rgba(255,255,255,0.9) ${shine}%, transparent ${shine + 11}%)`, WebkitMaskImage: `url(${staticFile('brand/logo.png')})`, WebkitMaskSize: '100% 100%'}} />
          </div>
          <div style={at(880)}><Line text="أهلا كارد" size={150} color="#fff" at={V.logo + 0.25} /></div>
          <div style={{...at(1150), display: 'flex', justifyContent: 'center'}}>
            <div style={{background: C.sun, color: C.ink, fontFamily: FONT, fontWeight: 900, fontSize: 96, padding: '22px 74px 34px', borderRadius: 999, transform: `scale(${url * (1 + Math.max(0, Math.sin((t - V.logo - 1.2) * 5.2)) * 0.025)})`}}>ahlacard.com</div>
          </div>
          <Sequence from={Math.round((V.logo + 0.3) * fps)} layout="none">
            <div style={{position: 'absolute', left: 372, top: 1385}}>
              <Mascot size={330} mouth={MOUTH} acts={{waveUntil: 999, celebrate: [9999, 9999], slams: [], ctaFrom: 9999, winkAt: 62}} />
            </div>
          </Sequence>
        </>
      ) : null}
    </>
  );
};

/* ═════════ fine paper grain keeps the flat colours alive ═════════ */
const Grain: React.FC = () => {
  const t = useT();
  const k = Math.floor(t * 12);
  return <div style={{position: 'absolute', inset: -200, backgroundImage: `url(${staticFile('app/grain.png')})`, backgroundPosition: `${random(`a${k}`) * 256}px ${random(`b${k}`) * 256}px`, opacity: 0.09, mixBlendMode: 'overlay'}} />;
};

export const ShowcaseAd: React.FC<{audio?: string}> = ({audio}) => {
  const t = useT();
  return (
    <AbsoluteFill style={{background: C.paper, overflow: 'hidden'}}>
      {t < A.qty + 0.9 ? <Hook /> : null}
      {t < A.num + 0.9 ? <Iris at={A.qty} color={C.sun} x={540} y={760}><Qty /></Iris> : null}
      {t < A.bills + 0.9 ? <Iris at={A.num} color={C.blue} y={1270}><Num /></Iris> : null}
      {t < A.end + 0.9 ? <Iris at={A.bills} color={BILLS[0].c}><Bills /></Iris> : null}
      <Iris at={A.end} color={C.ink} y={1240}><End /></Iris>
      <Grain />
      {audio ? <Audio src={staticFile(audio)} /> : null}
    </AbsoluteFill>
  );
};
export const SHOWCASE_SECONDS = TOTAL_S;
void out;
