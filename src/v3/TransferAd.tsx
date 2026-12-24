import React from 'react';
import {AbsoluteFill, Audio, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import '../fonts';
import {Background, CutFlashes, FilmFinish, Particles} from '../components/Effects';
import {Coin, Logo, LOGO} from '../components/Props';
import {Words} from '../components/Text';
import {Mascot} from '../v2/Mascot';
import {easeInOut, easeOut, FONT, GOLD_GRADIENT} from '../theme';
import {AMOUNT, ChatStage, INPUT_CENTER, NAME} from './Chat';
import {clamp, E, Pill, ramp, S, Shell, T, TOTAL} from './helpers';
import mouth from './mouth.json';
import {ReceiptStage} from './Receipt';
import tl from './timeline.json';

const EMOJI = "'Noto Color Emoji'";

/* ───────── Hook: bank transfer → wallet, automatically ───────── */
const Bank: React.FC = () => (
  <svg width={260} height={250} viewBox="0 0 26 25" style={{filter: 'drop-shadow(0 0 24px rgba(242,182,48,0.7))'}}>
    <path d="M13 1L1 7h24z" fill="#F2B630" />
    <rect x={2} y={8} width={22} height={2} rx={0.6} fill="#FFE08A" />
    {[4, 9, 15, 20].map((x) => (
      <rect key={x} x={x} y={11} width={2.4} height={9} rx={0.5} fill="#F2B630" />
    ))}
    <rect x={1} y={21} width={24} height={3} rx={0.8} fill="#FFE08A" />
  </svg>
);

const Wallet: React.FC<{glow: number}> = ({glow}) => (
  <div style={{position: 'relative', width: 280, height: 200, borderRadius: 34, background: 'linear-gradient(150deg,#2a2a31,#0b0b0e)', border: '6px solid #F2B630', boxShadow: `0 30px 80px rgba(0,0,0,0.7), 0 0 ${40 + glow * 60}px rgba(242,182,48,${0.35 + glow * 0.4})`}}>
    <div style={{position: 'absolute', top: 26, right: 26, width: 90, height: 22, borderRadius: 11, background: GOLD_GRADIENT}} />
    <div style={{position: 'absolute', bottom: 26, left: 26, fontFamily: FONT, fontWeight: 900, fontSize: 58, color: '#FFE08A', direction: 'ltr'}}>+ ₺</div>
  </div>
);

const HookV3: React.FC = () => {
  const f = useCurrentFrame();
  const bank = ramp(f, 6, 16);
  const wal = ramp(f, 14, 16);
  const auto = ramp(f, 66, 10);
  return (
    <AbsoluteFill style={{alignItems: 'center'}}>
      <div style={{position: 'absolute', top: 300, width: 1040}}>
        <Words text="اشحن محفظتك تلقائيًا" size={88} delay={4} gold shine style={{whiteSpace: 'nowrap', flexWrap: 'nowrap'}} />
        <Words text="بالحوالة البنكية" size={74} delay={20} weight={700} />
      </div>
      <div style={{position: 'absolute', top: 860, right: 90, opacity: bank, transform: `translateY(${(1 - bank) * 80}px)`}}>
        <Bank />
        <div style={{fontFamily: FONT, color: '#FFE08A', fontWeight: 800, fontSize: 44, textAlign: 'center', marginTop: 10}}>حوالة بنكية</div>
      </div>
      <div style={{position: 'absolute', top: 885, left: 70, opacity: wal, transform: `translateY(${(1 - wal) * 80}px) scale(${1 + Math.max(0, Math.sin((f - 60) / 5)) * 0.04 * (f > 60 ? 1 : 0)})`}}>
        <Wallet glow={interpolate(f, [50, 70, 110], [0, 1, 0.4], clamp)} />
        <div style={{fontFamily: FONT, color: '#FFE08A', fontWeight: 800, fontSize: 44, textAlign: 'center', marginTop: 34}}>محفظتك</div>
      </div>
      {/* coins flowing right → left along an arc */}
      {new Array(9).fill(0).map((_, i) => {
        const st = 24 + i * 6;
        const t = interpolate(f, [st, st + 30], [0, 1], {easing: easeInOut, ...clamp});
        if (t <= 0 || t >= 1) return null;
        const x = interpolate(t, [0, 1], [820, 230]);
        const y = 980 - Math.sin(t * Math.PI) * 260;
        return (
          <div key={i} style={{position: 'absolute', left: x - 40, top: y - 40}}>
            <Coin size={80} spin={f / 4 + i} />
          </div>
        );
      })}
      <div style={{position: 'absolute', top: 1330, opacity: auto, transform: `scale(${0.6 + 0.4 * auto + Math.sin(auto * Math.PI) * 0.15})`}}>
        <Pill gold size={60}>
          <span style={{fontFamily: EMOJI}}>⚡</span> تلقائي
        </Pill>
      </div>
    </AbsoluteFill>
  );
};

/* ───────── Step header (top) ───────── */
const STEPS: {id: keyof typeof tl.scenes; badge: string; text: string; emoji?: boolean}[] = [
  {id: 'open', badge: '🧾', text: 'افتح وصل التحويل', emoji: true},
  {id: 'sender', badge: '١', text: 'انسخ اسم المرسل'},
  {id: 'amount', badge: '٢', text: 'انظر إلى المبلغ'},
  {id: 'type', badge: '٣', text: 'اكتب الرسالة في المجموعة'},
  {id: 'send', badge: '٤', text: 'اضغط إرسال'},
  {id: 'verify', badge: '⚙️', text: 'النظام يتحقق من الحوالة', emoji: true},
  {id: 'reply', badge: '✅', text: 'تم الشحن تلقائيًا', emoji: true},
];
const StepHeader: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      {STEPS.map((s) => {
        const {from, to} = S(s.id);
        const p = ramp(f, from - 2, 12) * (1 - ramp(f, to - 6, 8));
        if (p <= 0) return null;
        return (
          <div key={s.id} style={{position: 'absolute', top: 150, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: p, transform: `translateY(${(1 - p) * -40}px)`, filter: p < 1 ? `blur(${(1 - p) * 8}px)` : undefined}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 22, direction: 'rtl', background: 'rgba(10,9,6,0.9)', border: '3px solid #F2B630', borderRadius: 999, padding: '10px 40px 10px 16px', boxShadow: '0 12px 40px rgba(0,0,0,0.6), 0 0 30px rgba(242,182,48,0.3)'}}>
              <div style={{width: 96, height: 96, borderRadius: 48, background: GOLD_GRADIENT, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: s.emoji ? EMOJI : FONT, fontWeight: 900, fontSize: s.emoji ? 54 : 62, color: '#140d02', lineHeight: 1}}>
                {s.badge}
              </div>
              <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 60, color: '#fff', whiteSpace: 'nowrap', paddingBottom: 8}}>{s.text}</div>
            </div>
          </div>
        );
      })}
    </>
  );
};

/* ───────── Copied items tray: name & amount chips travel into the chat input ───────── */
const Tray: React.FC = () => {
  const f = useCurrentFrame();
  const chip = (text: string, show: number, useAt: number, slot: number) => {
    const p = ramp(f, show, 12);
    const go = interpolate(f, [useAt - 10, useAt], [0, 1], {easing: easeOut, ...clamp});
    if (p <= 0 || f > useAt + 1) return null;
    const x0 = 1040, y0 = 1490 + slot * 96;
    const x = x0 + (INPUT_CENTER.x + 220 - x0) * go;
    const y = y0 + (INPUT_CENTER.y - y0) * go;
    return (
      <div key={text} style={{position: 'absolute', left: x, top: y, transform: `translate(-100%, -50%) scale(${1 - go * 0.3})`, opacity: p * (1 - go * 0.6)}}>
        <Pill size={40} style={{direction: 'ltr'}}>
          <span style={{fontFamily: EMOJI}}>📋</span> {text}
        </Pill>
      </div>
    );
  };
  return (
    <>
      {chip(NAME, E('copied') + 4, E('name'), 0)}
      {chip(AMOUNT, E('amountChip') + 14, E('amount'), 1)}
    </>
  );
};

/* ───────── CTA ───────── */
const CtaV3: React.FC = () => {
  const f = useCurrentFrame();
  const from = S('cta').from;
  const logo = ramp(f, from + 4, 18);
  const tag = ramp(f, E('tagline') - 4, 14);
  const url = ramp(f, E('tagline') + 18, 16);
  const flow = ramp(f, from + 20, 14);
  const shine = interpolate(f, [from + 14, from + 50], [-40, 140], clamp);
  return (
    <AbsoluteFill style={{alignItems: 'center'}}>
      <div style={{position: 'absolute', top: 300, transform: `scale(${0.6 + 0.4 * logo})`, opacity: logo, filter: 'drop-shadow(0 0 40px rgba(242,182,48,0.5))'}}>
        <div style={{position: 'relative', width: 560}}>
          <Logo width={560} />
          <div style={{position: 'absolute', inset: 0, background: `linear-gradient(115deg, transparent ${shine - 10}%, rgba(255,255,255,0.85) ${shine}%, transparent ${shine + 10}%)`, WebkitMaskImage: `url(${LOGO})`, WebkitMaskSize: '100% 100%', mixBlendMode: 'screen'}} />
        </div>
      </div>
      <div style={{position: 'absolute', top: 720, display: 'flex', gap: 16, direction: 'rtl', alignItems: 'center', opacity: flow, transform: `translateY(${(1 - flow) * 30}px)`}}>
        <Pill size={44}>حوالة</Pill>
        <div style={{color: '#FFD85C', fontSize: 56, fontWeight: 900, fontFamily: FONT}}>←</div>
        <Pill size={44}>رسالة</Pill>
        <div style={{color: '#FFD85C', fontSize: 56, fontWeight: 900, fontFamily: FONT}}>←</div>
        <Pill gold size={44}>رصيد</Pill>
      </div>
      <div style={{position: 'absolute', top: 880, width: 1040, opacity: tag}}>
        <Words text="الشحن صار أسهل!" size={120} delay={E('tagline') - from - 4} gold shine />
      </div>
      <div style={{position: 'absolute', top: 1140, fontFamily: FONT, fontWeight: 800, fontSize: 104, color: '#fff', direction: 'ltr', opacity: url, transform: `translateY(${(1 - url) * 40}px)`, textShadow: '0 0 40px rgba(242,182,48,0.55)'}}>
        ahlacard<span style={{color: '#F2B630'}}>.com</span>
      </div>
    </AbsoluteFill>
  );
};

const CUTS = [0, ...['open', 'type', 'cta'].map((k) => S(k as keyof typeof tl.scenes).from), TOTAL];

export const TransferAd: React.FC<{audio?: string}> = ({audio = 'audio/mix-v3-final.wav'}) => (
  <AbsoluteFill style={{backgroundColor: '#050507'}}>
    <Background />
    <Particles count={40} />
    <Shell from={0} to={S('hook').to} first>
      <HookV3 />
    </Shell>
    <Shell from={S('open').from} to={S('amount').to}>
      <ReceiptStage />
    </Shell>
    <Shell from={S('type').from} to={S('reply').to}>
      <ChatStage />
    </Shell>
    <Shell from={S('cta').from} to={TOTAL} last>
      <CtaV3 />
    </Shell>
    <StepHeader />
    <Tray />
    <div style={{position: 'absolute', left: 24, top: 1520}}>
      <Mascot
        size={280}
        mouth={mouth}
        acts={{
          waveUntil: S('hook').to,
          celebrate: [E('verified'), E('verified') + 50],
          slams: [E('verified'), E('replyIn')],
          ctaFrom: S('cta').from,
          winkAt: T(tl.total) - 40,
        }}
      />
    </div>
    <CutFlashes cuts={CUTS} />
    <FilmFinish />
    <Audio src={staticFile(audio)} />
  </AbsoluteFill>
);
