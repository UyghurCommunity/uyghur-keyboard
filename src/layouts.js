/** The complete 32-letter alphabet is represented across these virtual rows. */
export const KEY_LAYOUT = Object.freeze([
  Object.freeze(['چ', 'ۋ', 'ې', 'ر', 'ت', 'ي', 'ۇ', 'ڭ', 'و', 'پ']),
  Object.freeze(['ھ', 'س', 'د', 'ا', 'ە', 'ى', 'ق', 'ك', 'ل', 'ژ']),
  Object.freeze(['ز', 'ش', 'غ', 'ۈ', 'ب', 'ن', 'م', 'ۆ', 'گ', 'خ', 'ف', 'ج']),
  Object.freeze(['ئ', 'ئا', 'ئە', 'ئې', 'ئى', 'ئو', 'ئۇ', 'ئۆ', 'ئۈ']),
]);

/** An explicit, optional phonetic map. This is not an operating-system layout. */
export const PHONETIC_MAP = Object.freeze({
  a: 'ا', b: 'ب', c: 'چ', d: 'د', e: 'ە', f: 'ف', g: 'گ', h: 'ھ', i: 'ى', j: 'ج',
  k: 'ك', l: 'ل', m: 'م', n: 'ن', o: 'و', p: 'پ', q: 'ق', r: 'ر', s: 'س', t: 'ت',
  u: 'ۇ', v: 'ۆ', w: 'ۋ', x: 'خ', y: 'ي', z: 'ز',
  Z: 'ژ', A: 'ئا', E: 'ئە', I: 'ئى', O: 'ئو', U: 'ئۇ', G: 'غ', N: 'ڭ', S: 'ش', V: 'ئۆ', W: 'ئۈ', C: 'ج', Y: 'ې',
});

const arabicExtras = ['ژ', 'ف', 'گ', 'خ', 'ج', 'ۆ', '،', '؛', '؟', '«', '»'];

// Functional key positions verified against Microsoft Learn's Uyghur layout
// (KLID 00010480) and cross-checked against XKB cn(ug). The web keyboard
// displays key positions from left to right and edits text right to left.
// The Uyghur character inventory and behavior still need native-speaker review.
const desktopRows = [
  ['`', ...'1234567890', '-', '='],
  [...'چۋېرتيۇڭوپ', ']', '[', '\\'],
  [...'ھسداەىقكل', '؛', "'"],
  [...'زشغۈبنم', '،', '.', 'ئ'],
];
const desktopShiftedRows = [
  ['~', ...'!@#$%^&*)(', '_', '+'],
  [...'چۋېرتيۇڭوپ', '»', '«', '|'],
  ['ھ', 'س', 'ژ', 'ف', 'گ', 'خ', 'ج', 'ۆ', 'لا', ':', '"'],
  [...'زشغۈبنم', '>', '<', '؟'],
];
const desktopKeys = [..."`1234567890-=qwertyuiop[]\\asdfghjkl;'zxcvbnm,./"];
const desktopShiftKeys = [...'~!@#$%^&*()_+QWERTYUIOP{}|ASDFGHJKL:"ZXCVBNM<>?'];
// Physical key positions, row by row, as KeyboardEvent.code values, so a real key
// press can light up the matching virtual key whatever the operating-system layout.
const desktopCodes = [
  ['Backquote', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0', 'Minus', 'Equal'],
  [...'QWERTYUIOP'].map((k) => 'Key' + k).concat(['BracketLeft', 'BracketRight', 'Backslash']),
  [...'ASDFGHJKL'].map((k) => 'Key' + k).concat(['Semicolon', 'Quote']),
  [...'ZXCVBNM'].map((k) => 'Key' + k).concat(['Comma', 'Period', 'Slash']),
];
// The Latin key cap printed on each key, as on a Uyghur keyboard sticker.
const desktopCaps = desktopCodes.map((row) => row.map((code) => (code.startsWith('Key') ? code.slice(3) : '')));
const desktopMap = {};
for (const [keys, values] of [[desktopKeys, desktopRows.flat()], [desktopShiftKeys, desktopShiftedRows.flat()]]) {
  keys.forEach((key, index) => { desktopMap[key] = values[index]; });
}

const latinRows = [
  [...'qwertyuiop'],
  [...'asdfghjkl'],
  [...'zxcvbnm', 'ë', 'ö', 'ü', "'"],
];
const cyrillicRows = [
  [...'йцукенгшщзхъ'],
  [...'фывапролджэ'],
  [...'ячсмитьбюё'],
  [...'әғҗқңөүһ'],
];

function shiftRows(rows) {
  return rows.map((row) => row.map((key) => key.toUpperCase()));
}

function freezeLayout(layout) {
  for (const rows of [layout.rows, layout.shiftedRows, layout.keyCodes, layout.keyCaps]) {
    if (!rows) continue;
    rows.forEach(Object.freeze);
    Object.freeze(rows);
  }
  Object.freeze(layout.labels);
  Object.freeze(layout.physicalMap);
  Object.freeze(layout.secondary);
  return Object.freeze(layout);
}

/**
 * The standard Uyghur computer layout is the default: the one built into Windows
 * (KLID 00010480), Linux (XKB cn(ug)) and macOS, and taught by typing trainers
 * such as Konupka. Its letters are checked key by key in the tests.
 */
export const DEFAULT_LAYOUT = 'uey-desktop';

export const KEYBOARD_LAYOUTS = Object.freeze({
  'uey-desktop': freezeLayout({
    id: 'uey-desktop', labels: { en: 'Standard Uyghur (UEY)', ug: 'ئۆلچەملىك ئۇيغۇرچە (UEY)' }, lang: 'ug-Arab',
    direction: 'rtl', keyDirection: 'ltr', rows: desktopRows, shiftedRows: desktopShiftedRows,
    physicalMap: desktopMap, secondary: arabicExtras, reviewStatus: 'draft',
    keyCodes: desktopCodes, keyCaps: desktopCaps,
  }),
  phonetic: freezeLayout({
    id: 'phonetic', labels: { en: 'Phonetic', ug: 'تاۋۇش بويىچە' }, lang: 'ug-Arab',
    direction: 'rtl', rows: KEY_LAYOUT, physicalMap: PHONETIC_MAP, secondary: arabicExtras,
  }),
  uly: freezeLayout({
    id: 'uly', labels: { en: 'Latin (ULY)', ug: 'لاتىن يېزىقى (ULY)' }, lang: 'ug-Latn',
    direction: 'ltr', rows: latinRows, shiftedRows: shiftRows(latinRows),
    secondary: ['ch', 'gh', 'ng', 'sh', 'zh', '،', '؛', '؟', '«', '»'], reviewStatus: 'draft',
  }),
  usy: freezeLayout({
    id: 'usy', labels: { en: 'Cyrillic (USY)', ug: 'كىرىل يېزىقى (USY)' }, lang: 'ug-Cyrl',
    direction: 'ltr', rows: cyrillicRows, shiftedRows: shiftRows(cyrillicRows),
    secondary: ['،', '؛', '؟', '«', '»'], reviewStatus: 'draft',
  }),
});

// New Uyghur translations and control labels need native-speaker review.
export const keyboardLabels = {
  en: {
    keyboard: 'Uyghur keyboard', layout: 'Keyboard layout', space: 'Space', backspace: 'Backspace', shift: 'Shift',
    punctuation: { '،': 'Comma', '؛': 'Semicolon', '؟': 'Question mark', '«': 'Left guillemet', '»': 'Right guillemet' },
  },
  ug: {
    keyboard: 'ئۇيغۇرچە كۇنۇپكا تاختىسى', layout: 'كۇنۇپكا تاختىسىنىڭ ئورۇنلاشتۇرۇلۇشى',
    space: 'بوشلۇق', backspace: 'ئالدىنقى ھەرپنى ئۆچۈرۈش', shift: 'Shift كۇنۇپكىسى',
    punctuation: { '،': 'پەش', '؛': 'چېكىتلىك پەش', '؟': 'سوئال بەلگىسى', '«': 'سول قوش تىرناق', '»': 'ئوڭ قوش تىرناق' },
  },
};
