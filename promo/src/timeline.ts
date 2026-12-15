// Frame budget @30fps. Every shot/event is named; SFX cues reference these, never bare numbers.
export const SHOTS = {
  open: { from: 0, dur: 120 },
  aerial: { from: 120, dur: 180 },
  throne: { from: 300, dur: 150 },
  ink: { from: 450, dur: 100 },     // overlaps the head of `tower`
  tower: { from: 450, dur: 250 },
  weather: { from: 700, dur: 150 },
  route: { from: 850, dur: 330 },
  rain: { from: 1180, dur: 175 },   // UI: hour drag + rain toggle
  rainShot: { from: 1355, dur: 130 }, // full-frame: rain on the terrace, dragon-head spouts running
  detail: { from: 1485, dur: 240 },
  photo: { from: 1725, dur: 120 },
  vista: { from: 1845, dur: 180 },
  outro: { from: 2025, dur: 180 },
};
export const TOTAL = SHOTS.outro.from + SHOTS.outro.dur; // 2205f = 73.5s

// ui-route.mp4: first ROUTE_HOLD frames hold on the opening frame while the window tilts up.
// Events are measured where the picture reacts (segment-relative minus ROUTE_HOLD).
export const ROUTE_HOLD = 50;
export const ROUTE_EVENTS = { map: 24, foot: 65, estates: 80, pick: 110, depart: 167 };

// ui-weather.mp4 is trimmed by RAIN_START; events are relative to the rain segment.
export const RAIN_START = 15;
export const RAIN_EVENTS = { panel: 22 - RAIN_START, rain: 159 };

export const PHOTO_EVENTS = { shutter: 36 } // postcard preview appears;
