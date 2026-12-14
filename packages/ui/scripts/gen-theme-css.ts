// Regenerates theme.css (Tailwind v4 @theme block) from the TypeScript tokens.
// Run with: pnpm --filter @sitchill/ui gen:css
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { renderThemeCss } from '../src/css.ts';

const target = fileURLToPath(new URL('../theme.css', import.meta.url));
writeFileSync(target, renderThemeCss());
console.info(`wrote ${target}`);
