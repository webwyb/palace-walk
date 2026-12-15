// Same blur-slide grammar as Caption, compact and centred under the browser window.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../lib/Polish';
import { C, F, alpha } from '../tokens';

export const CompactCaption: React.FC<{ main: { text: string; accent?: boolean }[]; sub?: string; dur: number; start?: number }> = ({ main, sub, dur, start = 6 }) => {
  const f = useCurrentFrame();
  const out = ramp(f, dur - 10, 10, EASE.swift);
  const sp = ramp(f, start + 12, 20, EASE.out);
  return (
    <>
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 300, opacity: (1 - out) * ramp(f, 0, 16, EASE.smooth),
      backdropFilter: 'blur(14px)', WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, #000 34%)', maskImage: 'linear-gradient(180deg, transparent 0%, #000 34%)',
      background: `linear-gradient(180deg, ${alpha(C.inkDeep, 0.2)} 0%, ${alpha(C.inkDeep, 0.9)} 40%, ${alpha(C.inkDeep, 0.94)} 100%)` }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 902, display: 'flex', flexDirection: 'column', alignItems: 'center', color: C.ivory, opacity: 1 - out, filter: out > 0.001 ? `blur(${out * 6}px)` : undefined }}>
      <div style={{ display: 'flex', fontFamily: F.zh, fontSize: 56, fontWeight: 700, letterSpacing: '0.08em', lineHeight: 1.1 }}>
        {main.map((c, i) => {
          const p = ramp(f, start + i * 4, 22, EASE.out);
          return <span key={i} style={{ display: 'inline-block', opacity: p, transform: `translateY(${(1 - p) * 22}px)`, filter: p < 0.999 ? `blur(${(1 - p) * 12}px)` : undefined, color: c.accent ? C.gilt : undefined }}>{c.text}</span>;
        })}
      </div>
      {sub && <div style={{ marginTop: 16, fontFamily: F.zh, fontSize: 32, letterSpacing: '0.12em', color: alpha(C.ivory, 0.78), opacity: sp, transform: `translateY(${(1 - sp) * 12}px)`, filter: sp < 0.999 ? `blur(${(1 - sp) * 6}px)` : undefined }}>{sub}</div>}
    </div>
    </>
  );
};
