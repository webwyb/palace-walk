// brand-ink-open (opening/brand-ink-open) re-skinned with palace-walk's own identity:
// registration cross draws (v 0→9f, h 8→18f, fade 24→34f) → 故 宫 calligraphy glyph letterpress
// (scale 1.6→1 + blur 6→0, 12f each) with a gilt under-glint → 云游 seal stamps → kicker types on →
// complete lockup holds > 1s → 7f lift + shrink + fade.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { EASE, Grain, Vignette, ramp } from '../lib/Polish';
import { C, F, alpha } from '../tokens';

const KICKER = '紫禁城 · 三维光影漫游';
const OUT = 110;

export const Open: React.FC = () => {
  const frame = useCurrentFrame();
  const vDraw = interpolate(frame, [0, 9], [100, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.3, 0, 0.2, 1) });
  const hDraw = interpolate(frame, [8, 18], [100, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.linear });
  const crossFade = interpolate(frame, [24, 34], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // CJK kicker: 1.6f per glyph (decorative; Latin 0.7f/char would flash Chinese by too fast to read)
  const perChar = 1.6, kickStart = 34;
  const kickChars = Math.floor(Math.max(0, frame - kickStart) / perChar);
  const kickDone = kickStart + KICKER.length * perChar;
  const cursorOn = frame >= kickStart && (frame < kickDone || (frame < 100 && Math.floor((frame - kickDone) / 2) % 2 === 0));

  const seal = ramp(frame, 28, 10, EASE.overshoot);
  const brandOut = interpolate(frame, [OUT, OUT + 7], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.4, 0, 0.5, 1) });
  const bgIn = ramp(frame, 0, 24, EASE.out);

  return (
    <AbsoluteFill style={{ background: C.inkDeep }}>
      <AbsoluteFill style={{ opacity: bgIn * (1 - ramp(frame, 100, 19, EASE.smooth)), background: `radial-gradient(ellipse 60% 55% at 50% 46%, #2c2621 0%, ${C.ink} 48%, ${C.inkDeep} 100%)` }} />
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ textAlign: 'center', opacity: 1 - brandOut, transform: `translateY(${-brandOut * 40}px) scale(${1 - brandOut * 0.12})` }}>
          <svg width={64} height={64} viewBox="0 0 64 64" style={{ display: 'block', margin: '0 auto 30px', opacity: crossFade }}>
            <line x1={32} y1={2} x2={32} y2={62} stroke={C.vermilion} strokeWidth={5} strokeLinecap="round" pathLength={100} strokeDasharray={100} strokeDashoffset={vDraw} />
            <line x1={2} y1={32} x2={62} y2={32} stroke={C.gilt} strokeWidth={5} strokeLinecap="round" pathLength={100} strokeDasharray={100} strokeDashoffset={hDraw} />
          </svg>
          <div style={{ display: 'inline-flex', alignItems: 'flex-start', gap: 18 }}>
            <div style={{ fontFamily: F.calli, fontSize: 236, color: C.ivory, lineHeight: 1, display: 'inline-flex', alignItems: 'flex-end', letterSpacing: '0.04em' }}>
              {['故', '宫'].map((ch, i) => {
                const delay = 10 + i * 3;
                const t = interpolate(frame, [delay, delay + 12], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.2, 0.7, 0.25, 1) });
                const gc = delay + 12;
                const glint = interpolate(frame, [gc - 4, gc, gc + 4], [0, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
                return (
                  <span key={i} style={{ position: 'relative', display: 'inline-block', opacity: t, transform: `scale(${1.6 - 0.6 * t})`, transformOrigin: 'center bottom', filter: `blur(${(1 - t) * 6}px)` }}>
                    {ch}
                    <span style={{ position: 'absolute', left: '50%', bottom: 4, transform: 'translateX(-50%)', width: `${glint * 100}%`, height: 3, background: C.gilt, opacity: glint, borderRadius: 2 }} />
                  </span>
                );
              })}
            </div>
            {/* 云游 seal, same mark as the site's title lockup */}
            <div style={{
              marginTop: 34, width: 58, height: 112, borderRadius: 7, background: C.vermilion, display: 'flex', alignItems: 'center', justifyContent: 'center',
              opacity: Math.min(1, seal * 1.4), transform: `scale(${(1.35 - 0.35 * seal).toFixed(4)}) rotate(${(1 - seal) * -6}deg)`,
              boxShadow: `0 0 0 1.5px ${alpha(C.gilt, 0.25)} inset`,
            }}>
              <Img src={staticFile('seal.png')} style={{ width: 40, height: 'auto' }} />
            </div>
          </div>
          <div style={{ fontFamily: F.zh, fontSize: 34, letterSpacing: '0.5em', color: alpha(C.gilt, 0.92), marginTop: 30, height: 40, display: 'flex', justifyContent: 'center', alignItems: 'center', paddingLeft: '0.5em' }}>
            <span style={{ whiteSpace: 'pre' }}>{KICKER.slice(0, kickChars)}</span>
            <span style={{ display: 'inline-block', width: 4, height: 34, marginLeft: 2, background: C.vermilion, opacity: cursorOn ? 0.9 : 0 }} />
          </div>
        </div>
      </AbsoluteFill>
      <Vignette strength={0.5} color={C.inkDeep} />
      <Grain opacity={0.07} step={2} blend="soft-light" />
    </AbsoluteFill>
  );
};
