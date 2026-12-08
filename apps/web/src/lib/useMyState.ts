'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchMyState, syncMine } from './api';
import { readJSON, visitorId, writeJSON } from './storage';
import type { MyState } from './types';

const EMPTY: MyState = { favorites: [], progress: {}, notes: {} };

/**
 * Favorites, reading progress and notes. Local storage is the source of truth;
 * when the API is reachable the server copy is merged in and every change is synced.
 */
export function useMyState() {
  const [state, setState] = useState<MyState>(EMPTY);
  const id = useRef<string>('');

  useEffect(() => {
    id.current = visitorId();
    const local = readJSON<MyState>('state', EMPTY);
    setState(local);
    void fetchMyState(id.current).then((remote) => {
      if (!remote) return;
      setState((current) => {
        const merged: MyState = {
          favorites: Array.from(new Set([...remote.favorites, ...current.favorites])),
          progress: { ...remote.progress, ...current.progress },
          notes: { ...remote.notes, ...current.notes },
        };
        writeJSON('state', merged);
        return merged;
      });
    });
  }, []);

  const update = useCallback((fn: (s: MyState) => MyState) => {
    setState((s) => {
      const next = fn(s);
      writeJSON('state', next);
      return next;
    });
  }, []);

  const toggleFavorite = useCallback(
    (slug: string) => {
      let on = false;
      update((s) => {
        on = !s.favorites.includes(slug);
        return { ...s, favorites: on ? [...s.favorites, slug] : s.favorites.filter((f) => f !== slug) };
      });
      void syncMine(id.current, `favorites/${slug}`, on ? 'PUT' : 'DELETE');
    },
    [update],
  );

  const setProgress = useCallback(
    (slug: string, page: number) => {
      update((s) => ({ ...s, progress: { ...s.progress, [slug]: page } }));
      void syncMine(id.current, `progress/${slug}`, 'PUT', { page });
    },
    [update],
  );

  const noteTimer = useRef<ReturnType<typeof setTimeout>>();
  const setNote = useCallback(
    (slug: string, text: string) => {
      update((s) => {
        const notes = { ...s.notes };
        if (text.trim()) notes[slug] = text;
        else delete notes[slug];
        return { ...s, notes };
      });
      clearTimeout(noteTimer.current);
      noteTimer.current = setTimeout(() => void syncMine(id.current, `notes/${slug}`, 'PUT', { text }), 600);
    },
    [update],
  );

  return { ...state, toggleFavorite, setProgress, setNote };
}
