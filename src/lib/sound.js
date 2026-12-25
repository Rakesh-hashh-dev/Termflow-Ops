import { due } from './cues.js';

// Soft sounds made in the browser, so there are no audio files. Nothing exists until it is switched on.
const NOTES = { step: [[523, 0, 0.12, 0.25]], bell: [[659, 0, 1.4, 0.5], [1318, 0, 0.9, 0.18], [1979, 0, 0.5, 0.08]], trouble: [[196, 0, 0.35, 0.6], [147, 0.18, 0.5, 0.6]], fixed: [[392, 0, 0.18, 0.4], [587, 0.14, 0.4, 0.4]], push: [[880, 0, 0.16, 0.35], [1175, 0.1, 0.35, 0.35]] };

export function createSound(player) {
  let ctx, out, rain, noise, stops = [], raining = false;
  let before = null, told = null;

  function note([pitch, wait, length, loud]) {
    const at = ctx.currentTime + wait;
    const tone = ctx.createOscillator(), level = ctx.createGain();
    tone.frequency.value = pitch;
    level.gain.setValueAtTime(0, at);
    level.gain.linearRampToValueAtTime(loud, at + 0.012);
    level.gain.exponentialRampToValueAtTime(0.0008, at + length);
    tone.connect(level).connect(out);
    tone.start(at);
    tone.stop(at + length);
  }
  function hiss(filter, level) {
    const source = ctx.createBufferSource();
    source.buffer = noise;
    source.connect(filter).connect(level).connect(out);
    return source;
  }
  function paper() {
    const at = ctx.currentTime;
    const filter = new BiquadFilterNode(ctx, { type: 'bandpass', frequency: 2600, Q: 0.8 });
    const level = new GainNode(ctx, { gain: 0 });
    level.gain.linearRampToValueAtTime(0.16, at + 0.05);
    level.gain.exponentialRampToValueAtTime(0.0008, at + 0.3);
    const source = hiss(filter, level);
    source.start(at);
    source.stop(at + 0.3);
  }
  const play = name => (name === 'paper' ? paper() : NOTES[name].forEach(note));

  function follow() {
    const { run, playing } = player.view();
    // With reduced motion steps are shown finished, so only the first sound of each new step plays.
    const now = { ...player.spot, run };
    const here = before?.run === run ? before : null;
    if (player.still) { if (here?.index !== now.index) due(run.steps, null, { ...now, progress: 0 }).slice(0, 1).forEach(play); }
    else if (playing) due(run.steps, here, now).forEach(play);
    before = now;
    const wet = raining && (playing || player.still);
    if (wet !== told) rain.gain.setTargetAtTime(wet ? 0.1 : 0, ctx.currentTime, 0.3);
    told = wet;
  }
  const hush = () => { if (document.hidden) ctx.suspend(); else ctx.resume(); };

  return {
    // Browsers only allow sound after a click, so this must run inside one.
    on() {
      ctx = new AudioContext();
      out = new GainNode(ctx, { gain: 0.22 });
      out.connect(ctx.destination);
      noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      noise.getChannelData(0).forEach((_, i, all) => { all[i] = Math.random() * 2 - 1; });
      rain = new GainNode(ctx, { gain: 0 });
      const shower = hiss(new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 1500 }), rain);
      shower.loop = true;
      shower.start();
      before = { ...player.spot, run: player.view().run };
      told = null;
      stops = [player.onFrame(follow)];
      document.addEventListener('visibilitychange', hush);
      follow();
      play('step');
    },
    off() {
      if (!ctx) return;
      stops.forEach(stop => stop());
      document.removeEventListener('visibilitychange', hush);
      ctx.close();
      ctx = null;
    },
    weather(look) { raining = look === 'rain'; if (ctx) follow(); },
  };
}
