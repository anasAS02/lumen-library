// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import library from '@/data/library.json';
import Library from './Library';

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  vi.stubGlobal(
    'fetch',
    vi.fn().mockImplementation((url: string) =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(url.endsWith('/library') ? library : { favorites: [], progress: {}, notes: {} }),
      }),
    ),
  );
  window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never;
  window.localStorage.clear();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

async function mount() {
  render(<Library />);
  await act(async () => {
    await vi.advanceTimersByTimeAsync(50);
  });
}

describe('Library room', () => {
  it('renders books returned by the API', async () => {
    await mount();
    expect(screen.getAllByRole('region').length).toBe(6);
    expect(screen.getAllByRole('button', { name: /Open this book/ })).toHaveLength(36);
    expect(screen.getByRole('button', { name: /^Dune by Frank Herbert, 1965/ })).toBeTruthy();
  });

  it('does not show bundled books when the API is unavailable', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('API unavailable')));
    await mount();
    expect(screen.getByRole('alert').textContent).toContain('API unavailable');
    expect(screen.queryAllByRole('button', { name: /Open this book/ })).toHaveLength(0);
  });

  it('uses the API response instead of a local default', async () => {
    const apiLibrary = {
      sections: [
        {
          ...library.sections[0],
          slug: 'api-section',
          name: 'API section',
          books: [{ ...library.sections[0].books[0], slug: 'api-only-book', title: 'API-only book' }],
        },
      ],
    };
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation((url: string) =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve(url.endsWith('/library') ? apiLibrary : { favorites: [], progress: {}, notes: {} }),
        }),
      ),
    );
    await mount();
    expect(screen.getByRole('button', { name: /^API-only book/ })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /^Dune/ })).toBeNull();
  });

  it('switches between day and night and remembers it', async () => {
    await mount();
    fireEvent.click(screen.getByRole('button', { name: 'Night' }));
    expect(document.documentElement.dataset.theme).toBe('night');
    expect(JSON.parse(window.localStorage.getItem('lumen.mode')!)).toBe('night');
    fireEvent.click(screen.getByRole('button', { name: 'Day' }));
    expect(document.documentElement.dataset.theme).toBe('day');
  });

  it('shows a hover card with title, author and details', async () => {
    await mount();
    const book = screen.getByRole('button', { name: /^Neuromancer by William Gibson/ });
    fireEvent.pointerEnter(book);
    const tip = screen.getByRole('tooltip');
    expect(within(tip).getByText('Neuromancer')).toBeTruthy();
    expect(within(tip).getByText(/William Gibson/)).toBeTruthy();
    expect(within(tip).getByText('1984')).toBeTruthy();
    fireEvent.pointerLeave(book);
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('dims books that do not match the search', async () => {
    await mount();
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'hobbit' } });
    expect(screen.getByRole('button', { name: /^The Hobbit/ }).getAttribute('data-match')).toBe('yes');
    expect(screen.getByRole('button', { name: /^Dune/ }).getAttribute('data-match')).toBe('no');
    expect(screen.getByText('1 book')).toBeTruthy();
  });

  it('opens a book, flips pages with the keyboard, saves it to the reading list and closes', async () => {
    await mount();
    fireEvent.click(screen.getByRole('button', { name: /^Frankenstein by/ }));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(400); // book slides off the shelf
    });
    const reader = screen.getByRole('dialog', { name: /Frankenstein/ });
    expect(within(reader).getByText('Cover')).toBeTruthy();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(800); // cover swings open
    });
    expect(within(reader).getByText('Page 1 of 8')).toBeTruthy();

    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(within(reader).getByText('Pages 2–3 of 8')).toBeTruthy();
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(within(reader).getByText('Page 1 of 8')).toBeTruthy();

    // public-domain book: the opening lines page exists
    expect(reader.textContent).toContain('You will rejoice to hear');

    fireEvent.click(within(reader).getByRole('button', { name: /Add to reading list/ }));
    expect(within(reader).getByRole('button', { name: /In your reading list/ })).toBeTruthy();

    fireEvent.keyDown(window, { key: 'Escape' });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(800);
    });
    expect(screen.queryByRole('dialog', { name: /Frankenstein/ })).toBeNull();
    expect(document.querySelectorAll('.book__ribbon')).toHaveLength(1);

    fireEvent.click(screen.getByRole('button', { name: 'Your reading list' }));
    expect(within(screen.getByRole('dialog', { name: 'Your reading list' })).getByText('Frankenstein')).toBeTruthy();
  });

  it('keeps notes per book', async () => {
    await mount();
    fireEvent.click(screen.getByRole('button', { name: /^Dune by/ }));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1200);
    });
    const box = screen.getByLabelText(/Your notes on Dune/);
    fireEvent.change(box, { target: { value: 'Read the appendices' } });
    const saved = JSON.parse(window.localStorage.getItem('lumen.state')!);
    expect(saved.notes.dune).toBe('Read the appendices');
  });
});
