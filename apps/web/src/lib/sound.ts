/** Tiny synthesized paper sounds, no audio files needed. */
export interface PaperSound {
  flip(): void;
  thud(): void;
  setMuted(muted: boolean): void;
  readonly muted: boolean;
}

export function createPaperSound(initialMuted = false): PaperSound {
  let ctx: AudioContext | null = null;
  let muted = initialMuted;

  const context = (): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx ??= new Ctor();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  };

  return {
    get muted() {
      return muted;
    },
    setMuted(value) {
      muted = value;
    },
    flip() {
      const c = muted ? null : context();
      if (!c) return;
      const length = Math.floor(c.sampleRate * 0.22);
      const buffer = c.createBuffer(1, length, c.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        const t = i / length;
        data[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * t) ** 2;
      }
      const src = c.createBufferSource();
      src.buffer = buffer;
      const band = c.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.value = 3200;
      band.Q.value = 0.7;
      const gain = c.createGain();
      gain.gain.value = 0.18;
      src.connect(band).connect(gain).connect(c.destination);
      src.start();
    },
    thud() {
      const c = muted ? null : context();
      if (!c) return;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(110, c.currentTime);
      osc.frequency.exponentialRampToValueAtTime(48, c.currentTime + 0.18);
      gain.gain.setValueAtTime(0.25, c.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.22);
      osc.connect(gain).connect(c.destination);
      osc.start();
      osc.stop(c.currentTime + 0.25);
    },
  };
}
