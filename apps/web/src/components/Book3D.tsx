'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { bookLook, bookVars, surname } from '@/lib/bookStyle';
import type { Book } from '@/lib/types';
import type { HoverInfo } from './BookTooltip';

interface Book3DProps {
  book: Book;
  sectionName: string;
  sectionHue: number;
  match: boolean;
  favorite?: boolean;
  onHover: (info: HoverInfo | null) => void;
  onOpen: (book: Book) => void;
}

/** A real 3D box built from CSS faces: spine toward the room, cover on the right. */
export default function Book3D({ book, sectionName, sectionHue, match, favorite, onHover, onOpen }: Book3DProps) {
  const look = useMemo(() => bookLook(book, sectionHue), [book, sectionHue]);
  const ref = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const [pulling, setPulling] = useState(false);

  useEffect(() => () => clearTimeout(timer.current), []);

  const enter = () => {
    if (ref.current) onHover({ book, sectionName, rect: ref.current.getBoundingClientRect() });
  };

  const open = () => {
    onHover(null);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return onOpen(book);
    setPulling(true);
    timer.current = setTimeout(() => {
      setPulling(false);
      onOpen(book);
    }, 300);
  };

  return (
    <button
      ref={ref}
      type="button"
      className={`book${pulling ? ' is-pulling' : ''}`}
      data-match={match ? 'yes' : 'no'}
      style={bookVars(look)}
      aria-label={`${book.title} by ${book.author}, ${book.yearLabel}. Open this book.`}
      onPointerEnter={enter}
      onFocus={enter}
      onPointerLeave={() => onHover(null)}
      onBlur={() => onHover(null)}
      onClick={open}
    >
      <span className="book__box">
        <span className="face face--spine">
          <span className="spine__band" />
          <span className="spine__title">{book.title}</span>
          <span className="spine__author">{surname(book.author)}</span>
          <span className="spine__band" />
        </span>
        <span className="face face--cover">
          <span className="cover__frame">
            <span className="cover__title">{book.title}</span>
            <span className="cover__author">{book.author}</span>
          </span>
        </span>
        <span className="face face--back" />
        <span className="face face--left" />
        <span className="face face--top" />
        <span className="face face--bottom" />
      </span>
      {favorite ? <span className="book__ribbon" aria-hidden="true" /> : null}
    </button>
  );
}
