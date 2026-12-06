# Changelog

## 0.3.1

- Uyghur wording corrections from editorial review:
  - The phonetic layout is now labelled تاۋۇش بويىچە.
  - Screen readers hear Shift كۇنۇپكىسى for the Shift key, and سول قوش تىرناق / ئوڭ قوش تىرناق for « and ».
- Demo page: clearer intro, key-legend guide and review note. Options renamed to كۇنۇپكا بەلگىلىرى and كۆرۈنۈش.

## 0.3.0

- **The standard Uyghur computer layout (`uey-desktop`) is now the default**, for `createKeyboard()` and `<uyghur-keyboard>`. It is the layout built into Windows, macOS and Linux and taught by typing trainers, so the on-screen keys match a real Uyghur keyboard. It is listed first and labelled "Standard Uyghur (UEY)".
- To keep the previous behaviour, pass `layout: 'phonetic'` (or `layout="phonetic"` on the element).
- Export `DEFAULT_LAYOUT`. A new test pins every letter of the standard layout, base and Shift, to its key.
- **Key legends:** on the standard layout, each key shows its Shift letter (D: د and ژ) and its Latin key cap, like a printed Uyghur keyboard. Turn them off with `legends: false` or `setLegends(false)`.
- **Pressed keys light up:** pressing a key on a real keyboard highlights the matching on-screen key, by key position (`KeyboardEvent.code`) whatever layout the operating system uses, so the keyboard doubles as a layout guide.
- Shift and Delete show Uyghur UI icons instead of the ⇧ and ⌫ characters.
- Demo page: options and notes in Uyghur, a layout guide, an install command with a copy button, and Uyghur UI icons instead of arrow characters.

## 0.2.0

- Add data-driven layouts with a layout selector and a controller API. Keep the original phonetic layout and exported mappings as the default. Add Arabic desktop (UEY), Latin (ULY) and Cyrillic (USY) layouts.
- Add independent options for automatic initial hamza, secondary keys, compact mode and light or dark themes.
- Keep virtual keys at least 44 by 44 CSS pixels and add arrow navigation, visible focus, and English and Uyghur accessible labels.
- Add a single-file browser module and plain HTML, React and Vue embedding examples.
- Mark new Uyghur labels, keyboard inventories and typing examples for native-speaker review.
