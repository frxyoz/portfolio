export type Material = "paper" | "metal" | "stamp" | "pop";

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
  let popIndex = 0;

  function pop(now: number, hover: boolean) {
    // A soft rubbery body with a quick, bright lip; four subtle pitch variations.
    const pitch = [1, 0.96, 1.04, 1.01][popIndex++ % 4];
    const duration = hover ? 0.09 : 0.15;
    const volume = hover ? 0.07 : 0.38;
    const body = context.createOscillator();
    const bodyGain = context.createGain();
    body.type = "sine";
    body.frequency.setValueAtTime((hover ? 520 : 820) * pitch, now);
    body.frequency.exponentialRampToValueAtTime((hover ? 260 : 310) * pitch, now + 0.025);
    body.frequency.exponentialRampToValueAtTime(135 * pitch, now + duration);
    bodyGain.gain.setValueAtTime(0.0001, now);
    bodyGain.gain.exponentialRampToValueAtTime(volume, now + 0.003);
    bodyGain.gain.exponentialRampToValueAtTime(volume * 0.45, now + 0.028);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    body.connect(bodyGain).connect(output);
    body.start(now);
    body.stop(now + duration);
    body.onended = () => { body.disconnect(); bodyGain.disconnect(); };

    // Hover uses only the rounded body, without the brighter click transient.
    if (hover) return;

    const lip = context.createOscillator();
    const lipGain = context.createGain();
    lip.type = "triangle";
    lip.frequency.setValueAtTime(1500 * pitch, now);
    lip.frequency.exponentialRampToValueAtTime(480 * pitch, now + 0.025);
    lipGain.gain.setValueAtTime(0.0001, now);
    lipGain.gain.exponentialRampToValueAtTime(volume * 0.12, now + 0.002);
    lipGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
    lip.connect(lipGain).connect(output);
    lip.start(now);
    lip.stop(now + 0.04);
    lip.onended = () => { lip.disconnect(); lipGain.disconnect(); };
  }

  function play(material: Material, hover = false) {
    if (context.state !== "running") return;
    const now = context.currentTime;
    // Interaction cooldowns keep advancing while the audio clock is suspended.
    const eventTime = performance.now() / 1000;
    if (hover) {
      if (eventTime - lastHover < 0.24 || eventTime - lastClick < 0.12) return;
      lastHover = eventTime;
    } else {
      if (eventTime - lastClick < 0.08) return;
      lastClick = eventTime;
    }
    if (material === "pop") {
      pop(now, hover);
      return;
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
