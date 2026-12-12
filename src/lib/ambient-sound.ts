/**
 * Ambient sound, generated live with the Web Audio API (no audio file).
 *
 * A soft, slowly breathing A-major pad (A2 · E3 · A3 · C#4 · E4) with gentle
 * detuning, a moving filter and a slow swell. Its notes are high enough to
 * play on laptop and phone speakers (which can't reproduce deep bass).
 * Works with a live AudioContext or an OfflineAudioContext (used for testing).
 */
export const AMBIENT_VOLUME = 0.45;

export function createAmbient(ctx: BaseAudioContext) {
  // master volume (starts silent; the caller fades it in)
  const master = ctx.createGain();
  master.gain.value = 0;

  // keeps peaks smooth on any speaker
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -18;
  comp.ratio.value = 3;
  master.connect(comp).connect(ctx.destination);

  // slow "breathing" swell
  const swell = ctx.createGain();
  swell.gain.value = 0.8;
  const swellLfo = ctx.createOscillator();
  const swellDepth = ctx.createGain();
  swellLfo.frequency.value = 0.09;
  swellDepth.gain.value = 0.2;
  swellLfo.connect(swellDepth).connect(swell.gain);
  swell.connect(master);

  // warm filter that slowly opens and closes
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 1500;
  filter.Q.value = 0.8;
  const filterLfo = ctx.createOscillator();
  const filterDepth = ctx.createGain();
  filterLfo.frequency.value = 0.05;
  filterDepth.gain.value = 500;
  filterLfo.connect(filterDepth).connect(filter.frequency);
  filter.connect(swell);

  const notes = [
    { f: 110.0, type: "triangle" as OscillatorType, g: 0.18 }, // A2
    { f: 164.81, type: "sine" as OscillatorType, g: 0.2 }, // E3
    { f: 220.0, type: "sine" as OscillatorType, g: 0.22 }, // A3
    { f: 277.18, type: "sine" as OscillatorType, g: 0.14 }, // C#4
    { f: 329.63, type: "sine" as OscillatorType, g: 0.12 }, // E4
  ];
  const oscs: OscillatorNode[] = [];
  notes.forEach((n) => {
    // two slightly detuned voices per note = a soft, wide "chorus"
    [-4, 4].forEach((cents) => {
      const o = ctx.createOscillator();
      o.type = n.type;
      o.frequency.value = n.f;
      o.detune.value = cents;
      const g = ctx.createGain();
      g.gain.value = n.g / 2;
      o.connect(g).connect(filter);
      oscs.push(o);
    });
  });

  const sources = [...oscs, swellLfo, filterLfo];
  sources.forEach((s) => s.start());

  return {
    master,
    stop: () => sources.forEach((s) => s.stop()),
  };
}
