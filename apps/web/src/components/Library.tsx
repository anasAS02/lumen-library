'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchLibrary } from '@/lib/api';
import type { Book, LibraryData, Section } from '@/lib/types';
import { skyState, type Mode } from '@/lib/sky';
import { readJSON, writeJSON } from '@/lib/storage';
import Room from './Room';
import Toolbar from './Toolbar';
import ModeSwitch from './ModeSwitch';
import { matches } from '@/lib/search';
import Bookcase from './Bookcase';
import BookTooltip, { type HoverInfo } from './BookTooltip';
import SearchBox from './SearchBox';
import Reader from './Reader';
import { pageKinds, buildLeaves } from '@/lib/leaves';
import { useMyState } from '@/lib/useMyState';
import { createPaperSound } from '@/lib/sound';
import IconButton from './IconButton';
import ReadingList, { type ListedBook } from './ReadingList';

export default function Library() {
  const [data, setData] = useState<LibraryData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    fetchLibrary()
      .then((library) => {
        if (alive) setData(library);
      })
      .catch((error: unknown) => {
        if (alive) setLoadError(error instanceof Error ? error.message : String(error));
      });
    return () => {
      alive = false;
    };
  }, []);

  const [mode, setMode] = useState<Mode>('auto');
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setMode(readJSON<Mode>('mode', 'auto'));
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);

  const sky = useMemo(() => skyState(mode, now ?? new Date(2026, 0, 1, 12)), [mode, now]);

  useEffect(() => {
    document.documentElement.dataset.theme = sky.theme;
  }, [sky.theme]);

  const changeMode = useCallback((m: Mode) => {
    setMode(m);
    writeJSON('mode', m);
  }, []);

  const [query, setQuery] = useState('');
  const [hover, setHover] = useState<HoverInfo | null>(null);

  // the shelves lean a few degrees toward the pointer
  useEffect(() => {
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const root = document.documentElement.style;
        root.setProperty('--mx', String((e.clientX / window.innerWidth) * 2 - 1));
        root.setProperty('--my', String((e.clientY / window.innerHeight) * 2 - 1));
      });
    };
    window.addEventListener('pointermove', onMove);
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  const matchCount = useMemo(() => {
    if (!data || !query.trim()) return null;
    return data.sections.reduce((n, s) => n + s.books.filter((b) => matches(b, query)).length, 0);
  }, [data, query]);

  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const index = useMemo(() => {
    const map = new Map<string, { book: Book; section: Section }>();
    data?.sections.forEach((section) => section.books.forEach((book) => map.set(book.slug, { book, section })));
    return map;
  }, [data]);
  const opened = openSlug ? index.get(openSlug) : undefined;
  const openBook = useCallback((book: Book) => setOpenSlug(book.slug), []);
  const leafCount = useMemo(() => buildLeaves(pageKinds({ excerpt: null })).length, []);

  const mine = useMyState();
  const favorites = useMemo(() => new Set(mine.favorites), [mine.favorites]);
  const [muted, setMuted] = useState(false);
  const [listOpen, setListOpen] = useState(false);
  const sound = useMemo(() => createPaperSound(), []);

  useEffect(() => {
    const saved = readJSON<boolean>('muted', false);
    setMuted(saved);
    sound.setMuted(saved);
  }, [sound]);

  const toggleMuted = useCallback(() => {
    setMuted((m) => {
      sound.setMuted(!m);
      writeJSON('muted', !m);
      return !m;
    });
  }, [sound]);

  const listed: ListedBook[] = mine.favorites.flatMap((slug) => {
    const hit = index.get(slug);
    return hit ? [{ book: hit.book, sectionName: hit.section.name, progress: mine.progress[slug] ?? 0 }] : [];
  });

  return (
    <>
      <Toolbar>
        <SearchBox value={query} onChange={setQuery} resultCount={matchCount} />
        <ModeSwitch mode={mode} onChange={changeMode} />
        <IconButton label={muted ? 'Turn page sounds on' : 'Turn page sounds off'} pressed={!muted} onClick={toggleMuted}>
          {muted ? '🔇' : '🔊'}
        </IconButton>
        <IconButton label="Your reading list" badge={mine.favorites.length} onClick={() => setListOpen(true)}>
          🔖
        </IconButton>
      </Toolbar>

      <Room
        sky={sky}
        hint={
          <>
            <p>Hover a book to see who wrote it. Click to open it.</p>
            {loadError ? <p role="alert">Could not load books from the API: {loadError}</p> : null}
          </>
        }
      >
        {data
          ? data.sections.map((section) => (
              <Bookcase
                key={section.slug}
                section={section}
                query={query}
                favorites={favorites}
                onHover={setHover}
                onOpen={openBook}
              />
            ))
          : loadError
            ? null
            : Array.from({ length: 6 }, (_, i) => <div key={i} className="case case--skeleton" aria-hidden="true" />)}
      </Room>

      <BookTooltip info={hover} />

      {opened ? (
        <Reader
          key={opened.book.slug}
          book={opened.book}
          section={opened.section}
          onClose={() => setOpenSlug(null)}
          onOpenOther={setOpenSlug}
          sound={sound}
          favorite={favorites.has(opened.book.slug)}
          onToggleFavorite={() => mine.toggleFavorite(opened.book.slug)}
          note={mine.notes[opened.book.slug]}
          onNote={(text) => mine.setNote(opened.book.slug, text)}
          initialLeaf={mine.progress[opened.book.slug]}
          onProgress={(leaf) => mine.setProgress(opened.book.slug, leaf)}
        />
      ) : null}

      {listOpen ? (
        <ReadingList
          items={listed}
          leafCount={leafCount}
          onClose={() => setListOpen(false)}
          onOpen={(slug) => {
            setListOpen(false);
            setOpenSlug(slug);
          }}
        />
      ) : null}
    </>
  );
}
