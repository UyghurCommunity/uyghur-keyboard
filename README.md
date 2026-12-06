# ئۇيغۇرچە كۇنۇپكا تاختىسى · Uyghur Keyboard

A dependency-free virtual keyboard and Web Component for Uyghur Arabic, Latin and Cyrillic text entry. This project runs locally in the browser and sends no text to a server.

[Browser demo](https://uyghurcommunity.github.io/uyghur-keyboard/) · [UyghurCommunity](https://github.com/UyghurCommunity)

## ئۇيغۇرچە

ھەر قانداق تېكىست كىرگۈزۈش رامكىسى ياكى كۆپ قۇرلۇق يېزىش مەيدانىغا ئۇيغۇرچە كۇنۇپكا تاختىسى قوشۇڭ. كورسىر ۋە تاللانغان تېكىست ئورنى ساقلىنىدۇ. ئۆچۈرۈش كۇنۇپكىسى بىرلەشمە ھەرپ ۋە ئېموجىنى پۈتۈن ئۆچۈرىدۇ.

- ئۇيغۇرچە ھەرپلەر ۋە ھەمزىلىك سوزۇق تاۋۇش كۇنۇپكىلىرى
- ئېكراندىكى كۇنۇپكىلار، كۇنۇپكا تاختىسى ۋە تېگىش ئارقىلىق ئىشلىتىش
- ئىختىيارىي فىزىكىلىق ھەرپ ماسلاشتۇرۇش؛ كۆڭۈلدىكى ھالەتتە تاقاق
- RTL، تاللانغان تېكىستنى ئالماشتۇرۇش، `beforeinput` ۋە `input` ھادىسىلىرى
- يەرلىك تور تەركىبى، TypeScript تىپلىرى ۋە تازا ئۆچۈرۈش API سى

## Package and source

Package name **`@uyghurcommunity/keyboard`** · Version **0.3.1**. Install it from npm:

```sh
npm install @uyghurcommunity/keyboard
```

To work on the source, run:

```sh
npm test
npm run check
npm pack
```

The browser bundle is included in the repository and package. To run the demo locally, start `python3 -m http.server 4173` from this checkout and open `http://localhost:4173/`.

## Embed with one script

Copy [`dist/uyghur-keyboard.js`](dist/uyghur-keyboard.js) into the site’s public files and serve it as `/uyghur-keyboard.js`. The module registers the Web Component when loaded. For React and Vue, put the same script tag in your app’s HTML entry point.

### Plain HTML

```html
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>textarea { font-size: 16px; }</style>
<label for="ug-writing">Uyghur text</label>
<textarea id="ug-writing"></textarea>
<uyghur-keyboard for="ug-writing" layout="uey-desktop" lang="en"
                 auto-hamza secondary-keys></uyghur-keyboard>
<script type="module" src="/uyghur-keyboard.js"></script>
```

### React

```jsx
import { useId } from 'react';

export function UyghurEditor() {
  const id = useId();
  return (
    <section>
      <label htmlFor={id}>Uyghur text</label>
      <textarea id={id} style={{ fontSize: 16 }} />
      <uyghur-keyboard for={id} layout="uly" lang="en" compact="" />
    </section>
  );
}
```

### Vue

```vue
<template>
  <section>
    <label for="uyghur-editor">Uyghur text</label>
    <textarea id="uyghur-editor" style="font-size: 16px"></textarea>
    <component :is="'uyghur-keyboard'" for="uyghur-editor"
               layout="usy" lang="en" theme="dark" />
  </section>
</template>
```

## Vanilla JavaScript

In an npm project with a module bundler:

```js
import { createKeyboard } from '@uyghurcommunity/keyboard';

const input = document.querySelector('textarea');
const keyboard = createKeyboard(input, {
  physical: false,
  layout: 'uey-desktop', // the default: the standard Uyghur computer layout
  direction: 'rtl',
  // container: document.querySelector('#keyboard'),
});

keyboard.insert('سالام');
keyboard.backspace();
keyboard.setPhysicalMapping(true);
keyboard.setLayout('phonetic');
keyboard.setTheme('dark');
keyboard.setVisible(false);
keyboard.destroy();
```

Without a bundler, import `./src/index.js` from a local HTTP server. Mount only after the input is in the document, or supply an attached `container`.

Supported targets: `textarea` and text-selection-capable inputs (`text`, `search`, `tel`, `url`, `password`). `email` and numeric/date inputs do not support the required selection API.

### Options

| Option | Default | Behavior |
| --- | --- | --- |
| `layout` | `uey-desktop` | The standard Uyghur computer layout (as on Windows, macOS and Linux). Or choose `phonetic`, `uly`, `usy`, or a supplied custom layout ID. |
| `layouts` | — | Add plain data layouts to the built-ins. |
| `physical` | `false` | Apply the active layout's physical map when it has one. |
| `autoHamza` | `false` | Insert `ئ` before a single Arabic-script vowel typed at the beginning of a word. |
| `secondaryKeys` | `false` | Show supplemental keys such as Uyghur punctuation (، ؛ ؟ « »). |
| `legends` | `true` | On the standard layout, show each key's Shift letter and Latin key cap. Pressing a real key always lights up its on-screen key. |
| `compact` | `false` | Reduce padding and gaps while keeping 44 × 44 CSS-pixel minimum touch targets. |
| `theme` | `light` | Choose `light` or `dark`. |
| `locale` | `ug` | Use Uyghur or English (`en`) names for controls. |
| `container` | After the target | Mount in the supplied element or shadow root. |
| `direction` | Active layout direction | Set `rtl`, `ltr` or `auto`, or use `preserve` to leave direction to the host. |
| `label` | Localized keyboard label | Accessible name for the keyboard group. |

Read `keyboard.layout` for the current layout and call `setLayout(id)` to change it. `setPhysicalMapping`, `setAutoHamza`, `setSecondaryKeys`, `setCompact` and `setTheme` update an existing keyboard. `insert(text)` inserts exactly the supplied text. Automatic hamza applies to individual virtual keys and physical key events outside composition.

`destroy()` removes listeners and markup. It restores the target's original direction unless the consumer has changed it while mounted. Repeated destruction is safe. `setVisible(false)` hides virtual keys; physical mapping remains independently controlled.

### Web Component

```html
<textarea id="uyghur-text"></textarea>
<uyghur-keyboard for="uyghur-text"></uyghur-keyboard>

<script type="module">
  import '@uyghurcommunity/keyboard/element';
</script>
```

The element accepts `layout`, `lang` and `theme`, plus the boolean attributes `physical`, `auto-hamza`, `secondary-keys` and `compact`. Assign to the element’s `layout` property to change the layout. Read it to get the current UI selection. The element creates its keyboard in a shadow root and cleans up on disconnect. Change `for` to rebind it to another input. For direct source use, replace the package import with `./src/element.js`. Browser import maps or a bundler are needed for bare npm imports.

Calling `defineUyghurKeyboard()` from the main module registers the component manually. Importing the main package in Node or during server rendering does not access `document` or register elements.

## Phonetic map

This optional convenience map applies to the `phonetic` layout (`layout: 'phonetic'`). The default layout, `uey-desktop`, uses the standard Uyghur computer positions instead (A ھ, S س, D د, F ا …). Virtual keys provide all Uyghur letters, and uppercase physical mappings provide common additional forms.

```text
Lowercase:
a ا  b ب  c چ  d د  e ە  f ف  g گ  h ھ  i ى  j ج
k ك  l ل  m م  n ن  o و  p پ  q ق  r ر  s س  t ت
u ۇ  v ۆ  w ۋ  x خ  y ي  z ز

Uppercase:
A ئا  E ئە  I ئى  O ئو  U ئۇ  G غ  N ڭ  S ش
V ئۆ  W ئۈ  C ج  Y ې  Z ژ
```

Ctrl, Command, Alt shortcuts, unmapped keys, and active IME composition are passed through. The map is off by default. Native undo grouping for programmatic insertions depends on the host browser; the library does not implement its own undo stack.

## Layouts, navigation and themes

See [layout details, sources, and custom layout format](docs/layouts.md). Use Tab to enter the keys, arrows to move, Home or End to jump to the ends of a row, and Space or Enter to activate a key.

The `light` and `dark` themes use CSS custom properties. Set `--ug-bg`, `--ug-key`, `--ug-ink`, `--ug-line`, `--ug-hover` and `--ug-focus` on a parent element or the Web Component to customize the colors.

## Events

Each edit first emits cancellable `beforeinput` on the target, then applies the edit and emits `input`. A cancelled `beforeinput` leaves the value unchanged. Framework-controlled inputs should update their model from the `input` event.

The keyboard also emits a bubbling, composed `uyghur-input` event:

```js
keyboard.element.addEventListener('uyghur-input', ({ detail }) => {
  console.log(detail.value, detail.inputType, detail.text);
});
```

Disabled, read-only, and actively composing targets reject virtual changes. Virtual buttons are native buttons with accessible labels; using the physical map is optional.

## Pure selection helpers

```js
import { replaceSelection, deleteSelectionBackward } from '@uyghurcommunity/keyboard';

replaceSelection('ab', 1, 1, 'ئ');
// { value: 'aئb', start: 2, end: 2 }

deleteSelectionBackward('A👩‍💻ب', 6, 6);
// { value: 'Aب', start: 1, end: 1 }
```

Offsets are UTF-16 offsets, matching `selectionStart`/`selectionEnd`. Grapheme-aware deletion uses `Intl.Segmenter`; environments without it fall back to whole Unicode code points.

## Contributing

Bug reports with browser details, accessibility fixes, reviewed layout improvements, and integration examples are welcome. Run `npm test` and `npm run check` before submitting a pull request. Run `npm run build` after editing the source to refresh the browser module. The new layout inventories, Uyghur labels, typing behavior and fixtures need native-speaker review.

## License

[MIT](LICENSE), © 2026 UyghurCommunity. Uyghur typography uses externally linked ALKATIP Basma with system Tahoma/Arial fallbacks. The font is not bundled or covered by this code license. No external dataset is bundled.

## Typography

The demo and keyboard keys use **ALKATIP Basma**, requested from OnlineWebFonts using WOFF2 with WOFF/TTF fallbacks and `font-display: swap`. Font binaries are not included in the package. The font host receives the browser's normal font request; typed text is never included in that request. If loading is blocked, the interface falls back to system fonts.

Standalone keyboard instances register one shared `@font-face` stylesheet in their owner document. This allows the same face to render keys inside Web Component shadow roots. The registration is reference-counted and removed when the last keyboard that owns it is destroyed. A document stylesheet with the ID `uyghur-keyboard-alkatip-font` can supply the face instead; consumer-owned stylesheets are preserved on cleanup.

The `.alkatip-basma` helper sets the font, `direction: rtl`, `unicode-bidi: embed`, and `line-height: 2.2`. Apply it to Uyghur containers; keep explicit LTR code blocks and identifiers in their own direction context. The library styles keyboard keys without changing the consumer's input font or overriding its configured input direction.

## Demonstration motion

The website includes an original five-keycap sculpture that assembles the Uyghur greeting «سالام». Typing in either demo field lights the artwork without copying, editing, or animating the actual input text. Its visible motion button pauses/resumes the decoration and entrance effects. Reduced-motion preferences are respected from first paint, and continuous CSS animations pause when the card is offscreen or the document is hidden. All content remains visible without the motion script. This artwork is website-only; the npm keyboard behavior is unchanged.
