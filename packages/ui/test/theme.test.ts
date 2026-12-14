import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { renderThemeCss } from '../src/css.ts';
import { contrastRatio, fontSizes, themes, type ThemeColors } from '../src/index.ts';

type Pair = [keyof ThemeColors, keyof ThemeColors];

/** Every text/background pair components use (WCAG 2.1 AA: 4.5:1 for normal text). */
const TEXT_PAIRS: Pair[] = [
  ['ink', 'canvas'],
  ['ink', 'surface'],
  ['ink', 'surfaceAlt'],
  ['muted', 'canvas'],
  ['muted', 'surface'],
  ['muted', 'surfaceAlt'],
  ['muted', 'primarySoft'],
  ['onPrimary', 'primary'],
  ['onPrimary', 'primaryHover'],
  ['primaryInk', 'canvas'],
  ['primaryInk', 'surface'],
  ['primaryInk', 'primarySoft'],
  ['onBlue', 'blue'],
  ['blueInk', 'canvas'],
  ['blueInk', 'surface'],
  ['blueInk', 'blueSoft'],
  ['onMango', 'mango'],
  ['mangoInk', 'surface'],
  ['mangoInk', 'mangoSoft'],
  ['onLotus', 'lotus'],
  ['lotusInk', 'surface'],
  ['lotusInk', 'lotusSoft'],
  ['onSuccess', 'success'],
  ['successInk', 'surface'],
  ['successInk', 'successSoft'],
  ['onInverse', 'inverse'],
  ['ink', 'primarySoft'],
  ['ink', 'mangoSoft'],
  ['ink', 'blueSoft'],
  ['ink', 'lotusSoft'],
  ['ink', 'successSoft'],
];

describe('design tokens', () => {
  it('theme.css is in sync with tokens (run `pnpm --filter @sitchill/ui gen:css`)', () => {
    const file = readFileSync(fileURLToPath(new URL('../theme.css', import.meta.url)), 'utf8');
    expect(file).toBe(renderThemeCss());
  });

  for (const [name, theme] of Object.entries(themes)) {
    it.each(TEXT_PAIRS)(`${name}: %s on %s meets AA contrast`, (fg, bg) => {
      expect(contrastRatio(theme[fg], theme[bg])).toBeGreaterThanOrEqual(4.5);
    });

    it(`${name}: focus ring is visible on the page (3:1)`, () => {
      expect(contrastRatio(theme.focus, theme.canvas)).toBeGreaterThanOrEqual(3);
      expect(contrastRatio(theme.focus, theme.surface)).toBeGreaterThanOrEqual(3);
    });
  }

  it('both themes define the same colours', () => {
    expect(Object.keys(themes.night).sort()).toEqual(Object.keys(themes.light).sort());
  });

  it('type scale meets the size rules', () => {
    expect(fontSizes.base).toBeGreaterThanOrEqual(16);
    expect(fontSizes.cardName).toBeGreaterThanOrEqual(18);
    expect(fontSizes.cardName).toBeLessThanOrEqual(22);
    expect(fontSizes.itemTitle).toBeGreaterThanOrEqual(26);
    expect(fontSizes.itemTitle).toBeLessThanOrEqual(32);
    expect(fontSizes.price).toBeGreaterThanOrEqual(17);
    expect(fontSizes.subtitle).toBeGreaterThanOrEqual(14);
    expect(fontSizes.pickup).toBeGreaterThanOrEqual(72);
  });
});
