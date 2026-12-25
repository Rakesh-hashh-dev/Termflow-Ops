import { expect, it } from 'vitest';
import { daylight, luminance } from './daylight.js';
import { LOOKS } from './looks.js';

const DAY = Array.from({ length: 24 * 60 + 1 }, (_, minutes) => minutes);
const contrast = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

it.each(LOOKS)('keeps the title readable against the sky at every minute: $name', ({ id }) => {
  for (const minutes of DAY) {
    const { sky, text } = daylight(minutes, id);
    if (text !== 'plain') expect(contrast(luminance(sky), text === 'white' ? 1 : 0), `minute ${minutes}`).toBeGreaterThan(4.5);
  }
});
it('is plain daylight in working hours', () => {
  for (const minutes of [480, 620, 1000]) expect(daylight(minutes)).toMatchObject({ sky: '#dce6dc', text: 'plain', direct: 2.6, night: 0 });
});
it('never jumps, except when the light changes sides in the dark', () => {
  for (const minutes of DAY.slice(1)) {
    const [a, b] = [daylight(minutes - 1), daylight(minutes)];
    expect(Math.abs(a.direct - b.direct)).toBeLessThan(0.05);
    expect(Math.abs(a.night - b.night)).toBeLessThan(0.05);
    if (Math.hypot(...a.from.map((v, i) => v - b.from[i])) > 0.2) expect(b.direct).toBeLessThan(0.05);
  }
});
