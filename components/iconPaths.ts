/** 24×24 stroke paths (Feather, MIT). `sf` is the SF Symbol used on iOS builds. */
export const iconPaths = {
  back: { sf: 'chevron.left', d: 'M15 18l-6-6 6-6' },
  forward: { sf: 'chevron.right', d: 'M9 18l6-6-6-6' },
  close: { sf: 'xmark', d: 'M18 6 6 18M6 6l12 12' },
  check: { sf: 'checkmark', d: 'M20 6 9 17l-5-5' },
  plus: { sf: 'plus', d: 'M12 5v14M5 12h14' },
  sun: {
    sf: 'sun.max',
    d: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42',
  },
  sunrise: {
    sf: 'sunrise',
    d: 'M17 18a5 5 0 0 0-10 0M12 2v7M4.22 10.22l1.42 1.42M1 18h2M21 18h2M18.36 11.64l1.42-1.42M23 22H1M8 6l4-4 4 4',
  },
  moon: { sf: 'moon', d: 'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z' },
  wave: { sf: 'waveform.path.ecg', d: 'M22 12h-4l-3 9L9 3l-3 9H2' },
  layers: { sf: 'square.stack.3d.up', d: 'M12 2 2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5' },
  map: { sf: 'map', d: 'M1 6v16l7-4 8 4 7-4V2l-7 4-8-4-7 4zM8 2v16M16 6v16' },
  compass: {
    sf: 'safari',
    d: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM16.24 7.76l-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12z',
  },
  pencil: { sf: 'pencil', d: 'M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z' },
  heart: {
    sf: 'heart',
    d: 'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z',
  },
  unlock: {
    sf: 'lock.open',
    d: 'M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zM7 11V7a5 5 0 0 1 9.9-1',
  },
  play: { sf: 'play.fill', d: 'M6 3l14 9-14 9V3z', fill: true },
  pause: { sf: 'pause.fill', d: 'M6 4h4v16H6zM14 4h4v16h-4z', fill: true },
  message: {
    sf: 'bubble.left',
    d: 'M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z',
  },
  search: { sf: 'magnifyingglass', d: 'M11 3a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM21 21l-4.35-4.35' },
  trash: {
    sf: 'trash',
    d: 'M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2',
  },
  book: {
    sf: 'book',
    d: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z',
  },
  rewind: { sf: 'clock.arrow.circlepath', d: 'M1 4v6h6M3.51 15a9 9 0 1 0 2.13-9.36L1 10' },
  repeat: { sf: 'repeat', d: 'M17 1l4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3' },
  share: {
    sf: 'square.and.arrow.up',
    d: 'M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M16 6l-4-4-4 4M12 2v13',
  },
  wind: {
    sf: 'wind',
    d: 'M9.59 4.59A2 2 0 1 1 11 8H2m10.59 11.41A2 2 0 1 0 14 16H2m15.73-8.27A2.5 2.5 0 1 1 19.5 12H2',
  },
  eye: {
    sf: 'eye',
    d: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  },
  settings: {
    sf: 'slider.horizontal.3',
    d: 'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6',
  },
  star: {
    sf: 'sparkles',
    d: 'M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3L12 3z',
  },
  undo: { sf: 'arrow.uturn.backward', d: 'M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11' },
} as const satisfies Record<string, { sf: string; d: string; fill?: boolean }>;

export type IconName = keyof typeof iconPaths;
