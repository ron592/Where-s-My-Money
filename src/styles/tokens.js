/**
 * Design tokens — the single source of the approved visual language.
 * Ported verbatim from the approved concept so the production build matches
 * pixel-for-pixel. Imported by components that use inline styles.
 */
export const tokens = {
  color: {
    appBg: '#eceae4',
    screenBg: '#f4f2ee',
    card: '#ffffff',
    ink: '#1b1d1c',
    inkMuted: '#545854',
    muted: '#8a8e8b',
    faint: '#a4a8a5',
    hairline: 'rgba(0,0,0,.05)',
    hairlineStrong: 'rgba(0,0,0,.08)',
    brand: '#14312a', // deep teal-green
    brandSoft: '#9fc3b4',
    brandTintText: '#c8dbd2',
    accent: 'oklch(0.6 0.08 165)', // muted green accent
    accentDeep: 'oklch(0.5 0.09 165)',
    trackBg: '#ece9e3',
    barProjected: '#d8cfc0',
    // status
    statusGreen: 'oklch(0.62 0.09 150)',
    statusAmber: 'oklch(0.72 0.13 75)',
    statusAmberText: 'oklch(0.5 0.11 60)',
    statusAmberBright: 'oklch(0.82 0.12 80)',
    statusRed: 'oklch(0.58 0.15 25)',
    statusGrey: '#9aa0a6',
    // provenance dots
    provEntered: '#4b7bd6',
    provEstimated: '#dca92b',
    provCalculated: '#3f9d6d',
    provOfficial: '#9179c9',
    provAssumption: '#9aa0a6',
    provWarning: '#e08a3c',
  },
  radius: { sm: 10, md: 14, lg: 16, xl: 20, phone: 44 },
  font: {
    family: "'Assistant', system-ui, -apple-system, sans-serif",
  },
  shadow: {
    card: '0 1px 2px rgba(0,0,0,.05)',
    phone: '0 30px 60px -20px rgba(0,0,0,.45), 0 0 0 1px rgba(0,0,0,.2)',
    plus: '0 8px 18px -4px rgba(20,49,42,.5)',
  },
};

export default tokens;
