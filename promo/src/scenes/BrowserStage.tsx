// The live-UI segments: real screen recordings shown in a browser window so the viewer reads
// "this is a web page". Entrance uses tilt-reveal (camera/overhead-camera-moves · A): window lies
// face-up hinged on its bottom edge (86°), creeps 3° over 20f, lifts in 40f with EASE.swift to a
// −2.2° overshoot, settles 10f, then holds with a very slow push. Scale, hinge, eye height and
// perspective share the same progress as in the reference implementation.
import React from 'react';
import { AbsoluteFill, Freeze, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { EASE, Grain, SpeedBlur, Vignette, mix, ramp } from '../lib/Polish';
import { C, F, alpha } from '../tokens';

const HOLD = 20, MOVE = 40, SETTLE = 10, FROM = 86;
const CREEP = 3 / 86, OVER = 1 + 2.2 / 86;
const S0 = 2.2, S1 = 0.68;
const BAR = 58; // window chrome height in content px
const WH = 1080 + BAR;
const TOP1 = 92;
const BOT0 = 600, BOT1 = TOP1 + WH * S1; // window sits high; the caption lives underneath

const poseAt = (f: number, tilt: boolean) => {
  if (!tilt) return { p: 1, rotX: 0, scale: S1, bot: BOT1, eye: 520, persp: 1500 };
  const creep = ramp(f, 0, HOLD, EASE.smooth) * CREEP;
  const lift = ramp(f, HOLD, MOVE, EASE.swift);
  const q = mix(creep, OVER, lift) - (OVER - 1) * ramp(f, HOLD + MOVE, SETTLE, EASE.smooth);
  const p = mix(creep, 1, lift);
  return { p, rotX: FROM * (1 - q), scale: mix(S0, S1, p), bot: mix(BOT0, BOT1, p), eye: mix(BOT0 - 300, 520, p), persp: mix(700, 1500, p) };
};

export type Clip = { src: string; startFrom?: number; from: number; dur: number; freeze?: number; fadeIn?: number };

const ClipLayer: React.FC<{ clip: Clip; style?: React.CSSProperties }> = ({ clip, style }) => {
  const f = useCurrentFrame();
  const o = clip.fadeIn ? ramp(f, clip.from, clip.fadeIn, EASE.smooth) : 1;
  const s: React.CSSProperties = { position: 'absolute', inset: 0, width: 1920, height: 1080, opacity: o, ...style };
  const v = <OffthreadVideo src={staticFile(`footage/${clip.src}`)} startFrom={clip.startFrom ?? 0} muted style={s} />;
  return (
    <>
      {clip.freeze ? (
        <Sequence from={clip.from} durationInFrames={clip.freeze} layout="none"><Freeze frame={0}>{v}</Freeze></Sequence>
      ) : null}
      <Sequence from={clip.from + (clip.freeze ?? 0)} durationInFrames={clip.dur - (clip.freeze ?? 0)} layout="none">{v}</Sequence>
    </>
  );
};

// Optional push into a region of the page (content px), moved to screen point q, then back out.
export type Focus = { inAt: number; outAt: number; len: number; z: number; p: [number, number]; q: [number, number] };

export const BrowserStage: React.FC<{ clips: Clip[]; tilt?: boolean; dur: number; popIn?: boolean; focus?: Focus[]; fadeOutLen?: number }> = ({ clips, tilt = false, dur, popIn = false, focus = [], fadeOutLen = 8 }) => {
  const f = useCurrentFrame();
  const { p, rotX, scale, bot, eye, persp } = poseAt(f, tilt);
  const vy = -(poseAt(f + 0.5, tilt).rotX - poseAt(f - 0.5, tilt).rotX) * 7;
  const flat = Math.min(1, Math.abs(rotX) / 86);
  const settleAt = tilt ? 70 : 0;
  const push = 1 + 0.02 * ramp(f, settleAt, dur - settleAt, EASE.smooth);
  const pop = popIn ? ramp(f, 0, 22, EASE.out) : 1;
  const fadeOut = fadeOutLen ? 1 - ramp(f, dur - fadeOutLen, fadeOutLen, EASE.swift) : 1;
  const w = 1920 * scale, h = WH * scale;
  // focus camera: screen position of the content point at the settled pose
  let cam = 'none';
  for (const fc of focus) {
    const focus = fc;
    const k = ramp(f, focus.inAt, focus.len, EASE.smooth) * (1 - ramp(f, focus.outAt, focus.len, EASE.smooth));
    const px = 960 - (1920 * S1) / 2 + focus.p[0] * S1, py = TOP1 + (BAR + focus.p[1]) * S1;
    const z = mix(1, focus.z, k), tx = (focus.q[0] - px) * k, ty = (focus.q[1] - py) * k;
    if (k <= 0) continue;
    cam = `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) translate(${px}px, ${py}px) scale(${z.toFixed(5)}) translate(${-px}px, ${-py}px)`;
  }
  return (
    <AbsoluteFill style={{ background: C.inkDeep, overflow: 'hidden' }}>
      {/* ambient backdrop: the same recording, blurred and dimmed, so the stage carries the scene's colour */}
      <AbsoluteFill style={{ filter: 'blur(70px) brightness(0.34) saturate(1.15)', transform: `scale(1.25) translateY(${mix(-120, 0, p)}px)`, opacity: mix(0.35, 1, p) * fadeOut }}>
        {clips.map((c, i) => <ClipLayer key={i} clip={c} />)}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 50% at 50% 42%, ${alpha(C.gilt, 0.08 * p * fadeOut)} 0%, ${alpha(C.inkDeep, 0)} 70%)` }} />
      <SpeedBlur vx={0} vy={vy} amount={0.2} max={9}>
        <div style={{ position: 'absolute', inset: 0, transform: cam, transformOrigin: '0 0' }}>
        <div style={{ position: 'absolute', inset: 0, perspective: persp, perspectiveOrigin: `50% ${(eye / 1080) * 100}%`, transform: `scale(${(push * mix(0.96, 1, pop)).toFixed(5)})`, transformOrigin: '50% 42%', opacity: pop * fadeOut }}>
          <div style={{
            position: 'absolute', left: 960 - w / 2, top: bot - h, width: w, height: h,
            transformOrigin: '50% 100%', transform: `rotateX(${rotX}deg)`, backfaceVisibility: 'hidden',
            borderRadius: 22 * scale, overflow: 'hidden', background: C.ink,
            boxShadow: `0 ${40 * scale}px ${110 * scale}px ${alpha('#000000', 0.6)}, 0 0 0 ${1.5 * scale}px ${alpha(C.gilt, 0.22)}`,
          }}>
            <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: WH, transform: `scale(${scale})`, transformOrigin: '0 0' }}>
              {/* window chrome */}
              <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: BAR, background: '#2a2521', display: 'flex', alignItems: 'center', padding: '0 26px', gap: 12, borderBottom: `1px solid ${alpha(C.gilt, 0.14)}` }}>
                {['#e0614f', '#e3b341', '#5fb35a'].map((c) => <span key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c, opacity: 0.85 }} />)}
                <div style={{ marginLeft: 'auto', marginRight: 'auto', height: 36, minWidth: 520, borderRadius: 18, background: alpha(C.inkDeep, 0.7), display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, fontFamily: F.latin, fontSize: 22, color: alpha(C.ivory, 0.82), letterSpacing: '0.02em' }}>
                  <svg width={14} height={18} viewBox="0 0 14 18"><rect x={1} y={8} width={12} height={9} rx={2} fill={alpha(C.gilt, 0.8)} /><path d="M4 8V5a3 3 0 0 1 6 0v3" stroke={alpha(C.gilt, 0.8)} strokeWidth={2} fill="none" /></svg>
                  yunyou.binnwu.top
                </div>
                <span style={{ width: 76 }} />
              </div>
              <div style={{ position: 'absolute', left: 0, top: BAR, width: 1920, height: 1080, overflow: 'hidden', background: '#000' }}>
                {clips.map((c, i) => <ClipLayer key={i} clip={c} />)}
              </div>
            </div>
            {/* grazing light: far edge sinks into the dark while lying flat */}
            <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: `linear-gradient(0deg, ${alpha(C.inkDeep, 0.1 * flat)} 0%, ${alpha(C.inkDeep, 0.5 * flat)} 45%, ${alpha(C.inkDeep, 0.9 * flat ** 1.5)} 100%)` }} />
          </div>
        </div>
        </div>
      </SpeedBlur>
      <Vignette strength={0.45} color={C.inkDeep} />
      <Grain opacity={0.05} step={2} blend="soft-light" />
    </AbsoluteFill>
  );
};
