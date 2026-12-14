import { colors, fontSizes, radii, shadows, themes, type ThemeColors } from './tokens.ts';

/**
 * Renders the Tailwind v4 theme consumed by the web app:
 *  - palette colours (`bg-stool-red-600`, …),
 *  - semantic colours (`bg-canvas`, `text-ink`, `bg-primary`, …) that point at
 *    CSS variables, switched by `[data-theme="night"]` (Night Chill),
 *  - fonts, radii, type scale and shadows.
 */
export function renderThemeCss(): string {
  const lines: string[] = [
    '/* GENERATED from packages/ui/src/tokens.ts — run `pnpm --filter @sitchill/ui gen:css`. */',
    '@theme {',
  ];
  for (const [name, value] of Object.entries(colors)) {
    if (typeof value === 'string') {
      lines.push(`  --color-${name}: ${value};`);
    } else {
      for (const [shade, hex] of Object.entries(value)) {
        lines.push(`  --color-${kebab(name)}-${shade}: ${hex};`);
      }
    }
  }
  lines.push('  --font-sans: var(--font-be-vietnam-pro), "Be Vietnam Pro", system-ui, sans-serif;');
  lines.push('  --font-display: var(--font-baloo-2), "Baloo 2", var(--font-sans);');
  for (const [name, px] of Object.entries(radii)) {
    lines.push(`  --radius-${name}: ${px}px;`);
  }
  for (const [name, px] of Object.entries(fontSizes)) {
    lines.push(`  --text-${kebab(name)}: ${px / 16}rem;`);
  }
  lines.push(`  --shadow-card: ${shadows.card};`);
  lines.push(`  --shadow-pop: ${shadows.pop};`);
  lines.push(`  --shadow-lantern: ${shadows.lantern};`);
  lines.push(`  --shadow-maple: ${shadows.maple};`);
  lines.push('}', '');

  lines.push('@theme inline {');
  for (const name of Object.keys(themes.light)) {
    lines.push(`  --color-${kebab(name)}: var(--sc-${kebab(name)});`);
  }
  lines.push('}', '');

  lines.push(...themeBlock(':root', themes.light, 'light'));
  lines.push(...themeBlock("[data-theme='night']", themes.night, 'dark'));
  return lines.join('\n');
}

function themeBlock(selector: string, theme: ThemeColors, scheme: 'light' | 'dark'): string[] {
  return [
    `${selector} {`,
    `  color-scheme: ${scheme};`,
    ...Object.entries(theme).map(([name, hex]) => `  --sc-${kebab(name)}: ${hex};`),
    '}',
    '',
  ];
}

function kebab(s: string): string {
  return s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`).replace(/([a-z])(\d)/g, '$1-$2');
}
