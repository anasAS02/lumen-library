import type { Book } from '@/lib/types';

export interface HoverInfo {
  book: Book;
  sectionName: string;
  rect: DOMRect;
}

/** Info card that floats next to the hovered or focused book. */
export default function BookTooltip({ info }: { info: HoverInfo | null }) {
  if (!info) return null;
  const { book, sectionName, rect } = info;
  const vw = typeof window === 'undefined' ? 1200 : window.innerWidth;
  const left = Math.min(Math.max(rect.left + rect.width / 2, 150), vw - 150);
  const above = rect.top > 240;
  const style = above
    ? { left, top: rect.top - 12, transform: 'translate(-50%, -100%)' }
    : { left, top: rect.bottom + 12, transform: 'translate(-50%, 0)' };

  return (
    <div className="tooltip" role="tooltip" style={style}>
      <p className="tooltip__section">{sectionName}</p>
      <h3 className="tooltip__title">{book.title}</h3>
      <p className="tooltip__author">
        {book.author}
        {book.authorYears ? <span> ({book.authorYears})</span> : null}
      </p>
      <p className="tooltip__tagline">{book.tagline}</p>
      <dl className="tooltip__facts">
        <div>
          <dt>First published</dt>
          <dd>{book.yearLabel}</dd>
        </div>
        <div>
          <dt>Written in</dt>
          <dd>{book.language}</dd>
        </div>
      </dl>
      <ul className="tooltip__themes">
        {book.themes.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      <p className="tooltip__hint">Click to open</p>
    </div>
  );
}
