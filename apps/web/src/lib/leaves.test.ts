import { describe, expect, it } from 'vitest';
import { buildLeaves, pageKinds, pageLabel, stepBack, stepForward, visibleHalf, type View } from './leaves';

describe('leaves', () => {
  it('builds a cover leaf followed by paired interior pages', () => {
    const kinds = pageKinds({ excerpt: null });
    expect(kinds).toHaveLength(8);
    expect(kinds).toContain('questions');
    const leaves = buildLeaves(kinds);
    expect(leaves).toHaveLength(5);
    expect(leaves[0]).toEqual({ front: 'cover', back: 'endpaper' });
    expect(leaves[1]).toEqual({ front: 'title', back: 'about' });
    expect(leaves[4].back).toBe('more');
  });

  it('uses the excerpt page for public-domain books and pads odd counts', () => {
    expect(pageKinds({ excerpt: 'Call me Ishmael.' })).toContain('excerpt');
    expect(buildLeaves(['title', 'about', 'why']).at(-1)).toEqual({ front: 'why', back: 'blank' });
  });

  it('flips one leaf at a time on wide screens and stops at the ends', () => {
    let v: View = { p: 0, side: 'R' };
    v = stepForward(v, 5, false);
    expect(v.p).toBe(1);
    expect(stepBack(v, false).p).toBe(0);
    expect(stepBack({ p: 0, side: 'R' }, false).p).toBe(0);
    expect(stepForward({ p: 5, side: 'R' }, 5, false).p).toBe(5);
  });

  it('walks page by page on narrow screens', () => {
    const seen: string[] = [];
    let v: View = { p: 0, side: 'R' };
    for (let i = 0; i < 12; i++) {
      v = stepForward(v, 5, true);
      seen.push(`${v.p}${v.side}`);
    }
    expect(seen.slice(0, 5)).toEqual(['1L', '1R', '2L', '2R', '3L']);
    expect(seen.at(-1)).toBe('5R');
    expect(stepBack({ p: 2, side: 'L' }, true)).toEqual({ p: 1, side: 'R' });
    expect(stepBack({ p: 1, side: 'R' }, true)).toEqual({ p: 1, side: 'L' });
    expect(stepBack({ p: 1, side: 'L' }, true)).toEqual({ p: 0, side: 'R' });
  });

  it('centres the right half when closed and the whole spread otherwise', () => {
    expect(visibleHalf({ p: 0, side: 'R' }, false)).toBe('right');
    expect(visibleHalf({ p: 2, side: 'R' }, false)).toBe('spread');
    expect(visibleHalf({ p: 2, side: 'L' }, true)).toBe('left');
  });

  it('labels pages', () => {
    expect(pageLabel({ p: 0, side: 'R' }, 8, false)).toBe('Cover');
    expect(pageLabel({ p: 1, side: 'R' }, 8, false)).toBe('Page 1 of 8');
    expect(pageLabel({ p: 2, side: 'R' }, 8, false)).toBe('Pages 2–3 of 8');
    expect(pageLabel({ p: 5, side: 'R' }, 8, false)).toBe('Pages 8–8 of 8');
  });
});
