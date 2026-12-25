import { expect, it } from 'vitest';
import { freeArea, layoutOf } from './layout.js';

it.each([
  [1440, 900, 'side'], [821, 700, 'side'],
  [390, 844, 'sheet'], [768, 1024, 'sheet'], [820, 900, 'sheet'], [360, 480, 'sheet'],
  [844, 390, 'short'], [667, 375, 'short'], [1280, 480, 'short'],
])('lays out %i by %i as %s', (width, height, layout) => {
  expect(layoutOf(width, height)).toBe(layout);
});

it('leaves the campus the space beside or above the panel', () => {
  expect(freeArea(1440, 900, false).left).toBe(376);
  expect(freeArea(390, 844, false).bottom).toBeCloseTo(844 * 0.48);
  expect(freeArea(844, 390, false).left).toBe(352);
  expect(freeArea(667, 375, false).left).toBe(667 / 2 + 12);
});

it('gives the card its share only when there is room', () => {
  expect(freeArea(1440, 900, false).right - freeArea(1440, 900, true).right).toBe(316);
  for (const [width, height] of [[1024, 768], [390, 844], [844, 390]]) {
    expect(freeArea(width, height, true)).toEqual(freeArea(width, height, false));
  }
});
