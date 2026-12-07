import type { Book } from './types';

/** True when the query is empty or any searchable field contains every word of it. */
export function matches(book: Book, query: string): boolean {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const haystack = [book.title, book.author, book.tagline, book.language, book.yearLabel, ...book.themes]
    .join(' ')
    .toLowerCase();
  return words.every((w) => haystack.includes(w));
}
