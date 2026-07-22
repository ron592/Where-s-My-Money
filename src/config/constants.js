/** Provenance tags — the seven data types the whole product distinguishes. */
export const PROVENANCE = {
  ENTERED: 'entered', // 🔵 מוזן — user entered & confirmed
  ESTIMATED: 'estimated', // 🟡 מוערך — future / planned
  CALCULATED: 'calculated', // 🟢 מחושב — engine output
  OFFICIAL: 'official', // 🟣 רשמי — a dated rule
  ASSUMPTION: 'assumption', // ⚪ הנחה — engine had to assume
  WARNING: 'warning', // 🟠 אזהרה
  RECOMMENDATION: 'recommendation', // 🔷 המלצה
};

export const PROVENANCE_META = {
  entered: { color: '#4b7bd6', label: 'מוזן' },
  estimated: { color: '#dca92b', label: 'מוערך' },
  calculated: { color: '#3f9d6d', label: 'מחושב' },
  official: { color: '#9179c9', label: 'רשמי' },
  assumption: { color: '#9aa0a6', label: 'הנחה' },
  warning: { color: '#e08a3c', label: 'אזהרה' },
  recommendation: { color: '#4b7bd6', label: 'המלצה' },
};

export const STATUS = {
  GREEN: 'green',
  AMBER: 'amber',
  RED: 'red',
  GREY: 'grey',
};

export const STATUS_META = {
  green: { color: 'oklch(0.62 0.09 150)', label: 'ירוק', text: 'הכל מכוסה' },
  amber: { color: 'oklch(0.72 0.13 75)', label: 'כתום', text: 'פער בינוני צפוי' },
  red: { color: 'oklch(0.58 0.15 25)', label: 'אדום', text: 'פער גדול צפוי' },
  grey: { color: '#9aa0a6', label: 'אפור', text: 'חסרים נתונים' },
};

export const SCENARIOS = {
  conservative: { key: 'conservative', label: 'שמרני', factor: 0.85 },
  expected: { key: 'expected', label: 'צפוי', factor: 1.0 },
  optimistic: { key: 'optimistic', label: 'אופטימי', factor: 1.15 },
};

export const BUSINESS_TYPES = {
  patur: 'עוסק פטור',
  murshe: 'עוסק מורשה',
};

export const MONTHS_HE = [
  'ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני',
  'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר',
];

export const MONTHS_HE_SHORT = [
  'ינו׳', 'פבר׳', 'מרץ', 'אפר׳', 'מאי', 'יוני',
  'יולי', 'אוג׳', 'ספט׳', 'אוק׳', 'נוב׳', 'דצמ׳',
];
