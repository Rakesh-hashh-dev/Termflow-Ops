import { lookOf } from './looks.js';

// The light on the campus at a time of day, in minutes since midnight. Between 8:00 and 16:40
// it is the plain daylight that the campus was drawn for.
const SKY = [
  [360, '#8C97BC'], [405, '#F0CDB0'], [480, '#DCE6DC'], [1000, '#DCE6DC'],
  [1060, '#F2C79B'], [1110, '#9A86B4'], [1170, '#2C3560'], [1440, '#1C2446'],
];
const SUN = [
  [360, '#FFC79A'], [450, '#FFF1D6'], [1000, '#FFF1D6'], [1080, '#FFB57A'], [1129, '#FFB57A'], [1130, '#A9BBFF'], [1440, '#A9BBFF'],
];
// How bright the sun is, then the moon. The light changes sides at 18:50, while it is out.
const DIRECT = [[360, 0.9], [420, 2], [480, 2.6], [1000, 2.6], [1080, 1.4], [1130, 0], [1190, 1], [1440, 1]];
const NIGHT = [[360, 0.6], [450, 0], [1030, 0], [1160, 1], [1440, 1]];

const channels = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));

function between(stops, minutes, mix) {
  const next = stops.findIndex(([at]) => at > minutes);
  if (next === 0) return stops[0][1];
  if (next < 0) return stops.at(-1)[1];
  const [[from, a], [to, b]] = [stops[next - 1], stops[next]];
  return mix(a, b, (minutes - from) / (to - from));
}
const number = (a, b, share) => a + (b - a) * share;
const colour = (a, b, share) => {
  const [from, to] = [channels(a), channels(b)];
  return `#${from.map((c, i) => Math.round(number(c, to[i], share)).toString(16).padStart(2, '0')).join('')}`;
};

export function luminance(hex) {
  const [r, g, b] = channels(hex).map(c => (c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function daylight(minutes, look) {
  const { sky: cloud, cover = 0, sun: dim = 1, lamps = 0 } = lookOf(look);
  const night = between(NIGHT, minutes, number);
  // Clouds hardly show after dark.
  const share = cover * (1 - 0.85 * night);
  const clear = between(SKY, minutes, colour);
  const sky = share ? colour(clear, cloud, share) : clear;
  const across = (minutes - 360) / 750;
  return {
    sky,
    // Plain daylight, or which text colour the title needs. Black and white swap where both read equally well.
    text: !share && minutes >= 480 && minutes <= 1000 ? 'plain' : luminance(sky) > 0.179 ? 'black' : 'white',
    direct: between(DIRECT, minutes, number) * dim,
    sun: between(SUN, minutes, colour),
    from: minutes >= 1130 ? [-9, 20, 13] : [-14 + 28 * across, 9 + 11 * Math.sin(Math.PI * Math.min(1, across)), 13],
    night,
    lamps: Math.max(night, lamps),
  };
}

// The same sky as a strip from `first` to `last`, for the time slider.
export const skyStrip = (first, last) =>
  `linear-gradient(90deg, ${SKY.map(([at, hex]) => `${hex} ${(((at - first) / (last - first)) * 100).toFixed(1)}%`).join(', ')})`;
