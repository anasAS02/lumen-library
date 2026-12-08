import type { ReactNode } from 'react';

interface IconButtonProps {
  label: string;
  pressed?: boolean;
  badge?: number;
  onClick: () => void;
  children: ReactNode;
}

export default function IconButton({ label, pressed, badge, onClick, children }: IconButtonProps) {
  return (
    <button type="button" className="tool-btn" aria-label={label} title={label} aria-pressed={pressed} onClick={onClick}>
      {children}
      {badge ? <span className="tool-btn__badge">{badge}</span> : null}
    </button>
  );
}
