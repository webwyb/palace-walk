import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile } from 'remotion';
import { SHOTS, TOTAL, ROUTE_HOLD, ROUTE_EVENTS, RAIN_EVENTS, RAIN_START, PHOTO_EVENTS } from './timeline';
import { Open } from './scenes/Open';
import { Footage } from './scenes/Footage';
import { Caption } from './scenes/Caption';
import { InkBleed } from './scenes/InkBleed';
import { WeatherSlider } from './scenes/WeatherSlider';
import { BrowserStage } from './scenes/BrowserStage';
import { Outro } from './scenes/Outro';
import { CompactCaption } from './scenes/CompactCaption';
import { C } from './tokens';

const S = SHOTS;
const DETAIL = ['ceiling.mp4', 'dragons.mp4', 'fubi.mp4', 'theatre.mp4'];
const DETAIL_LEN = S.detail.dur / DETAIL.length;

// ── SFX cue sheet: every `from` is relative to a shot, never a bare frame number ──
// `from` = event frame − the sample's measured peak lag (pk), so the loudest moment lands on the picture.
// Peak lags (frames): air-woosh-quick 7, air-woosh-deep 17, whoosh-fast 21, transition-soft 13,
// impact-deep-whoosh 16, riser-woosh 74 (reversed: swells into its peak), shimmer 27; clicks/drops/shutter ≈0.
type Cue = { from: number; src: string; volume: number; dur?: number; fade?: number; note: string };
export const SFX: Cue[] = [
  { from: S.open.from, src: 'transition-soft.mp3', volume: 0.4, dur: 40, fade: 12, note: '故宫 glyphs press in (peak ≈ +13)' },
  { from: S.open.from + 31 - 4, src: 'typewriter-hit-soft.mp3', volume: 0.55, note: '云游 seal stamps (pk 4)' },
  { from: S.aerial.from - 2 - 17, src: 'air-woosh-deep.mp3', volume: 0.42, dur: 50, fade: 16, note: 'brand lifts → aerial fades up' },
  { from: S.throne.from - 7, src: 'air-woosh-quick.mp3', volume: 0.32, dur: 40, fade: 10, note: 'cut on motion into the Taihe push-in' },
  { from: S.ink.from + 18 - 4, src: 'water-drop-cave.mp3', volume: 0.85, note: 'ink drop lands, bleed begins' },
  { from: S.weather.from + 14 - 21, src: 'whoosh-fast.mp3', volume: 0.4, dur: 45, fade: 10, note: 'slider fling' },
  { from: S.weather.from + 27, src: 'switch-tap.mp3', volume: 0.17, note: 'slider bounce settles' },
  { from: S.route.from + 30 - 17, src: 'air-woosh-deep.mp3', volume: 0.36, dur: 45, fade: 14, note: 'window tilts up (fastest ≈ +30)' },
  { from: S.route.from + ROUTE_HOLD + ROUTE_EVENTS.map, src: 'switch-tap.mp3', volume: 0.32, note: 'open 舆图' },
  { from: S.route.from + ROUTE_HOLD + ROUTE_EVENTS.foot, src: 'switch-click-quick.mp3', volume: 0.24, note: '步行' },
  { from: S.route.from + ROUTE_HOLD + ROUTE_EVENTS.estates, src: 'switch-tap.mp3', volume: 0.24, note: '宫苑' },
  { from: S.route.from + ROUTE_HOLD + ROUTE_EVENTS.pick, src: 'switch-click-quick.mp3', volume: 0.3, note: 'pick 九龙壁, route draws' },
  { from: S.route.from + ROUTE_HOLD + ROUTE_EVENTS.depart, src: 'switch-tap.mp3', volume: 0.34, note: '出发' },
  { from: S.rain.from + RAIN_EVENTS.panel, src: 'switch-tap.mp3', volume: 0.29, note: 'open 时辰与天气' },
  { from: S.rain.from + RAIN_EVENTS.rain, src: 'switch-click-quick.mp3', volume: 0.3, note: 'toggle 微雨' },
  { from: S.rain.from + 4 - 7, src: 'air-woosh-quick.mp3', volume: 0.18, dur: 40, fade: 10, note: 'walk dissolves to the hour panel' },
  { from: S.rainShot.from - 7, src: 'air-woosh-quick.mp3', volume: 0.22, dur: 40, fade: 10, note: 'window → full-frame rain' },
  { from: S.detail.from - 7, src: 'air-woosh-quick.mp3', volume: 0.28, dur: 40, fade: 10, note: 'rain → details' },
  { from: S.photo.from + PHOTO_EVENTS.shutter - 4, src: 'camera-shutter-vintage.mp3', volume: 0.6, note: 'shutter: postcard preview' },
  { from: S.vista.from + 7 - 13, src: 'transition-soft.mp3', volume: 0.32, dur: 40, fade: 12, note: 'dissolve into Jingshan vista' },
  // riser → impact → sparkle: riser peaks exactly on the impact peak, sparkle peaks mid-sheen
  { from: S.outro.from + 22 - 74, src: 'riser-woosh.mp3', volume: 0.58, dur: 82, fade: 8, note: 'riser into the closing plaque' },
  { from: S.outro.from + 22 - 16, src: 'impact-deep-whoosh.mp3', volume: 0.85, dur: 123, fade: 36, note: 'plaque settles (loudest moment)' },
  { from: S.outro.from + 36 - 4, src: 'typewriter-hit-soft.mp3', volume: 0.4, note: 'outro seal stamps (pk 4)' },
  { from: S.outro.from + 74 - 27, src: 'shimmer-sparkle-sweep.mp3', volume: 0.38, dur: 110, fade: 30, note: 'sheen crosses the gilt border' },
];

// ── Ambient beds: the site's own WebAudio soundscape, recorded live ──
const Bed: React.FC<{ src: string; from: number; dur: number; vol: number; fade?: number; startFrom?: number }> = ({ src, from, dur, vol, fade = 24, startFrom = 0 }) => (
  <Sequence from={from} durationInFrames={dur} layout="none">
    <Audio src={staticFile(`footage/${src}`)} startFrom={startFrom}
      volume={(f) => vol * interpolate(f, [0, fade, dur - fade, dur], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })} />
  </Sequence>
);

export const Main: React.FC = () => {
  const departAt = S.route.from + ROUTE_HOLD + ROUTE_EVENTS.depart;
  const rainAt = S.rain.from + RAIN_EVENTS.rain;
  return (
    <AbsoluteFill style={{ background: C.inkDeep }}>
      <Sequence from={S.open.from} durationInFrames={S.open.dur}><Open /></Sequence>

      <Sequence from={S.aerial.from} durationInFrames={S.aerial.dur}>
        <Footage src="aerial.mp4" dur={S.aerial.dur} fadeIn={16} />
        <Caption kicker="入 画" main={[{ text: '在浏览器里，' }, { text: '云游' }, { text: '紫禁城', accent: true }]} sub={['Three.js · WebGL 2 实时渲染', '　·　', '打开即逛']} start={34} dur={S.aerial.dur} />
      </Sequence>

      <Sequence from={S.throne.from} durationInFrames={S.throne.dur}>
        <Footage src="taihe.mp4" dur={S.throne.dur} />
        <Caption kicker="登 殿" main={[{ text: '走到殿门前，' }, { text: '看宝座盘龙', accent: true }]} sub={['30 处殿宇宫苑', '　·　', '自由旋转、缩放近观']} start={16} dur={S.throne.dur - 6} />
      </Sequence>

      <Sequence from={S.tower.from} durationInFrames={S.tower.dur}>
        <InkBleed cx={980} cy={470}
          from={<Footage src="taihe.mp4" startFrom={S.throne.dur} dur={S.ink.dur} />}
          to={<Footage src="tower.mp4" dur={S.tower.dur} />} />
        <Sequence from={S.ink.dur} durationInFrames={S.tower.dur - S.ink.dur}>
          <Caption kicker="时 辰" main={[{ text: '十二时辰，' }, { text: '光影流转', accent: true }]} sub={['太阳按北京纬度运行', '　·　', '入夜殿宇点灯']} start={6} dur={S.tower.dur - S.ink.dur} />
        </Sequence>
      </Sequence>

      <Sequence from={S.weather.from} durationInFrames={S.weather.dur}>
        <WeatherSlider />
        <Caption kicker="天 气" main={[{ text: '晴、雨、雪，' }, { text: '一键切换', accent: true }]} sub={['落雪后屋顶积白', '　·　', '微雨时螭首出水']} start={40} dur={S.weather.dur} scrimMax={0.92} />
      </Sequence>

      <Sequence from={S.route.from} durationInFrames={S.route.dur + S.rain.dur}>
        <BrowserStage tilt fadeOutLen={0} dur={S.route.dur + S.rain.dur}
          focus={[
            { inAt: ROUTE_HOLD + ROUTE_EVENTS.map - 4, outAt: ROUTE_HOLD + ROUTE_EVENTS.depart - 6, len: 28, z: 1.75, p: [307, 551], q: [372, 470] },
            { inAt: S.route.dur + RAIN_EVENTS.panel - 2, outAt: S.route.dur + S.rain.dur + 40, len: 26, z: 1.9, p: [1690, 190], q: [1500, 330] },
          ]}
          clips={[
          { src: 'ui-route.mp4', from: 0, dur: S.route.dur + 10, freeze: ROUTE_HOLD },
          { src: 'ui-weather.mp4', startFrom: RAIN_START, from: S.route.dur, dur: S.rain.dur, fadeIn: 10 },
        ]} />
        <Sequence from={64} durationInFrames={S.route.dur - 64}>
          <CompactCaption main={[{ text: '舆图寻路，' }, { text: '沿金线漫步', accent: true }]} sub="选好目的地，预览步行路线和距离，一键出发" dur={S.route.dur - 64} />
        </Sequence>
        <Sequence from={S.route.dur} durationInFrames={S.rain.dur}>
          <CompactCaption main={[{ text: '拖动时辰，' }, { text: '一键落雨', accent: true }]} sub="时辰与天气面板随手可调，声景随之变化" dur={S.rain.dur} />
        </Sequence>
      </Sequence>

      <Sequence from={S.rainShot.from} durationInFrames={S.rainShot.dur}>
        <Footage src="rainSpout.mp4" dur={S.rainShot.dur} />
      </Sequence>

      <Sequence from={S.detail.from} durationInFrames={S.detail.dur}>
        {DETAIL.map((src, i) => (
          <Sequence key={src} from={i * DETAIL_LEN} durationInFrames={DETAIL_LEN}>
            <Footage src={src} startFrom={12} dur={DETAIL_LEN} push={0.015} />
          </Sequence>
        ))}
        <Caption kicker="细 节" main={[{ text: '藻井、九龙壁、' }, { text: '亭台楼阁', accent: true }]} sub={['点日晷、叩门环', '　·　', '看仙人走兽、橘猫和鱼群']} start={10} dur={S.detail.dur} />
      </Sequence>

      <Sequence from={S.photo.from} durationInFrames={S.photo.dur}>
        <BrowserStage popIn dur={S.photo.dur} clips={[{ src: 'ui-photo.mp4', from: 0, dur: S.photo.dur }]} />
        <CompactCaption main={[{ text: '一键留影' }]} sub="保存一张不带界面的高清 PNG" dur={S.photo.dur} start={14} />
      </Sequence>

      <Sequence from={S.vista.from} durationInFrames={S.vista.dur}>
        <Footage src="vista.mp4" dur={S.vista.dur} fadeIn={14} fadeOut={14} />
        <Caption kicker="一 页" align="center" main={[{ text: '一个 HTML 文件，' }, { text: '整座宫城', accent: true }]} sub={['约 14 MiB', '　·　', '无需后端', '　·　', '断网也能打开']} start={16} dur={S.vista.dur - 6} />
      </Sequence>

      <Sequence from={S.outro.from} durationInFrames={S.outro.dur}><Outro dur={S.outro.dur} /></Sequence>

      {/* ambient beds: continuous from the brand hold to the last frame, never digital silence */}
      <Bed src="amb-calm-long.wav" from={10} dur={departAt + 10 - 10} vol={0.9} fade={40} />
      <Bed src="amb-walk.wav" from={departAt - 10} dur={S.rain.from - departAt + 16} vol={1.0} fade={10} startFrom={30} />
      <Bed src="amb-calm-long.wav" from={S.rain.from - 6} dur={rainAt - S.rain.from + 14} vol={0.7} fade={12} startFrom={300} />
      <Bed src="amb-rain-hot.wav" from={rainAt - 4} dur={S.detail.from - rainAt + 34} vol={1.0} fade={18} />
      <Bed src="amb-calm-long.wav" from={S.detail.from - 6} dur={TOTAL - S.detail.from + 6} vol={0.85} fade={30} startFrom={450} />

      {SFX.map((c, i) => (
        <Sequence key={i} from={Math.max(0, c.from - 1)} durationInFrames={c.dur ?? 90} layout="none">
          <Audio src={staticFile(`sfx/${c.src}`)}
            volume={(f) => c.volume * (c.fade ? interpolate(f, [(c.dur ?? 90) - c.fade, c.dur ?? 90], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 1)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
export const DURATION = TOTAL;
