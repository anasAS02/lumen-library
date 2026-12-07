'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchLibrary, type DataSource } from '@/lib/api';
import type { Book, LibraryData, Section } from '@/lib/types';
import { skyState, type Mode } from '@/lib/sky';
import { readJSON, writeJSON } from '@/lib/storage';
import Room from './Room';
import Toolbar from './Toolbar';
import ModeSwitch from './ModeSwitch';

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




  return (
    <>
      <Toolbar>
        <ModeSwitch mode={mode} onChange={changeMode} />
      </Toolbar>

      <Room
        sky={sky}
        offline={source === 'offline'}
        hint={
          <p>
            The shelves are being built…
          </p>
        }
      >
      </Room>



    </>
  );
}
