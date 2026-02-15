export const THEME = {
  bg: 0x0a0e17,
  gridLine: 0x1a2332,
  gridLineAccent: 0x243447,
  zoneR: 0x2d5a6b,  // 주거 - 밝은 청록 (기존 대비 2배 밝기)
  zoneC: 0x4a3a6b,  // 상업 - 밝은 보라 (기존 대비 2배 밝기)
  zoneI: 0x5a4a3b,  // 업무 - 밝은 갈색 (기존 대비 2배 밝기)
  zoneEmpty: 0x0f1520,
  track: 0x4ecdc4,
  trackGhost: 0x4ecdc4,
  trackGhostAlpha: 0.4,
  trackInvalid: 0xff3366,
  station: 0xf7fff7,
  stationGlow: 0x4ecdc4,
  stationRadius: 6,
  train: 0xffe66d, // DEPRECATED: use tierColors instead
  trainSize: 4,
  hudBg: 0x0d1117,
  hudBgAlpha: 0.85,
  hudText: 0xe6edf3,
  hudAccent: 0x4ecdc4,
  trustBar: 0x4ecdc4,
  trustWarning: 0xf0a500,
  trustDanger: 0xff3366,
  surplus: 0x4ecdc4,
  deficit: 0xff3366,
  heatmapLow: 0x1a2332,
  heatmapHigh: 0xff6b6b,
  lineColors: [
    0x4ecdc4, 0xff6b6b, 0xffe66d, 0xa78bfa,
    0xf472b6, 0x34d399, 0xfbbf24, 0x60a5fa,
  ],
  tierColors: {
    local: 0xffe66d,   // Yellow
    express: 0xff6b6b, // Red
    bullet: 0xa78bfa,  // Purple
  },
} as const;

export const CELL_SIZE = 36; // pixels per grid cell
export const GRID_LINE_WIDTH = 1;
export const TRACK_WIDTH = 3;
