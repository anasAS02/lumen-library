'use client';

import { useEffect } from 'react';
import type { Book } from '@/lib/types';

export interface ListedBook {
  book: Book;
  sectionName: string;
  /** leaves flipped when last read, 0 if never opened */
  progress: number;
}

interface ReadingListProps {
  items: ListedBook[];
  leafCount: number;
  onClose: () => void;
  onOpen: (slug: string) => void;
}

export default function ReadingList({ items, leafCount, onClose, onOpen }: ReadingListProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <aside className="drawer" role="dialog" aria-label="Your reading list">
      <div className="drawer__head">
        <h2>Your reading list</h2>
        <button type="button" className="btn-ghost" onClick={onClose}>
          Close
        </button>
      </div>
      {items.length === 0 ? (
        <p className="drawer__empty">
          Nothing here yet. Open a book and choose “Add to reading list”, and it gets a red ribbon on the shelf.
        </p>
      ) : (
        <ul className="drawer__list">
          {items.map(({ book, sectionName, progress }) => (
            <li key={book.slug}>
              <button type="button" onClick={() => onOpen(book.slug)}>
                <strong>{book.title}</strong>
                <span>
                  {book.author} · {sectionName}
                </span>
                <span className="drawer__bar" aria-hidden="true">
                  <i style={{ width: `${Math.round((progress / leafCount) * 100)}%` }} />
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
