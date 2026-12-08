import type { ReactNode } from 'react';
import type { SkyState } from '@/lib/sky';
import Window from './Window';
import '@/styles/scene.css';

interface RoomProps {
  sky: SkyState;
  hint?: ReactNode;
  children?: ReactNode;
}

export default function Room({ sky, hint, children }: RoomProps) {
  return (
    <main className="room" data-theme={sky.theme}>
      <div className="wall-bg wall-bg--day" aria-hidden="true" />
      <div className="wall-bg wall-bg--night" aria-hidden="true" />
      <div className="wall">
        <Window sky={sky} />
        <div className="room__hint">
          {hint}
        </div>
        <div className="cases">{children}</div>
      </div>
      <div className="floor" aria-hidden="true" />
    </main>
  );
}
