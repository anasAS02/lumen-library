import { bookLook } from '@/lib/bookStyle';
import type { PageKind } from '@/lib/leaves';
import type { Book, Section } from '@/lib/types';

export interface PageContext {
  book: Book;
  section: Section;
  related: Book[];
  /** 1-based number printed at the foot of an interior page. */
  number?: number;
  note?: string;
  onNote?: (text: string) => void;
  onOpenOther?: (slug: string) => void;
  onClose?: () => void;
}

const QUESTIONS = [
  (t: string, b: Book) => `How does ${b.title} treat ${t.toLowerCase()}, and does that change by the end?`,
  (t: string) => `Which passage or moment shows ${t.toLowerCase()} most clearly?`,
  (t: string, b: Book) => `What might ${b.author.split(' ').slice(-1)[0]} say about ${t.toLowerCase()} today?`,
];

function Folio({ n }: { n?: number }) {
  return n ? <span className="folio">{n}</span> : null;
}

export default function PageFace({ kind, ctx }: { kind: PageKind; ctx: PageContext }) {
  const { book, section } = ctx;

  switch (kind) {
    case 'cover': {
      const look = bookLook(book, section.hue);
      return (
        <div className="page page--cover" style={{ '--hue': look.hue, '--sat': `${look.sat}%`, '--lit': `${look.light}%` } as React.CSSProperties}>
          <div className="cover-art">
            <span className="cover-art__section">{section.name}</span>
            <h2>{book.title}</h2>
            <span className="cover-art__rule" />
            <p>{book.author}</p>
          </div>
        </div>
      );
    }
    case 'endpaper':
      return (
        <div className="page page--endpaper">
          <div className="bookplate">
            <span>Ex Libris</span>
            <strong>Lumen Library</strong>
            <em>{section.name}</em>
          </div>
        </div>
      );
    case 'title':
      return (
        <div className="page page--title">
          <p className="eyebrow">{book.yearLabel}</p>
          <h2>{book.title}</h2>
          <span className="ornament" aria-hidden="true">❦</span>
          <p className="by">{book.author}</p>
          <p className="tagline">{book.tagline}</p>
          <Folio n={ctx.number} />
        </div>
      );
    case 'about':
      return (
        <div className="page">
          <h3>About this book</h3>
          <p>{book.summary}</p>
          <ul className="chips">
            {book.themes.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <Folio n={ctx.number} />
        </div>
      );
    case 'why':
      return (
        <div className="page">
          <h3>Why read it</h3>
          <p>{book.whyRead}</p>
          <ol className="themes">
            {book.themes.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ol>
          <Folio n={ctx.number} />
        </div>
      );
    case 'author':
      return (
        <div className="page">
          <h3>{book.author}</h3>
          {book.authorYears ? <p className="eyebrow">{book.authorYears}</p> : null}
          <p>{book.authorBio}</p>
          <Folio n={ctx.number} />
        </div>
      );
    case 'facts':
      return (
        <div className="page">
          <h3>At a glance</h3>
          <dl className="facts">
            <div><dt>First published</dt><dd>{book.yearLabel}</dd></div>
            <div><dt>Written in</dt><dd>{book.language}</dd></div>
            <div><dt>Shelf</dt><dd>{section.name}</dd></div>
            <div><dt>Opening lines</dt><dd>{book.excerpt ? 'Public domain, on the next pages' : 'Still in copyright, so not shown'}</dd></div>
          </dl>
          <Folio n={ctx.number} />
        </div>
      );
    case 'excerpt':
      return (
        <div className="page">
          <h3>First lines</h3>
          <blockquote>{book.excerpt}</blockquote>
          <p className="small">Public-domain text from the opening of {book.title}.</p>
          <Folio n={ctx.number} />
        </div>
      );
    case 'questions':
      return (
        <div className="page">
          <h3>Questions to carry with you</h3>
          <ol className="questions">
            {book.themes.slice(0, 3).map((t, i) => (
              <li key={t}>{QUESTIONS[i % QUESTIONS.length](t, book)}</li>
            ))}
          </ol>
          <Folio n={ctx.number} />
        </div>
      );
    case 'notes':
      return (
        <div className="page">
          <h3>Your notes</h3>
          {ctx.onNote ? (
            <textarea
              className="notes"
              aria-label={`Your notes on ${book.title}`}
              placeholder="Write anything you want to remember about this book…"
              value={ctx.note ?? ''}
              maxLength={4000}
              onChange={(e) => ctx.onNote?.(e.target.value)}
            />
          ) : (
            <div className="notes notes--lined" aria-hidden="true" />
          )}
          <Folio n={ctx.number} />
        </div>
      );
    case 'more':
      return (
        <div className="page">
          <h3>More from {section.name}</h3>
          <ul className="related">
            {ctx.related.map((b) => (
              <li key={b.slug}>
                <button type="button" onClick={() => ctx.onOpenOther?.(b.slug)}>
                  <strong>{b.title}</strong>
                  <span>{b.author}</span>
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className="btn-paper" onClick={ctx.onClose}>Return to the shelf</button>
          <Folio n={ctx.number} />
        </div>
      );
    default:
      return <div className="page page--blank" />;
  }
}
