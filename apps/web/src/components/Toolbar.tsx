import type { ReactNode } from 'react';
import '@/styles/ui.css';

export default function Toolbar({ children }: { children?: ReactNode }) {
  return (
    <header className="toolbar">
      <a className="brand" href="/" aria-label="Lumen Library, home">
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path d="M9 3h6l2 7H7l2-7Z" fill="currentColor" opacity=".9" />
          <path d="M12 10v7m-4 4h8m-6-4h4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none" />
        </svg>
        <span>Lumen Library</span>
      </a>
      <div className="toolbar__tools">{children}</div>
    </header>
  );
}
