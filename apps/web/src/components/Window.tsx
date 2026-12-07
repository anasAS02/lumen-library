import { moonPath, type SkyState } from '@/lib/sky';

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const STARS = (() => {
  const rnd = mulberry32(1337);
  return Array.from({ length: 64 }, (_, i) => ({
    id: i,
    x: rnd() * 100,
    y: rnd() * 72,
    size: 1 + rnd() * 2,
    delay: rnd() * 5,
    dur: 2.5 + rnd() * 3,
  }));
})();

export default function Window({ sky }: { sky: SkyState }) {
  const night = sky.theme === 'night';
  return (
    <div className="window" role="img" aria-label={night ? 'A window onto a night sky with the moon and stars' : 'A window onto a daytime sky with the sun'}>
      <div className="window__frame">
        <div className="sky" data-theme={sky.theme}>
          <div className="sky__layer sky__day" />
          <div className="sky__layer sky__night" />

          <div className="stars">
            {STARS.map((s) => (
              <i
                key={s.id}
                style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.size, height: s.size, animationDelay: `${s.delay}s`, animationDuration: `${s.dur}s` }}
              />
            ))}
            <b className="shooting" />
          </div>

          <div className="sun" style={{ left: `${sky.sun.x}%`, top: `${sky.sun.y}%` }} />
          <svg className="moon" viewBox="-24 -24 48 48" style={{ left: `${sky.moon.x}%`, top: `${sky.moon.y}%` }} aria-hidden="true">
            <circle r="20" fill="#2a3556" />
            <path d={moonPath(sky.phase, 20)} fill="#eef1f8" />
          </svg>

          <div className="cloud cloud--1" />
          <div className="cloud cloud--2" />
          <div className="cloud cloud--3" />

          <div className="skybook skybook--1"><i /><i /></div>
          <div className="skybook skybook--2"><i /><i /></div>
          <div className="skybook skybook--3"><i /><i /></div>

          <svg className="skyline" viewBox="0 0 400 70" preserveAspectRatio="none" aria-hidden="true">
            <path
              d="M0 70V52h18v-8h10v8h14V40c0-9 14-9 14 0v12h10V30h3V18l2-6 2 6v12h3v22h16V46h20v-6c0-12 20-12 20 0v6h12V34h3V22l2-8 2 8v12h3v18h18v-8h22V36c0-12 22-12 22 0v10h16V28h3V16l2-8 2 8v12h3v22h14v-6h24V44c0-8 12-8 12 0v6h12V38h22v14h16v-8h20v26Z"
              fill="var(--skyline)"
            />
          </svg>
        </div>
        <span className="mullion mullion--v" />
        <span className="mullion mullion--h" />
      </div>
      <div className="window__sill" />
    </div>
  );
}
