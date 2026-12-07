export type Mode = 'auto' | 'day' | 'night';
export type Theme = 'day' | 'night';

export interface SkyState {
  theme: Theme;
  /** Positions are percentages inside the window. y > 100 means below the horizon. */
  sun: { x: number; y: number };
  moon: { x: number; y: number };
  /** 0 = new moon, 0.5 = full moon */
  phase: number;
}

const HIDDEN_Y = 128;
const SYNODIC_MONTH = 29.530588853;
const REFERENCE_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);

/** Where a body sits on its arc across the window; p goes 0 (rising) to 1 (setting). */
export function arc(p: number): { x: number; y: number } {
  const c = Math.min(1, Math.max(0, p));
  return { x: 12 + 76 * c, y: 78 - 62 * Math.sin(Math.PI * c) };
}

/** Fraction of the sun's (or moon's) journey completed at a given local hour. */
export function journey(hour: number): { theme: Theme; p: number } {
  if (hour >= 6 && hour < 18) return { theme: 'day', p: (hour - 6) / 12 };
  const h = hour >= 18 ? hour - 18 : hour + 6;
  return { theme: 'night', p: h / 12 };
}

export function moonPhase(date: Date): number {
  const days = (date.getTime() - REFERENCE_NEW_MOON) / 86_400_000;
  const phase = (days / SYNODIC_MONTH) % 1;
  return phase < 0 ? phase + 1 : phase;
}

/** SVG path for the lit part of the moon (circle of radius r centred on 0,0). */
export function moonPath(phase: number, r = 20): string {
  const k = Math.cos(phase * 2 * Math.PI); // 1 new, -1 full
  const rx = Math.round(Math.abs(k) * r * 100) / 100;
  const waxing = phase < 0.5;
  const crescent = k > 0;
  const limb = waxing ? 1 : 0;
  const terminator = waxing ? (crescent ? 0 : 1) : crescent ? 1 : 0;
  return `M 0 ${-r} A ${r} ${r} 0 0 ${limb} 0 ${r} A ${rx} ${r} 0 0 ${terminator} 0 ${-r} Z`;
}

/** What the window shows. `auto` follows the visitor's clock, the other modes force a theme. */
export function skyState(mode: Mode, now: Date): SkyState {
  const hour = now.getHours() + now.getMinutes() / 60;
  const real = journey(hour);
  const theme: Theme = mode === 'auto' ? real.theme : mode;
  // When forcing a theme that does not match the clock, park the body high in the sky.
  const p = mode === 'auto' || real.theme === theme ? real.p : 0.42;
  const body = arc(p);
  const hidden = { x: body.x, y: HIDDEN_Y };
  return {
    theme,
    sun: theme === 'day' ? body : hidden,
    moon: theme === 'night' ? body : hidden,
    phase: moonPhase(now),
  };
}
