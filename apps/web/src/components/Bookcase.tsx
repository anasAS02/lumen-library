import { matches } from '@/lib/search';
import type { Book, Section } from '@/lib/types';
import Book3D from './Book3D';
import type { HoverInfo } from './BookTooltip';
import '@/styles/bookcase.css';

interface BookcaseProps {
  section: Section;
  query: string;
  favorites?: ReadonlySet<string>;
  onHover: (info: HoverInfo | null) => void;
  onOpen: (book: Book) => void;
}

export default function Bookcase({ section, query, favorites, onHover, onOpen }: BookcaseProps) {
  return (
    <section className="case" aria-label={`${section.name} shelf`}>
      <header className="case__plaque">
        <h2>{section.name}</h2>
      </header>
      <div className="case__frame">
        <div className="case__lamp" aria-hidden="true" />
        <div className="case__row">
          {section.books.map((book) => (
            <Book3D
              key={book.slug}
              book={book}
              sectionName={section.name}
              sectionHue={section.hue}
              match={matches(book, query)}
              favorite={favorites?.has(book.slug)}
              onHover={onHover}
              onOpen={onOpen}
            />
          ))}
        </div>
        <div className="case__plank" />
      </div>
      <p className="case__tagline">{section.tagline}</p>
    </section>
  );
}
