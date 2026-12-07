import type { Mode } from '@/lib/sky';

const OPTIONS: { value: Mode; label: string; hint: string }[] = [
  { value: 'auto', label: 'Auto', hint: 'Follow the time on your clock' },
  { value: 'day', label: 'Day', hint: 'Always daytime' },
  { value: 'night', label: 'Night', hint: 'Always night, with lamps lit' },
];

export default function ModeSwitch({ mode, onChange }: { mode: Mode; onChange: (m: Mode) => void }) {
  return (
    <div className="segmented" role="group" aria-label="Time of day">
      {OPTIONS.map((o) => (
        <button key={o.value} type="button" aria-pressed={mode === o.value} title={o.hint} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
