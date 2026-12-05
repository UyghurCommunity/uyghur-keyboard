# Keyboard layouts

| ID | Virtual keyboard | Optional physical mapping |
| --- | --- | --- |
| `uey-desktop` (default) | **The standard Uyghur computer layout**, in ANSI desktop key order, with a Shift layer | QWERTY key values mapped to Arabic-script characters |
| `phonetic` | The original Arabic-script rows and explicit hamza-vowel keys; not an operating-system layout | The original `PHONETIC_MAP` |
| `uly` | Latin letters, including `ë`, `ö`, and `ü`, and an apostrophe | The browser or operating system provides the physical input |
| `usy` | Cyrillic letters, including the Uyghur-specific keys, with space for letters used in loanwords | The browser or operating system provides the physical input |

The `uey-desktop` implementation uses the base and Shift positions of the printable ANSI rows, including the number and punctuation rows. It leaves operating-system modifiers, Caps Lock, AltGr, the numeric keypad and shortcuts to the host browser. The physical mapping reads `KeyboardEvent.key` from a US QWERTY input source. The virtual Shift button stays active until pressed again or the user switches layouts. Sources for the key positions are [Microsoft Learn's Uyghur keyboard, KLID 00010480](https://learn.microsoft.com/en-us/globalization/keyboards/kbdughr1) and [the XKB `cn(ug)` layout](https://github.com/GalliumOS/xkeyboard-config/blob/master/symbols/cn). Where the sources differ in shifted punctuation, the desktop layout follows the Microsoft reference. Its letters also match the reference sheet used by the Konupka typing trainer key for key, and a test pins every letter position. Since 0.3.0 it is the default layout, so text typed on the virtual keyboard uses the same key positions as a Uyghur keyboard on a computer.

The Latin and Cyrillic layouts are original virtual arrangements. Their letter inventories and key placement, the desktop character assignments, the optional secondary keys and their order, the automatic hamza behavior, the new Uyghur accessibility and layout labels, and the new test examples need native-speaker review. The three new built-in layouts carry `reviewStatus: 'draft'`.

## Adding a layout

Pass a plain data object through `layouts` and set its ID through `layout` or `keyboard.setLayout(id)`. Custom layouts appear alongside built-in layouts in the selector.

```js
const keyboard = createKeyboard(document.querySelector('textarea'), {
  locale: 'en',
  layout: 'symbols',
  layouts: [{
    id: 'symbols',
    labels: { en: 'Symbols' },
    lang: 'en',
    direction: 'ltr',
    rows: [['+', '-', '×', '÷']],
    physicalMap: { '*': '×', '/': '÷' },
  }],
});
```

- Give each layout a unique `id` and a label in English. An Uyghur label can be supplied as `labels.ug`.
- `lang` is the BCP 47 language or language-script tag for the keys. The text direction follows `direction`, unless the embedder supplies a `direction` option. `keyDirection` optionally overrides the visual key order.
- `rows` and optional `shiftedRows` contain button text. A button inserts the full string. A `shiftedRows` table adds a virtual Shift control.
- `physicalMap` maps exact key values to output strings when `physical` is enabled. The optional `secondary` row is displayed when `secondaryKeys` is enabled.
- Set `reviewStatus: 'draft'` on new Uyghur layouts that still need native-speaker review and document the source of the data.

## Keyboard and touch behavior

Tab moves to the layout selector and then the active key. The arrow keys move within and between visible rows. Home and End go to the first and last keys in the current row. Enter and Space activate a key and retain focus on it. Tab and Shift+Tab can leave the key group. Pointer activation returns focus to the editing target so typing can continue there.

Keys wrap in narrow containers and have a minimum width and height of 44 CSS pixels in both standard and compact mode. Controls use a minimum text size of 16 CSS pixels. For iOS Safari, set your own input or textarea font size to at least 16 CSS pixels too, as in the [README examples](../README.md#embed-with-one-script). Use a normal responsive viewport and leave pinch zoom available.
