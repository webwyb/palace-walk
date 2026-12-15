// before-after-slider-scrub (data/before-after-slider-scrub): same camera path rendered twice
// (clear vs snow), bar flings 6.5%→76% in 12f, bounces to 70%, holds, slow-scrubs to 40% over 48f
// (≈5:1 speed ratio), handle squashes with speed, true stillness from f110.
// Both states are real renders — "before" is not degraded, it is simply the clear afternoon.
import React from 'react';
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame } from 'remotion';
import { EASE, SpeedBlur, mix, ramp, velocity } from '../lib/Polish';
import { C, F, alpha } from '../tokens';

const PRE = 10, T0 = 14, FLING = 26, BOUNCE = 38, HOLD = 56, SCRUB = 104;
const posAt = (f: number): number => {
  if (f < T0) return mix(8, 6.5, ramp(f, PRE, T0 - PRE, EASE.smooth));
  if (f < FLING) return mix(6.5, 76, ramp(f, T0, FLING - T0, EASE.out));
  if (f < BOUNCE) return mix(76, 70, ramp(f, FLING, BOUNCE - FLING, EASE.smooth));
  if (f < HOLD) return 70;
  return mix(70, 40, ramp(f, HOLD, SCRUB - HOLD, EASE.smooth));
};
const W = 1920, H = 1080;

const Tag: React.FC<{ label: string; x: number; lit?: boolean }> = ({ label, x, lit }) => (
  <div style={{
    position: 'absolute', left: x, top: 64, height: 56, padding: '0 26px 0 20px', display: 'flex', alignItems: 'center', gap: 14,
    borderRadius: 28, background: C.glass, border: `1px solid ${alpha(C.gilt, lit ? 0.5 : 0.2)}`,
    fontFamily: F.zh, fontSize: 32, fontWeight: 600, letterSpacing: '0.22em', color: lit ? C.gilt : C.ivory, whiteSpace: 'nowrap',
  }}>
    <span style={{ width: 10, height: 10, borderRadius: 5, background: lit ? C.vermilion : alpha(C.ivory, 0.6) }} />
    {label}
  </div>
);

export const WeatherSlider: React.FC = () => {
  const frame = useCurrentFrame();
  const p = posAt(frame);
  const x = (p / 100) * W;
  const vx = velocity((f) => (posAt(f) / 100) * W, frame);
  const speed = Math.abs(vx);
  const squish = 1 + Math.min(speed / 110, 1) * 0.18;
  const press = 1 - 0.06 * Math.sin(Math.PI * ramp(frame, PRE, FLING - PRE, EASE.linear));
  const v = { position: 'absolute' as const, inset: 0, width: W, height: H };
  return (
    <AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}>
      <OffthreadVideo src={staticFile('footage/snowroof.mp4')} muted style={v} />
      <Tag label="晴 · 午后" x={1610 - 40} />
      <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 ${W - x}px 0 0)` }}>
        <OffthreadVideo src={staticFile('footage/snowroofS.mp4')} muted style={v} />
        <Tag label="落雪" x={64} lit />
      </div>
      <div style={{ position: 'absolute', left: x - 24, top: 0, width: 24, height: H, background: `linear-gradient(90deg, ${alpha(C.inkDeep, 0)}, ${alpha(C.inkDeep, 0.12)})` }} />
      <SpeedBlur vx={vx} amount={0.12} max={14}>
        <div style={{ position: 'absolute', left: x - 1, top: 0, width: 2, height: H, background: C.ivory, boxShadow: `0 0 0 1px ${alpha(C.inkDeep, 0.12)}, 0 0 22px ${alpha(C.inkDeep, 0.3)}` }} />
        <div style={{
          position: 'absolute', left: x - 38, top: H / 2 - 38, width: 76, height: 76, borderRadius: 38,
          background: C.glass, border: `1.5px solid ${alpha(C.gilt, 0.6)}`, boxShadow: `0 ${8 + speed / 10}px ${24 + speed / 5}px ${alpha(C.inkDeep, 0.45)}`,
          transform: `scale(${press * squish}, ${press})`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box',
        }}>
          <svg width={36} height={20} viewBox="0 0 36 20">
            <path d="M11 3 L4 10 L11 17" fill="none" stroke={C.gilt} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M25 3 L32 10 L25 17" fill="none" stroke={C.gilt} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </SpeedBlur>
    </AbsoluteFill>
  );
};
