import type { CSSProperties } from 'react';
import type { Book } from './types';

/** Small stable string hash so every book keeps the same look between renders. */
export function hash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export interface BookLook {
  thickness: number;
  height: number;
  hue: number;
  sat: number;
  light: number;
  fontSize: number;
}

export function bookLook(book: Pick<Book, 'slug' | 'title'>, sectionHue: number): BookLook {
  const h = hash(book.slug);
  const len = book.title.length;
  return {
    thickness: 36 + (h % 22) + Math.min(10, Math.floor(len / 8)),
    height: 150 + ((h >>> 5) % 56),
    hue: (sectionHue + ((h >>> 9) % 36) - 18 + 360) % 360,
    sat: 38 + ((h >>> 13) % 24),
    light: 26 + ((h >>> 17) % 14),
    fontSize: len > 30 ? 10 : len > 20 ? 11.5 : 13.5,
  };
}

export function bookVars(look: BookLook): CSSProperties {
  return {
    '--t': `${look.thickness}px`,
    '--h': `${look.height}px`,
    '--hue': look.hue,
    '--sat': `${look.sat}%`,
    '--lit': `${look.light}%`,
    '--fs': `${look.fontSize}px`,
  } as CSSProperties;
}

export function surname(author: string): string {
  const first = author.split(' and ')[0].trim();
  const parts = first.split(' ');
  return parts[parts.length - 1];
}
