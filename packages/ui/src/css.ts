import { colors, fontSizes, radii, semantic, shadows } from './tokens.ts';

/** Renders the Tailwind v4 `@theme` block consumed by the web app. */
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
  for (const [name, value] of Object.entries(semantic)) {
    lines.push(`  --color-${kebab(name)}: ${value};`);
  }
  lines.push('  --font-sans: var(--font-be-vietnam-pro), "Be Vietnam Pro", system-ui, sans-serif;');
  lines.push('  --font-display: var(--font-baloo-2), "Baloo 2", var(--font-sans);');
  for (const [name, px] of Object.entries(radii)) {
    lines.push(`  --radius-${name}: ${px}px;`);
  }
  lines.push(`  --text-pickup: ${fontSizes.pickup / 16}rem;`);
  lines.push(`  --shadow-card: ${shadows.card};`);
  lines.push(`  --shadow-lantern: ${shadows.lantern};`);
  lines.push('}', '');
  return lines.join('\n');
}

function kebab(s: string): string {
  return s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
}
