// ink-bleed-reveal (transition/print-texture-transitions), parameters kept from the demo:
// drop 14–22f (overshoot) → radius 0→1450 over 20–98f Easing.out(quad) with ±8% wobble decaying 78–98f,
// fringe displacement 60→160, ink edge leads by 20–42px, wet halo +110px, new scene develops 1.035→1,
// mask removed at f100 so the tail is truly still. Ink re-toned to the site's warm ink.
import React, { useId } from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { EASE, mix, ramp } from '../lib/Polish';
import { C } from '../tokens';

export const InkBleed: React.FC<{ from: React.ReactNode; to: React.ReactNode; cx?: number; cy?: number }> = ({ from, to, cx = 960, cy = 500 }) => {
  const frame = useCurrentFrame();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const bleedId = `inkBleed-${uid}`, featherId = `inkFeather-${uid}`, haloId = `inkHalo-${uid}`;
  const maskNew = `inkMaskNew-${uid}`, maskInk = `inkMaskInk-${uid}`, maskHalo = `inkMaskHalo-${uid}`;

  const baseR = interpolate(frame, [20, 98], [0, 1450], { easing: Easing.out(Easing.quad), extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const wobbleEnv = interpolate(frame, [78, 98], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const r = Math.max(0, baseR * (1 + 0.08 * Math.sin(frame * 0.32) * wobbleEnv));
  const lead = 20 + 22 * Math.sin(Math.PI * ramp(frame, 20, 78, EASE.linear));
  const rInk = r > 0.5 ? r + lead : 0;
  const rCore = r > 0.5 ? r + lead * 0.45 : 0;
  const rHalo = r > 0.5 ? r + lead + 110 : 0;
  const dispScale = interpolate(frame, [20, 98], [60, 160], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const drop = ramp(frame, 14, 8, EASE.overshoot);
  const dropR = 16 * drop;
  const develop = mix(1.035, 1, ramp(frame, 20, 80, EASE.out));
  const settled = frame >= 100;

  if (settled) return <div style={{ position: 'absolute', inset: 0 }}>{to}</div>;
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0 }}>{from}</div>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, display: 'block' }}>
        <defs>
          <filter id={bleedId} x="-40%" y="-40%" width="180%" height="180%">
            <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" seed="7" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale={dispScale} xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <filter id={featherId} x="-40%" y="-40%" width="180%" height="180%">
            <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" seed="7" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale={dispScale * 1.08} xChannelSelector="R" yChannelSelector="G" result="d" />
            <feGaussianBlur in="d" stdDeviation="3.2" />
          </filter>
          <filter id={`${featherId}c`} x="-40%" y="-40%" width="180%" height="180%">
            <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" seed="7" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale={dispScale * 1.03} xChannelSelector="R" yChannelSelector="G" result="d" />
            <feGaussianBlur in="d" stdDeviation="1" />
          </filter>
          <filter id={haloId} x="-40%" y="-40%" width="180%" height="180%">
            <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="2" seed="7" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale={dispScale * 1.3} xChannelSelector="R" yChannelSelector="G" result="d" />
            <feGaussianBlur in="d" stdDeviation="34" />
          </filter>
          <mask id={maskHalo} maskUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080">
            <rect x="0" y="0" width="1920" height="1080" fill="black" />
            {rHalo > 0 && <circle cx={cx} cy={cy} r={rHalo} fill="white" filter={`url(#${haloId})`} />}
          </mask>
          <mask id={maskInk} maskUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080">
            <rect x="0" y="0" width="1920" height="1080" fill="black" />
            {rInk > 0 && <circle cx={cx} cy={cy} r={rInk} fill="white" filter={`url(#${featherId})`} />}
            {dropR > 0.5 && <circle cx={cx} cy={cy} r={dropR} fill="white" />}
          </mask>
          <mask id={`${maskInk}c`} maskUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080">
            <rect x="0" y="0" width="1920" height="1080" fill="black" />
            {rCore > 0 && <circle cx={cx} cy={cy} r={rCore} fill="white" filter={`url(#${featherId}c)`} />}
            {dropR > 0.5 && <circle cx={cx} cy={cy} r={dropR * 0.86} fill="white" />}
          </mask>
          <mask id={maskNew} maskUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080">
            <rect x="0" y="0" width="1920" height="1080" fill="black" />
            {r > 0.5 && <circle cx={cx} cy={cy} r={r} fill="white" filter={`url(#${bleedId})`} />}
          </mask>
        </defs>
        <rect x="0" y="0" width="1920" height="1080" fill="#3a2f22" opacity={0.14} mask={`url(#${maskHalo})`} />
        <rect x="0" y="0" width="1920" height="1080" fill={C.inkDeep} opacity={0.42} mask={`url(#${maskInk})`} />
        <rect x="0" y="0" width="1920" height="1080" fill={C.inkDeep} opacity={0.88} mask={`url(#${maskInk}c)`} />
        <g mask={`url(#${maskNew})`}>
          <foreignObject x="0" y="0" width="1920" height="1080">
            <div style={{ width: 1920, height: 1080, position: 'relative', transform: `scale(${develop})`, transformOrigin: `${cx}px ${cy}px` }}>{to}</div>
          </foreignObject>
        </g>
      </svg>
      {/* foreignObject composites the new scene slightly washed out; once the ink covers the frame,
          crossfade the plain layer in so the f100 mask removal is invisible (no luma jump). */}
      {frame >= 64 && (
        <div style={{ position: 'absolute', inset: 0, opacity: ramp(frame, 64, 34, EASE.smooth) }}>
          <div style={{ position: 'absolute', inset: 0, transform: `scale(${develop})`, transformOrigin: `${cx}px ${cy}px` }}>{to}</div>
        </div>
      )}
    </div>
  );
};
