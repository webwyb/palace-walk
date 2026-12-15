// Closing lockup. The hero is a palace plaque (匾额): deep lacquer ground, double gilt border,
// 故宫 in calligraphy. light-play-moves · B sheen-sweep: one 115° highlight band (wide 0.14 +
// core 0.5, screen) crosses the plaque once (58–90f, EASE.swift) while the plaque turns toward
// the light — the physical motive for the glint. Clipped by the plaque's radius, mounted only
// during the sweep. Then the address types in and the frame holds > 1s.
import React from 'react';
import { AbsoluteFill, Img, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { EASE, Grain, Vignette, mix, ramp } from '../lib/Polish';
import { C, F, alpha } from '../tokens';

const PW = 860, PH = 380, R = 18;
const SWEEP_START = 58, SWEEP_END = 90;

const PlaqueFace: React.FC<{ lit?: boolean }> = ({ lit }) => {
  const gold = lit ? '#fff1cf' : C.gilt;
  const glow = lit ? `0 0 18px ${alpha('#fff1cf', 0.6)}` : `0 2px 0 ${alpha('#000', 0.35)}`;
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', inset: 18, borderRadius: R - 6, border: `3px solid ${alpha(gold, lit ? 0.95 : 0.85)}` }} />
      <div style={{ position: 'absolute', inset: 32, borderRadius: R - 10, border: `1.5px solid ${alpha(gold, lit ? 0.8 : 0.5)}` }} />
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26 }}>
        <div style={{ fontFamily: F.calli, fontSize: 210, lineHeight: 1, color: gold, textShadow: glow, letterSpacing: '0.06em', marginTop: 8 }}>故宫</div>
      </div>
    </div>
  );
};

export const Outro: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: f, fps, config: { damping: 24, stiffness: 70, mass: 1.1 } });
  const turn = ramp(f, SWEEP_START - 4, 100 - SWEEP_START + 4, EASE.smooth);
  const drift = ramp(f, 100, dur - 100, EASE.out);
  const rotY = mix(22, 10, enter) - 7 * turn - 1.2 * drift;
  const rotX = mix(12, 5, enter) - 1.5 * turn;
  const lift = mix(110, 0, enter);
  const appear = ramp(f, 0, 10, EASE.out);

  const sweepOn = f >= SWEEP_START && f <= SWEEP_END;
  const p = ramp(f, SWEEP_START, SWEEP_END - SWEEP_START, EASE.swift);
  const bandC = mix(-0.45 * PW, 1.45 * PW, p);
  const bandMask = 'linear-gradient(115deg, transparent 38%, #000 50%, transparent 62%)';

  const seal = ramp(f, 30, 10, EASE.overshoot);
  const url = ramp(f, 70, 24, EASE.out);
  const gh = ramp(f, 80, 24, EASE.out);
  const rule = ramp(f, 74, 26, EASE.snappy);
  const fadeIn = ramp(f, 0, 16, EASE.out);

  return (
    <AbsoluteFill style={{ background: C.inkDeep, overflow: 'hidden', opacity: fadeIn }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 55% 50% at 32% 8%, #3a3029 0%, ${C.ink} 45%, ${C.inkDeep} 100%)` }} />
      {/* soft floor shadow under the plaque */}
      <div style={{ position: 'absolute', left: 960 - PW * 0.42, top: 330 + PH + mix(70, 10, enter), width: PW * 0.84, height: 60, borderRadius: '50%', background: alpha('#000', mix(0.1, 0.45, enter)), filter: 'blur(28px)', opacity: appear }} />
      <div style={{ position: 'absolute', inset: 0, perspective: 1800, perspectiveOrigin: '50% 40%' }}>
        <div style={{
          position: 'absolute', left: 960 - PW / 2, top: 300 + lift, width: PW, height: PH, borderRadius: R, overflow: 'hidden',
          transform: `rotateY(${rotY}deg) rotateX(${rotX}deg)`, opacity: appear,
          background: `linear-gradient(160deg, #26305a 0%, ${C.lacquer} 45%, #121733 100%)`,
          boxShadow: `0 30px 80px ${alpha('#000', 0.55)}, inset 0 1px 0 ${alpha('#ffffff', 0.08)}, inset 0 0 0 6px ${alpha(C.gilt, 0.2)}`,
        }}>
          {/* lacquer grain */}
          <div style={{ position: 'absolute', inset: 0, opacity: 0.5, background: 'repeating-linear-gradient(90deg, rgba(255,255,255,0.018) 0px, rgba(255,255,255,0.018) 1px, transparent 1px, transparent 5px)' }} />
          <PlaqueFace />
          {sweepOn && (
            <>
              <div style={{ position: 'absolute', inset: 0, WebkitMaskImage: bandMask, maskImage: bandMask, WebkitMaskSize: `${PW * 2}px 100%`, maskSize: `${PW * 2}px 100%`, WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat', WebkitMaskPosition: `${bandC - PW}px 0`, maskPosition: `${bandC - PW}px 0` }}>
                <PlaqueFace lit />
              </div>
              <div style={{ position: 'absolute', top: 0, bottom: 0, left: bandC - PW, width: PW * 2, mixBlendMode: 'screen', background: `linear-gradient(115deg, transparent 30%, ${alpha('#ffe9c4', 0.14)} 44%, ${alpha('#fff6e2', 0.5)} 50%, ${alpha('#ffe9c4', 0.14)} 56%, transparent 70%)` }} />
            </>
          )}
        </div>
      </div>
      {/* seal hangs at the plaque's lower right, like the site's title lockup */}
      <div style={{ position: 'absolute', left: 960 + PW / 2 - 40, top: 300 + PH - 70 + lift, width: 52, height: 100, borderRadius: 6, background: C.vermilion, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: Math.min(1, seal * 1.4) * appear, transform: `scale(${(1.35 - 0.35 * seal).toFixed(4)}) rotate(${(1 - seal) * -6}deg)` }}>
        <Img src={staticFile('seal.png')} style={{ width: 36, height: 'auto' }} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 760, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ fontFamily: F.latin, fontSize: 64, color: C.ivory, letterSpacing: '0.04em', opacity: url, transform: `translateY(${(1 - url) * 24}px)`, filter: url < 0.999 ? `blur(${(1 - url) * 12}px)` : undefined }}>
          yunyou.binnwu.top
        </div>
        <div style={{ width: 380 * rule, height: 1.5, background: alpha(C.gilt, 0.55), margin: '26px 0 22px' }} />
        <div style={{ display: 'flex', gap: 28, alignItems: 'center', fontFamily: F.zh, fontSize: 32, letterSpacing: '0.16em', color: alpha(C.gilt, 0.9), opacity: gh, transform: `translateY(${(1 - gh) * 14}px)`, filter: gh < 0.999 ? `blur(${(1 - gh) * 7}px)` : undefined }}>
          <span>浏览器打开即可云游</span>
          <span style={{ width: 6, height: 6, borderRadius: 3, background: C.vermilion }} />
          <span style={{ fontFamily: F.latin, letterSpacing: '0.04em' }}>github.com/webwyb/palace-walk</span>
        </div>
      </div>
      <Vignette strength={0.5} color={C.inkDeep} />
      <Grain opacity={0.06} step={2} blend="soft-light" />
    </AbsoluteFill>
  );
};
