/** Theme shared by server (layout) and client (ThemeToggle). */
export type ThemeMode = 'light' | 'night';
export const THEME_COOKIE = 'theme';

/**
 * Runs before paint: applies the saved theme, or the system preference when
 * nothing is saved, so Night Chill never flashes light.
 */
export const themeInitScript = `(function(){try{var m=document.cookie.match(/(?:^|; )${THEME_COOKIE}=(light|night)/);var t=m?m[1]:(window.matchMedia('(prefers-color-scheme: dark)').matches?'night':'light');document.documentElement.dataset.theme=t;}catch(e){}})();`;
