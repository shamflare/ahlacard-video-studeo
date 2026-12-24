import React from 'react';
import {AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {LOGO} from '../components/Props';
import {Coin} from '../components/Props';
import {easeOut, FONT} from '../theme';
import {clamp, E, Pill, ramp, S, TapAt} from './helpers';

/**
 * A chat group (dark messenger style, Arabic RTL layout: my messages on the left,
 * incoming on the right) showing: paste name ␣ type amount ␣ 📌 → send → verify → reply.
 */
export const NAME = 'MUHAMMED ELMUHAMMED';
export const AMOUNT = '3600';
const PX = 40, PY = 330, PW = 1000, PH = 1100; // chat panel
const INPUT_Y = PY + PH - 112; // input bar top
export const INPUT_CENTER = {x: 600, y: INPUT_Y + 52};
const EMOJI = "'Noto Color Emoji'";

const Space: React.FC<{p: number; hide: number}> = ({p, hide}) => (
  <span style={{position: 'relative', display: 'inline-block', width: 30, height: 40, verticalAlign: 'middle', opacity: p}}>
    <span style={{position: 'absolute', left: 3, right: 3, bottom: 2, height: 12, borderLeft: '4px solid #FFD85C', borderRight: '4px solid #FFD85C', borderBottom: '4px solid #FFD85C', opacity: 1 - hide}} />
    <span
      style={{
        position: 'absolute',
        bottom: 58,
        left: '50%',
        transform: `translateX(-50%) scale(${0.6 + 0.4 * p})`,
        fontFamily: FONT,
        fontWeight: 800,
        fontSize: 30,
        color: '#140d02',
        background: '#FFD85C',
        borderRadius: 12,
        padding: '0 12px 4px',
        whiteSpace: 'nowrap',
        opacity: 1 - hide,
        boxShadow: '0 0 20px rgba(255,216,92,0.8)',
      }}
    >
      فراغ
    </span>
  </span>
);

const Ticks: React.FC<{blue: boolean}> = ({blue}) => (
  <svg width={30} height={18} viewBox="0 0 30 18" style={{marginLeft: 6}}>
    <path d="M1 9l5 5L16 3M12 12l2 2L25 3" stroke={blue ? '#53BDEB' : '#8696A0'} strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const MyMessage: React.FC<{blue: boolean}> = ({blue}) => (
  <div style={{background: '#005C4B', color: '#E9EDEF', borderRadius: 22, borderTopLeftRadius: 6, padding: '14px 22px 10px', fontFamily: FONT, fontSize: 40, fontWeight: 600, direction: 'ltr', boxShadow: '0 4px 14px rgba(0,0,0,0.35)', display: 'inline-block'}}>
    {NAME} {AMOUNT} <span style={{fontFamily: EMOJI}}>📌</span>
    <div style={{display: 'flex', justifyContent: 'flex-end', alignItems: 'center', fontSize: 24, color: '#9FC6BC', marginTop: 2}}>
      20:35 <Ticks blue={blue} />
    </div>
  </div>
);

const Reply: React.FC = () => (
  <div style={{background: '#202C33', color: '#E9EDEF', borderRadius: 22, borderTopRightRadius: 6, padding: '12px 20px 10px', fontFamily: FONT, direction: 'rtl', maxWidth: 820, boxShadow: '0 4px 14px rgba(0,0,0,0.35)'}}>
    <div style={{color: '#FFD85C', fontWeight: 800, fontSize: 30}}>أهلا كارد</div>
    <div style={{background: '#1A2329', borderRadius: 12, borderRight: '6px solid #06CF9C', padding: '8px 16px', margin: '6px 0 10px'}}>
      <div style={{color: '#06CF9C', fontWeight: 800, fontSize: 26}}>أنت</div>
      <div style={{direction: 'ltr', textAlign: 'right', fontSize: 28, color: '#AEBAC1'}}>
        {NAME} {AMOUNT} <span style={{fontFamily: EMOJI}}>📌</span>
      </div>
    </div>
    <div style={{fontSize: 38, fontWeight: 600, lineHeight: 1.5}}>
      <span style={{fontFamily: EMOJI}}>✅</span> تم شحن محفظتكم بمبلغ 3,600.00 ليرة تركية (₺) بنجاح <span style={{fontFamily: EMOJI}}>💙</span>
    </div>
    <div style={{fontSize: 24, color: '#8696A0', textAlign: 'left', direction: 'ltr'}}>20:35</div>
  </div>
);

const Typing: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{background: '#202C33', borderRadius: 22, borderTopRightRadius: 6, padding: '22px 28px', display: 'inline-flex', gap: 10}}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{width: 16, height: 16, borderRadius: 8, background: '#8696A0', transform: `translateY(${Math.sin((f - i * 4) / 3) * 5}px)`}} />
      ))}
    </div>
  );
};

export const ChatStage: React.FC = () => {
  const f = useCurrentFrame();
  const enter = ramp(f, S('type').from - 6, 20);
  const focus = f >= E('groupFocus');
  // input content
  const pName = ramp(f, E('name'), 6);
  const pS1 = ramp(f, E('space1'), 6);
  const digits = Math.max(0, Math.min(4, Math.floor((f - E('amount')) / 5) + 1));
  const pS2 = ramp(f, E('space2'), 6);
  const pPin = ramp(f, E('pin'), 6);
  const sent = f >= E('sendTap') + 3;
  const hideMarks = ramp(f, E('sendTap') - 8, 8);
  // bubbles
  const fly = interpolate(f, [E('sendTap') + 3, E('sendTap') + 20], [0, 1], {easing: easeOut, ...clamp});
  const typingIn = ramp(f, S('verify').from + 6, 8) * (1 - ramp(f, E('replyIn'), 6));
  const reply = ramp(f, E('replyIn'), 12);
  const myY = -130 * ramp(f, S('verify').from + 2, 10) - 250 * reply; // pushed up by the typing indicator, then the reply
  // verification overlay
  const vIn = ramp(f, S('verify').from + 10, 14) * (1 - ramp(f, E('replyIn') - 10, 10));
  const verified = ramp(f, E('verified'), 10);
  const wallet = ramp(f, E('walletUp'), 14) * (1 - ramp(f, E('replyIn') - 10, 10));
  const fmt = ramp(f, S('type').from + 30, 14) * (1 - ramp(f, E('sendTap'), 10));
  const tokenOn = (at: number) => (f >= at ? 1 : 0.35);
  const menu = ramp(f, E('pasteMenu'), 6) * (1 - ramp(f, E('name') - 2, 4));
  const caret = focus && !sent && Math.floor(f / 15) % 2 === 0;
  return (
    <AbsoluteFill style={{opacity: enter, transform: `translateY(${(1 - enter) * 160}px)`}}>
      {/* panel */}
      <div style={{position: 'absolute', left: PX, top: PY, width: PW, height: PH, borderRadius: 48, overflow: 'hidden', background: 'radial-gradient(circle at 30% 20%, #13222B, #0B141A 60%)', border: '5px solid #F2B630', boxShadow: '0 60px 160px rgba(0,0,0,0.8), 0 0 90px rgba(242,182,48,0.3)'}}>
        {/* header */}
        <div style={{height: 130, background: '#202C33', display: 'flex', alignItems: 'center', gap: 22, padding: '0 34px', direction: 'rtl'}}>
          <div style={{width: 86, height: 86, borderRadius: 43, background: '#0B0B0E', border: '3px solid #F2B630', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden'}}>
            <Img src={LOGO} style={{width: 66}} />
          </div>
          <div style={{fontFamily: FONT}}>
            <div style={{color: '#E9EDEF', fontSize: 40, fontWeight: 800}}>مجموعة الشحن · أهلا كارد</div>
            <div style={{color: '#8696A0', fontSize: 28}}>{typingIn > 0.5 ? 'أهلا كارد يكتب…' : 'أنت، أهلا كارد'}</div>
          </div>
        </div>
        {/* date chip */}
        <div style={{display: 'flex', justifyContent: 'center', marginTop: 26}}>
          <div style={{background: '#182229', color: '#8696A0', fontFamily: FONT, fontSize: 26, padding: '4px 22px 8px', borderRadius: 14}}>اليوم</div>
        </div>
        {/* my message (left in RTL) */}
        {sent ? (
          <div style={{position: 'absolute', left: 30, top: INPUT_Y - PY - 150 + myY + (1 - fly) * 120, transform: `scale(${0.7 + 0.3 * fly})`, transformOrigin: '0 100%', opacity: fly}}>
            <MyMessage blue={f >= E('verified')} />
          </div>
        ) : null}
        {/* typing indicator / reply (right in RTL) */}
        {typingIn > 0 ? (
          <div style={{position: 'absolute', right: 30, top: INPUT_Y - PY - 130, opacity: typingIn}}>
            <Typing />
          </div>
        ) : null}
        {reply > 0 ? (
          <div style={{position: 'absolute', right: 30, top: INPUT_Y - PY - 370 + (1 - reply) * 120, opacity: reply, transform: `scale(${0.8 + 0.2 * reply})`, transformOrigin: '100% 100%'}}>
            <Reply />
          </div>
        ) : null}
        {/* input bar */}
        <div style={{position: 'absolute', left: 0, right: 0, top: INPUT_Y - PY, height: 112, background: '#111B21', display: 'flex', alignItems: 'center', gap: 18, padding: '0 22px'}}>
          <div style={{width: 84, height: 84, borderRadius: 42, background: '#00A884', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: f >= E('pin') && !sent ? `0 0 ${20 + Math.sin(f / 4) * 12}px #00E0A8` : undefined}}>
            <svg width={44} height={44} viewBox="0 0 24 24">
              <path d="M3 20l18-8L3 4v6l12 2-12 2z" fill="#fff" transform="rotate(180 12 12)" />
            </svg>
          </div>
          <div style={{flex: 1, height: 84, borderRadius: 42, background: '#2A3942', display: 'flex', alignItems: 'center', padding: '0 30px', direction: 'ltr', fontFamily: FONT, fontSize: 40, fontWeight: 600, color: '#E9EDEF', border: focus && !sent ? '3px solid rgba(0,168,132,0.8)' : '3px solid transparent'}}>
            {!sent ? (
              <>
                {pName > 0 ? <span style={{opacity: pName, textShadow: pName < 1 ? '0 0 20px #FFD85C' : undefined}}>{NAME}</span> : null}
                {pS1 > 0 ? <Space p={pS1} hide={hideMarks} /> : null}
                {digits > 0 && f >= E('amount') ? <span>{AMOUNT.slice(0, digits)}</span> : null}
                {pS2 > 0 ? <Space p={pS2} hide={hideMarks} /> : null}
                {pPin > 0 ? <span style={{fontFamily: EMOJI, display: 'inline-block', transform: `scale(${0.4 + 0.6 * pPin + Math.sin(pPin * Math.PI) * 0.4})`}}>📌</span> : null}
                {caret ? <span style={{display: 'inline-block', width: 3, height: 44, background: '#00A884', marginLeft: 2}} /> : null}
                {pName <= 0 ? <span style={{color: '#8696A0', fontSize: 34}}>{''}</span> : null}
              </>
            ) : null}
          </div>
        </div>
        {/* paste menu */}
        {menu > 0 ? (
          <div style={{position: 'absolute', left: 150, top: INPUT_Y - PY - 96, opacity: menu, transform: `scale(${0.8 + 0.2 * menu})`}}>
            <div style={{background: '#233138', color: '#E9EDEF', fontFamily: FONT, fontSize: 36, fontWeight: 700, borderRadius: 16, padding: '10px 34px 14px', boxShadow: '0 8px 30px rgba(0,0,0,0.6)'}}>لصق</div>
          </div>
        ) : null}
      </div>
      <TapAt x={PX + 150 + 80} y={INPUT_Y - 96 + 34} at={E('name') - 6} />
      <TapAt x={PX + 22 + 42} y={INPUT_Y + 56} at={E('sendTap')} />

      {/* format guide card (above the input) */}
      {fmt > 0 ? (
        <div style={{position: 'absolute', left: PX + 40, right: 1080 - PX - PW + 40, top: INPUT_Y - 290, opacity: fmt, transform: `translateY(${(1 - fmt) * 40}px)`}}>
          <div style={{background: 'rgba(10,9,6,0.92)', border: '3px solid #F2B630', borderRadius: 30, padding: '18px 24px 22px', boxShadow: '0 0 50px rgba(242,182,48,0.35)'}}>
            <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 34, color: '#FFE08A', direction: 'rtl', textAlign: 'center', marginBottom: 10}}>صيغة الرسالة</div>
            <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, direction: 'ltr'}}>
              {[
                {t: 'الاسم', at: E('name')},
                {t: '␣', at: E('space1'), sp: true},
                {t: 'المبلغ', at: E('amount')},
                {t: '␣', at: E('space2'), sp: true},
                {t: '📌', at: E('pin'), emoji: true},
              ].map((k, i) => (
                <div
                  key={i}
                  style={{
                    fontFamily: k.emoji ? EMOJI : FONT,
                    fontWeight: 900,
                    fontSize: k.sp ? 46 : 42,
                    padding: k.sp ? '0 14px 6px' : '4px 26px 10px',
                    borderRadius: 18,
                    background: f >= k.at ? (k.sp ? '#FFD85C' : 'linear-gradient(180deg,#FFF6D5,#F2B630)') : 'rgba(255,255,255,0.08)',
                    color: f >= k.at ? '#140d02' : '#E9EDEF',
                    opacity: tokenOn(k.at),
                    transform: `scale(${f >= k.at && f < k.at + 8 ? 1.15 : 1})`,
                    boxShadow: f >= k.at ? '0 0 22px rgba(242,182,48,0.6)' : undefined,
                  }}
                >
                  {k.t}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* verification overlay */}
      {vIn > 0 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', justifyContent: 'center', opacity: vIn, transform: `scale(${0.85 + 0.15 * vIn})`}}>
          <div style={{width: 760, background: 'rgba(10,9,6,0.94)', border: '4px solid #F2B630', borderRadius: 44, padding: '40px 30px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24, boxShadow: '0 0 80px rgba(242,182,48,0.45)'}}>
            <div style={{position: 'relative', width: 240, height: 240}}>
              {verified < 1
                ? [0, 1].map((k) => (
                    <div key={k} style={{position: 'absolute', inset: k * 30, borderRadius: '50%', border: '8px solid transparent', borderTopColor: '#F2B630', borderRightColor: k ? 'transparent' : 'rgba(242,182,48,0.4)', transform: `rotate(${f * (k ? -9 : 7)}deg)`, opacity: 1 - verified}} />
                  ))
                : null}
              <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: EMOJI, fontSize: 96, opacity: 1 - verified}}>🧾</div>
              <div style={{position: 'absolute', inset: 20, borderRadius: '50%', background: 'radial-gradient(circle, #2BD47D, #12924F)', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${verified + Math.sin(verified * Math.PI) * 0.25})`, boxShadow: '0 0 60px rgba(43,212,125,0.7)'}}>
                <svg width={120} height={120} viewBox="0 0 24 24">
                  <path d="M5 12.5l4.5 4.5L19 7.5" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>
            <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 52, color: verified > 0.5 ? '#2BD47D' : '#FFE08A', direction: 'rtl'}}>
              {verified > 0.5 ? 'تم التحقق من الحوالة' : 'النظام يتحقق من الحوالة…'}
            </div>
            {verified < 1 ? (
              <div style={{width: 560, height: 14, borderRadius: 7, background: 'rgba(255,255,255,0.1)', overflow: 'hidden'}}>
                <div style={{height: '100%', width: `${interpolate(f, [S('verify').from + 14, E('verified')], [0, 100], clamp)}%`, background: 'linear-gradient(90deg,#C98B12,#FFD85C)'}} />
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* wallet credited */}
      {wallet > 0 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1040, display: 'flex', justifyContent: 'center', opacity: wallet, transform: `translateY(${(1 - wallet) * 60}px)`}}>
          <Pill gold size={64} style={{direction: 'rtl'}}>
            <span style={{fontFamily: EMOJI}}>💳</span> المحفظة <span style={{direction: 'ltr'}}>+3,600.00 ₺</span>
          </Pill>
        </div>
      ) : null}
      {new Array(12).fill(0).map((_, i) => {
        const st = E('walletUp') + i * 2;
        const t = interpolate(f, [st, st + 34], [0, 1], clamp);
        if (t <= 0 || t >= 1) return null;
        const a = random(`wa${i}`) * Math.PI * 2;
        const d = 120 + t * (260 + random(`wd${i}`) * 200);
        return (
          <div key={i} style={{position: 'absolute', left: 540 + Math.cos(a) * d - 35, top: 1080 + Math.sin(a) * d * 0.6 - 35 - t * 120, opacity: Math.sin(t * Math.PI)}}>
            <Coin size={70} spin={f / 4 + i} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
