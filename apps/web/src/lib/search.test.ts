import { describe, expect, it } from 'vitest';
import { bookLook, surname } from './bookStyle';
import { matches } from './search';
import type { Book } from './types';

const dune: Book = {
  slug: 'dune', title: 'Dune', author: 'Frank Herbert', authorYears: '1920–1986', authorBio: '', year: 1965,
  yearLabel: '1965', language: 'English', tagline: 'Spice and sand.', summary: '', themes: ['Power', 'Ecology'],
  whyRead: '', excerpt: null, position: 0,
};

describe('search', () => {
  it('matches everything on an empty query', () => expect(matches(dune, '  ')).toBe(true));
  it('matches title, author and themes, in any order', () => {
    expect(matches(dune, 'dune')).toBe(true);
    expect(matches(dune, 'herbert frank')).toBe(true);
    expect(matches(dune, 'ecology')).toBe(true);
    expect(matches(dune, 'dune hobbit')).toBe(false);
  });
});

describe('bookStyle', () => {
  it('is stable for the same book and stays in range', () => {
    const a = bookLook(dune, 212);
    expect(bookLook(dune, 212)).toEqual(a);
    expect(a.height).toBeGreaterThanOrEqual(150);
    expect(a.height).toBeLessThan(206);
    expect(a.thickness).toBeGreaterThanOrEqual(36);
  });
  it('extracts a surname', () => {
    expect(surname('Frank Herbert')).toBe('Herbert');
    expect(surname('Malcolm X and Alex Haley')).toBe('X');
  });
});
