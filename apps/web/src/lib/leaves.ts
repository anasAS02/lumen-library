import type { Book } from './types';

export type PageKind =
  | 'title'
  | 'about'
  | 'why'
  | 'author'
  | 'facts'
  | 'excerpt'
  | 'questions'
  | 'notes'
  | 'more'
  | 'cover'
  | 'endpaper'
  | 'blank';

export interface Leaf {
  front: PageKind;
  back: PageKind;
}

export interface View {
  /** Number of leaves flipped to the left. 0 means the book is closed. */
  p: number;
  /** Only used on narrow screens, where one page is shown at a time. */
  side: 'L' | 'R';
}

/** Interior pages, in reading order. Public-domain books get their opening lines. */
export function pageKinds(book: Pick<Book, 'excerpt'>): PageKind[] {
  return ['title', 'about', 'why', 'author', 'facts', book.excerpt ? 'excerpt' : 'questions', 'notes', 'more'];
}

/** Leaf 0 is the cover (front) and the endpaper (back). Interior pages are paired onto the rest. */
export function buildLeaves(kinds: PageKind[]): Leaf[] {
  const leaves: Leaf[] = [{ front: 'cover', back: 'endpaper' }];
  for (let i = 0; i < kinds.length; i += 2) {
    leaves.push({ front: kinds[i], back: kinds[i + 1] ?? 'blank' });
  }
  return leaves;
}

export function stepForward(v: View, leafCount: number, narrow: boolean): View {
  if (narrow) {
    if (v.p >= 1 && v.side === 'L') return { p: v.p, side: 'R' };
    return v.p < leafCount ? { p: v.p + 1, side: 'L' } : v;
  }
  return v.p < leafCount ? { p: v.p + 1, side: 'R' } : v;
}

export function stepBack(v: View, narrow: boolean): View {
  if (v.p === 0) return v;
  if (narrow) {
    return v.side === 'R' ? { p: v.p, side: 'L' } : { p: v.p - 1, side: 'R' };
  }
  return { p: v.p - 1, side: 'R' };
}

/** Which part of the book is centred in the stage. */
export function visibleHalf(v: View, narrow: boolean): 'left' | 'right' | 'spread' {
  if (v.p === 0) return 'right';
  if (narrow) return v.side === 'L' ? 'left' : 'right';
  return 'spread';
}

/** Page number shown to the reader for a given view, or null on covers and endpapers. */
export function pageLabel(v: View, kindsLength: number, narrow: boolean): string {
  const total = kindsLength;
  if (v.p === 0) return 'Cover';
  const left = (v.p - 1) * 2; // 1-based number of the left page is `left`, right is `left + 1`
  const right = left + 1;
  if (narrow) return `Page ${Math.min(v.side === 'L' ? left : right, total)} of ${total}`.replace('Page 0', 'Endpaper');
  if (left === 0) return `Page 1 of ${total}`;
  return `Pages ${Math.min(left, total)}–${Math.min(right, total)} of ${total}`;
}
