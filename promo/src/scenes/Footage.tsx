import React from 'react';
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../lib/Polish';
import { C } from '../tokens';

// Full-bleed real render. `push` adds a very slow scale (1 → 1+push) so held frames never read as dead.
export const Footage: React.FC<{ src: string; startFrom?: number; push?: number; dur: number; fadeIn?: number; fadeOut?: number }> = ({ src, startFrom = 0, push = 0, dur, fadeIn = 0, fadeOut = 0 }) => {
  const f = useCurrentFrame();
  const s = 1 + push * ramp(f, 0, dur, EASE.smooth);
  const o = (fadeIn ? ramp(f, 0, fadeIn, EASE.swift) : 1) * (fadeOut ? 1 - ramp(f, dur - fadeOut, fadeOut, EASE.swift) : 1);
  return (
    <AbsoluteFill style={{ opacity: o, background: C.inkDeep }}>
      <OffthreadVideo src={staticFile(`footage/${src}`)} startFrom={startFrom} muted
        style={{ width: 1920, height: 1080, transform: `scale(${s.toFixed(5)})` }} />
    </AbsoluteFill>
  );
};
