import type { LibraryData, MyState } from './types';

const BASE = process.env.NEXT_PUBLIC_API_BASE ?? '/api';

/** Loads the library exclusively from the NestJS API. */
export async function fetchLibrary(): Promise<LibraryData> {
  const res = await fetch(`${BASE}/library`, { signal: AbortSignal.timeout(2500) });
  if (!res.ok) throw new Error(`Library API returned HTTP ${res.status}`);
  const data = (await res.json()) as LibraryData;
  if (!data.sections?.length) throw new Error('Library API returned no sections');
  return data;
}

function headers(visitorId: string): HeadersInit {
  return { 'Content-Type': 'application/json', 'x-visitor-id': visitorId };
}

export async function fetchMyState(visitorId: string): Promise<MyState | null> {
  try {
    const res = await fetch(`${BASE}/me/state`, { headers: headers(visitorId), signal: AbortSignal.timeout(2500) });
    return res.ok ? ((await res.json()) as MyState) : null;
  } catch {
    return null;
  }
}

/** Fire-and-forget write. Local storage is the source of truth, the API is a best-effort sync. */
export async function syncMine(
  visitorId: string,
  path: string,
  method: 'PUT' | 'DELETE',
  body?: unknown,
): Promise<boolean> {
  try {
    const res = await fetch(`${BASE}/me/${path}`, {
      method,
      headers: headers(visitorId),
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return res.ok;
  } catch {
    return false;
  }
}
