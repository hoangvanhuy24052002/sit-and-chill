import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { renderThemeCss } from '../src/css.ts';
import { colors, contrastRatio } from '../src/index.ts';

describe('design tokens', () => {
  it('theme.css is in sync with tokens (run `pnpm --filter @sitchill/ui gen:css`)', () => {
    const file = readFileSync(fileURLToPath(new URL('../theme.css', import.meta.url)), 'utf8');
    expect(file).toBe(renderThemeCss());
  });

  // WCAG 2.1 AA: 4.5:1 for normal text.
  it.each([
    ['body text on cream', colors.coffee[900], colors.cream[50]],
    ['muted text on cream', colors.coffee[600], colors.cream[50]],
    ['white on lacquer', '#FFFFFF', colors.lacquer[600]],
    ['white on stool blue', '#FFFFFF', colors.stoolBlue[600]],
    ['white on bamboo', '#FFFFFF', colors.bamboo[600]],
    ['white on coffee', '#FFFFFF', colors.coffee[800]],
    ['cream on coffee', colors.cream[100], colors.coffee[900]],
  ])('%s meets AA contrast', (_label, fg, bg) => {
    expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });
});
