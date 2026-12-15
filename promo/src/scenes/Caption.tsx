// blur-slide (typography/blur-slide) adapted for Chinese captions over footage:
// semantic chunks (not per-glyph), y/blur/opacity share ONE progress p with EASE.out,
// main 22f per chunk / 4f stagger, sub 20f / 2.4f stagger starting before the main settles.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../lib/Polish';
import { C, F, alpha } from '../tokens';

type Chunk = { text: string; accent?: boolean };
const Words: React.FC<{ chunks: Chunk[]; start: number; gap: number; dur: number; dy: number; blur: number; style: React.CSSProperties }> = ({ chunks, start, gap, dur, dy, blur, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: 'flex', alignItems: 'baseline', whiteSpace: 'nowrap', ...style }}>
      {chunks.map((c, i) => {
        const p = ramp(f, start + i * gap, dur, EASE.out);
        return (
          <span key={i} style={{
            display: 'inline-block', opacity: p, transform: `translateY(${((1 - p) * dy).toFixed(2)}px)`,
            filter: p >= 0.999 ? undefined : `blur(${((1 - p) * blur).toFixed(2)}px)`,
            color: c.accent ? C.gilt : undefined,
          }}>{c.text}</span>
        );
      })}
    </div>
  );
};

export const Caption: React.FC<{
  kicker: string; main: Chunk[]; sub?: string[]; start?: number; dur: number; align?: 'left' | 'center'; scrim?: boolean; size?: number; scrimMax?: number;
}> = ({ kicker, main, sub = [], start = 8, dur, align = 'left', scrim = true, size = 76, scrimMax = 0.78 }) => {
  const f = useCurrentFrame();
  const out = ramp(f, dur - 12, 12, EASE.swift); // exit faster than entrance
  const kick = ramp(f, start - 4, 18, EASE.out);
  const rule = ramp(f, start - 4, 26, EASE.snappy);
  const center = align === 'center';
  const subStart = start + 14;
  const scrimIn = ramp(f, Math.max(0, start - 14), 22, EASE.smooth); // scrim eases in ahead of the text, never pops
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 1 - out, filter: out > 0.001 ? `blur(${(out * 8).toFixed(2)}px)` : undefined }}>
      {scrim && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 520, opacity: scrimIn, background: `linear-gradient(180deg, ${alpha(C.inkDeep, 0)} 0%, ${alpha(C.inkDeep, scrimMax * 0.5)} 45%, ${alpha(C.inkDeep, scrimMax)} 100%)` }} />}
      <div style={{
        position: 'absolute', left: center ? 0 : 132, right: center ? 0 : undefined, bottom: 112,
        display: 'flex', flexDirection: 'column', alignItems: center ? 'center' : 'flex-start',
        color: C.ivory, textShadow: `0 2px 24px ${alpha(C.inkDeep, 0.55)}`,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, opacity: kick, transform: `translateY(${((1 - kick) * 14).toFixed(2)}px)`, marginBottom: 26 }}>
          <span style={{ width: 13, height: 13, background: C.vermilion, display: 'inline-block', boxShadow: `0 0 0 1px ${alpha(C.gilt, 0.35)}` }} />
          <span style={{ fontFamily: F.zh, fontSize: 32, fontWeight: 600, letterSpacing: '0.42em', color: C.gilt }}>{kicker}</span>
          <span style={{ width: 120 * rule, height: 1.5, background: alpha(C.gilt, 0.6), display: 'inline-block' }} />
        </div>
        <Words chunks={main} start={start} gap={4} dur={22} dy={size * 0.38} blur={14}
          style={{ fontFamily: F.zh, fontSize: size, fontWeight: 700, letterSpacing: '0.06em', lineHeight: 1.1 }} />
        {sub.length > 0 && (
          <Words chunks={sub.map((t) => ({ text: t }))} start={subStart} gap={2.4} dur={20} dy={14} blur={7}
            style={{ fontFamily: F.zh, fontSize: 34, fontWeight: 400, letterSpacing: '0.08em', color: alpha(C.ivory, 0.86), marginTop: 26 }} />
        )}
      </div>
    </div>
  );
};
