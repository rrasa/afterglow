let context,
  music,
  rain,
  wind,
  beat = 0,
  next = 0,
  playing = false,
  sounds = false,
  track = 0;
const tracks = [
  [
    [48, 55, 59, 64],
    [45, 52, 55, 60],
    [41, 48, 52, 57],
    [43, 50, 53, 59],
  ],
  [
    [50, 57, 60, 65],
    [43, 50, 59, 62],
    [48, 55, 59, 64],
    [45, 52, 55, 60],
  ],
  [
    [41, 48, 52, 57],
    [40, 47, 50, 55],
    [45, 52, 55, 60],
    [43, 50, 53, 59],
  ],
];
function noise(hz) {
  const buf = context.createBuffer(
    1,
    context.sampleRate * 4,
    context.sampleRate,
  );
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const source = context.createBufferSource(),
    filter = context.createBiquadFilter(),
    gain = context.createGain();
  source.buffer = buf;
  source.loop = true;
  filter.frequency.value = hz;
  gain.gain.value = 0;
  source.connect(filter).connect(gain).connect(context.destination);
  source.start();
  return gain;
}
function note(key, start, duration, level, out = music) {
  const osc = context.createOscillator(),
    env = context.createGain();
  osc.frequency.value = 440 * 2 ** ((key - 69) / 12);
  env.gain.setValueAtTime(0.0001, start);
  env.gain.linearRampToValueAtTime(level, start + 0.024);
  env.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(env).connect(out);
  osc.start(start);
  osc.stop(start + duration);
}
function schedule() {
  if (!playing) return;
  next = Math.max(next, context.currentTime);
  while (next < context.currentTime + 0.18) {
    const chord = tracks[track][Math.floor(beat / 8) % 4];
    if (beat % 8 === 0)
      chord.forEach((key, i) => note(key, next + i * 0.034, 3.8, 0.135));
    if (beat % 4 === 0) note(chord[0] - 12, next, 1.65, 0.23);
    if (beat % 8 === 0 || beat % 8 === 5) note(34, next, 0.3, 0.27);
    if ([2, 5, 7].includes(beat % 8))
      note(chord[((beat * 7) % 11) % 4] + 12, next + 0.04, 1.55, 0.083);
    beat++;
    next += [0.414, 0.376, 0.449][track];
  }
}
export function unlock() {
  if (!context) {
    context = new AudioContext();
    music = context.createGain();
    music.connect(context.destination);
    rain = noise(3400);
    wind = noise(320);
    setInterval(schedule, 100);
  }
  context.resume();
}
export function mix(song, ambient, index, volumes) {
  unlock();
  if (index !== track) {
    beat = 0;
    track = index;
  }
  playing = song;
  sounds = ambient;
  [music, rain, wind].forEach((node, i) =>
    node.gain.setTargetAtTime(
      (i ? sounds : playing) ? volumes[i] * [0.008, 0.002, 0.006][i] : 0,
      context.currentTime,
      0.07,
    ),
  );
}
export function chime() {
  if (context)
    [72, 76, 79].forEach((n, i) =>
      note(n, context.currentTime + 0.24 * i, 1.6, 0.16, context.destination),
    );
}
