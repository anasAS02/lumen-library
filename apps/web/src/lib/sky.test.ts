import { describe, expect, it } from 'vitest';
import { arc, journey, moonPath, moonPhase, skyState } from './sky';

describe('sky', () => {
  it('follows the clock in auto mode', () => {
    expect(skyState('auto', new Date(2026, 5, 1, 12, 0)).theme).toBe('day');
    expect(skyState('auto', new Date(2026, 5, 1, 23, 0)).theme).toBe('night');
    expect(skyState('auto', new Date(2026, 5, 1, 3, 0)).theme).toBe('night');
  });

  it('puts the sun at its highest at noon and hides the moon', () => {
    const s = skyState('auto', new Date(2026, 5, 1, 12, 0));
    expect(s.sun.y).toBeCloseTo(16, 5);
    expect(s.sun.x).toBeCloseTo(50, 5);
    expect(s.moon.y).toBeGreaterThan(100);
  });

  it('forces a theme and parks the body high when the clock disagrees', () => {
    const night = skyState('night', new Date(2026, 5, 1, 12, 0));
    expect(night.theme).toBe('night');
    expect(night.moon.y).toBeLessThan(40);
    expect(night.sun.y).toBeGreaterThan(100);
    const day = skyState('day', new Date(2026, 5, 1, 1, 0));
    expect(day.theme).toBe('day');
    expect(day.sun.y).toBeLessThan(40);
  });

  it('maps hours to journeys across midnight', () => {
    expect(journey(6)).toEqual({ theme: 'day', p: 0 });
    expect(journey(18)).toEqual({ theme: 'night', p: 0 });
    expect(journey(0).p).toBeCloseTo(0.5, 5);
    expect(journey(5.99).theme).toBe('night');
  });

  it('keeps arcs inside the window', () => {
    for (let p = 0; p <= 1; p += 0.1) {
      const { x, y } = arc(p);
      expect(x).toBeGreaterThanOrEqual(12);
      expect(x).toBeLessThanOrEqual(88);
      expect(y).toBeLessThanOrEqual(78);
    }
  });

  it('computes a believable moon phase', () => {
    expect(moonPhase(new Date(Date.UTC(2000, 0, 21, 4, 40)))).toBeGreaterThan(0.48);
    expect(moonPhase(new Date(Date.UTC(2000, 0, 21, 4, 40)))).toBeLessThan(0.56);
    expect(moonPhase(new Date(Date.UTC(2000, 0, 6, 18, 14)))).toBeCloseTo(0, 3);
  });

  it('draws a full circle at full moon and nothing at new moon', () => {
    expect(moonPath(0.5, 20)).toContain('A 20 20 0 0 0 0 20');
    expect(moonPath(0.5, 20)).toContain('A 20 20 0 0 0 0 -20');
    expect(moonPath(0, 20)).toContain('A 20 20 0 0 0 0 -20');
    expect(moonPath(0.25, 20)).toContain('A 0 20');
  });
});
