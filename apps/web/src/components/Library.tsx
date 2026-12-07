'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchLibrary, type DataSource } from '@/lib/api';
import type { Book, LibraryData, Section } from '@/lib/types';

export default function Library() {
  const [data, setData] = useState<LibraryData | null>(null);
  const [source, setSource] = useState<DataSource>('api');

  useEffect(() => {
    let alive = true;
    fetchLibrary().then((r) => {
      if (!alive) return;
      setData(r.data);
      setSource(r.source);
    });
    return () => {
      alive = false;
    };
  }, []);





  return (
    <main style={{ padding: 24, fontFamily: 'system-ui' }}>
      <h1>Lumen Library</h1>
      <p>Data source: {data ? source : 'loading…'}</p>
      <ul>
        {data?.sections.map((s) => (
          <li key={s.slug}>
            {s.name}: {s.books.length} books
          </li>
        ))}
      </ul>
    </main>
  );
}
