import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import boxesData from '../../public/transfer/boxes.json';
import {easeInOut, FONT} from '../theme';
import {clamp, E, Pill, ramp, S, TapAt} from './helpers';

/**
 * The real transfer receipt (privacy-blurred: only bank header, sender and amount are readable),
 * filmed by a virtual camera: overview → zoom on the sender → pan to the amount.
 */
type Box = [number, number, number, number];
const BOX = boxesData.boxes as unknown as Record<'header' | 'sender' | 'amount', Box>;
const [RW, RH] = boxesData.size as [number, number];

type Cam = {s: number; cx: number; cy: number; px: number; py: number};
const OVER: Cam = {s: 1000 / RW, cx: RW / 2, cy: RH / 2, px: 540, py: 930};
const center = (b: Box) => ({cx: (b[0] + b[2]) / 2, cy: (b[1] + b[3]) / 2});
const SENDER: Cam = {s: 1.3, ...center(BOX.sender), px: 540, py: 860};
const AMOUNT: Cam = {s: 1.3, cx: center(BOX.amount).cx + 60, cy: center(BOX.amount).cy, px: 540, py: 860};

const mix = (a: Cam, b: Cam, t: number): Cam => ({
  s: a.s + (b.s - a.s) * t,
  cx: a.cx + (b.cx - a.cx) * t,
  cy: a.cy + (b.cy - a.cy) * t,
  px: a.px + (b.px - a.px) * t,
  py: a.py + (b.py - a.py) * t,
});
const toScreen = (c: Cam, x: number, y: number) => ({x: c.px + c.s * (x - c.cx), y: c.py + c.s * (y - c.cy)});

export const useReceiptCam = (f: number): Cam => {
  const zs = interpolate(f, [S('sender').from, S('sender').from + 20], [0, 1], {easing: easeInOut, ...clamp});
  const za = interpolate(f, [S('amount').from, S('amount').from + 16], [0, 1], {easing: easeInOut, ...clamp});
  return za > 0 ? mix(SENDER, AMOUNT, za) : mix(OVER, SENDER, zs);
};

const Highlight: React.FC<{cam: Cam; b: Box; p: number; label: string}> = ({cam, b, p, label}) => {
  const f = useCurrentFrame();
  const a = toScreen(cam, b[0] - 14, b[1] - 10);
  const z = toScreen(cam, b[2] + 14, b[3] + 10);
  const pulse = 1 + Math.sin(f / 6) * 0.012;
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: a.x,
          top: a.y,
          width: z.x - a.x,
          height: z.y - a.y,
          borderRadius: 18,
          border: '6px solid #FFD85C',
          boxShadow: `0 0 0 3000px rgba(0,0,0,${0.55 * p}), 0 0 40px rgba(255,216,92,0.9)`,
          opacity: p,
          transform: `scale(${(1.25 - 0.25 * p) * pulse})`,
        }}
      />
      <div style={{position: 'absolute', left: 0, right: 0, top: a.y - 92, display: 'flex', justifyContent: 'center'}}>
        <Pill p={p} gold size={46}>
          {label}
        </Pill>
      </div>
    </>
  );
};

export const ReceiptStage: React.FC = () => {
  const f = useCurrentFrame();
  const cam = useReceiptCam(f);
  const o = S('open');
  const enter = ramp(f, o.from - 4, 22);
  const scan = interpolate(f, [o.from + 22, o.from + 70], [0, 1], clamp);
  const top = toScreen(cam, 0, 0);
  const bottom = toScreen(cam, 0, RH);
  const hlS = ramp(f, S('sender').from + 16, 12) * (1 - ramp(f, S('amount').from, 8));
  const hlA = ramp(f, S('amount').from + 14, 12);
  const sBottom = toScreen(cam, 0, BOX.sender[3]).y;
  const aBottom = toScreen(cam, 0, BOX.amount[3]).y;
  const copyP = ramp(f, E('copyTap') - 14, 10) * (1 - ramp(f, E('copied') + 18, 8));
  const copied = ramp(f, E('copied'), 10) * (1 - ramp(f, S('amount').from, 8));
  const conv = ramp(f, E('amountChip') - 10, 12);
  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: RW,
          height: RH,
          transformOrigin: '0 0',
          transform: `translate(${cam.px - cam.s * cam.cx}px, ${cam.py - cam.s * cam.cy + (1 - enter) * 900}px) scale(${cam.s})`,
          opacity: enter,
        }}
      >
        <div style={{width: RW, height: RH, borderRadius: 60, overflow: 'hidden', background: '#fff', boxShadow: '0 80px 200px rgba(0,0,0,0.8), 0 0 0 10px rgba(242,182,48,0.9), 0 0 160px rgba(242,182,48,0.35)'}}>
          <Img src={staticFile('transfer/receipt.png')} style={{width: RW, height: RH, display: 'block'}} />
        </div>
      </div>
      {/* privacy scan line + chip (overview) */}
      {scan > 0 && scan < 1 ? (
        <div
          style={{
            position: 'absolute',
            left: 40,
            right: 40,
            top: top.y + (bottom.y - top.y) * scan,
            height: 8,
            borderRadius: 4,
            background: 'linear-gradient(90deg, transparent, #FFD85C, transparent)',
            boxShadow: '0 0 30px #F2B630',
          }}
        />
      ) : null}
      <div style={{position: 'absolute', left: 0, right: 0, top: bottom.y + 40, display: 'flex', justifyContent: 'center'}}>
        <Pill p={ramp(f, o.from + 60, 12) * (1 - ramp(f, S('sender').from, 8))} size={40}>
          🔒 تم إخفاء البيانات الخاصة
        </Pill>
      </div>
      {/* sender: highlight + copy */}
      {hlS > 0 ? <Highlight cam={cam} b={BOX.sender} p={hlS} label="اسم المرسل" /> : null}
      <div style={{position: 'absolute', left: 0, right: 0, top: sBottom + 50, display: 'flex', justifyContent: 'center'}}>
        <Pill p={copyP} size={50}>
          📋 نسخ
        </Pill>
      </div>
      <TapAt x={540} y={sBottom + 88} at={E('copyTap')} />
      <div style={{position: 'absolute', left: 0, right: 0, top: sBottom + 50, display: 'flex', justifyContent: 'center'}}>
        <Pill p={copied} gold size={48}>
          ✓ تم نسخ الاسم
        </Pill>
      </div>
      {/* amount: highlight + conversion to the number you type */}
      {hlA > 0 ? <Highlight cam={cam} b={BOX.amount} p={hlA} label="المبلغ" /> : null}
      <div style={{position: 'absolute', left: 0, right: 0, top: aBottom + 60, display: 'flex', justifyContent: 'center', gap: 22, direction: 'ltr', alignItems: 'center', opacity: conv, transform: `translateY(${(1 - conv) * 30}px)`}}>
        <Pill size={50} style={{direction: 'ltr'}}>3.600,00 TRY</Pill>
        <div style={{fontFamily: FONT, fontSize: 70, color: '#FFD85C', fontWeight: 900}}>➜</div>
        <Pill gold size={62} style={{direction: 'ltr'}}>3600</Pill>
      </div>
    </AbsoluteFill>
  );
};
