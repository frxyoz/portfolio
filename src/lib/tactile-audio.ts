export type Material = "paper" | "metal" | "stamp";

/** A small, dry material palette; no downloads, music, or ambient playback. */
export function createTactileAudio() {
  const context = new AudioContext();
  const output = context.createGain();
  output.gain.value = 0.6;
  output.connect(context.destination);
  const noise = context.createBuffer(1, Math.ceil(context.sampleRate * 0.2), context.sampleRate);
  const samples = noise.getChannelData(0);
  let seed = 9173;
  for (let i = 0; i < samples.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    samples[i] = seed / 2147483648 - 1;
  }
  let lastClick = -Infinity;
  let lastHover = -Infinity;

  function play(material: Material, hover = false) {
    if (context.state !== "running") return;
    const now = context.currentTime;
    if (hover) {
      if (now - lastHover < 0.24 || now - lastClick < 0.12) return;
      lastHover = now;
    } else {
      if (now - lastClick < 0.08) return;
      lastClick = now;
    }
    const duration = hover ? 0.055 : material === "paper" ? 0.14 : 0.11;
    const gain = context.createGain();
    const volume = hover ? 0.025 : 0.085;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    gain.connect(output);

    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    source.buffer = noise;
    filter.type = material === "paper" ? "bandpass" : "lowpass";
    filter.frequency.value = material === "paper" ? 1800 : material === "metal" ? 4200 : 650;
    filter.Q.value = 0.7;
    source.connect(filter).connect(gain);
    source.start(now);
    source.stop(now + duration);
    source.onended = () => { source.disconnect(); filter.disconnect(); gain.disconnect(); };

    if (material !== "paper") {
      const tone = context.createOscillator();
      const toneGain = context.createGain();
      const frequency = material === "stamp" ? 135 : 2300;
      tone.frequency.setValueAtTime(frequency, now);
      tone.frequency.exponentialRampToValueAtTime(material === "stamp" ? 55 : 1700, now + duration);
      toneGain.gain.setValueAtTime(volume * (material === "stamp" ? 1.8 : 0.25), now);
      toneGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      tone.connect(toneGain).connect(output);
      tone.start(now);
      tone.stop(now + duration);
      tone.onended = () => { tone.disconnect(); toneGain.disconnect(); };
    }
  }

  return {
    play,
    async enable() { await context.resume(); },
    mute() { void context.suspend().catch(() => {}); },
    dispose() { output.disconnect(); void context.close().catch(() => {}); },
  };
}
