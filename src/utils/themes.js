/**
 * MODULE 12: THEMES. Tailwind's `brand` palette reads CSS variables
 * (see tailwind.config.js), so switching theme = swapping variables
 * on <html>. Every `bg-brand-600` in the app recolors instantly —
 * zero component changes. Values are "R G B" triplets so Tailwind
 * opacity modifiers (e.g. bg-brand-500/20) still work.
 */
export const THEMES = {
  indigo:  { label: 'Indigo',  swatch: '#4757d6', vars: { 50: '238 244 255', 100: '221 231 255', 500: '71 87 214',  600: '58 69 184',  700: '48 56 147',  900: '30 34 81' } },
  emerald: { label: 'Emerald', swatch: '#059669', vars: { 50: '236 253 245', 100: '209 250 229', 500: '16 185 129', 600: '5 150 105',  700: '4 120 87',   900: '6 78 59' } },
  rose:    { label: 'Rose',    swatch: '#e11d48', vars: { 50: '255 241 242', 100: '255 228 230', 500: '244 63 94',  600: '225 29 72',  700: '190 18 60',  900: '136 19 55' } },
  amber:   { label: 'Amber',   swatch: '#d97706', vars: { 50: '255 251 235', 100: '254 243 199', 500: '245 158 11', 600: '217 119 6',  700: '180 83 9',   900: '120 53 15' } },
};

export function applyTheme(name) {
  const theme = THEMES[name] || THEMES.indigo;
  const root = document.documentElement;
  Object.entries(theme.vars).forEach(([shade, rgb]) => {
    root.style.setProperty(`--brand-${shade}`, rgb);
  });
}
