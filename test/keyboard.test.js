import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { nextKey } from '../src/navigation.js';
import { createKeyboard, defineUyghurKeyboard, DEFAULT_LAYOUT, KEY_LAYOUT, KEYBOARD_LAYOUTS, PHONETIC_MAP, replaceSelection, deleteSelectionBackward } from '../src/index.js';

class Element extends EventTarget {
  constructor(tag, doc) { super(); this.tagName = tag.toUpperCase(); this.ownerDocument = doc; this.attrs = new Map(); this.dataset = {}; this.children = []; this.className = ''; this.parentNode = null; this.value = ''; this.selectionStart = 0; this.selectionEnd = 0; this.listeners = new Map(); }
  setAttribute(key, value) { this.attrs.set(key, String(value)); }
  getAttribute(key) { return this.attrs.get(key) ?? null; }
  hasAttribute(key) { return this.attrs.has(key); }
  removeAttribute(key) { this.attrs.delete(key); }
  appendChild(child) { child.parentNode = this; this.children.push(child); return child; }
  insertBefore(child, before) { child.parentNode = this; const index = this.children.indexOf(before); if (index < 0) this.children.push(child); else this.children.splice(index, 0, child); return child; }
  replaceChildren() { this.children.forEach((child) => { child.parentNode = null; }); this.children = []; }
  remove() { if (this.parentNode) this.parentNode.children = this.parentNode.children.filter((child) => child !== this); this.parentNode = null; }
  contains(node) { return node === this || this.children.some((child) => child.contains(node)); }
  closest(selector) { return selector === 'button.ug-keyboard__key' && this.tagName === 'BUTTON' && this.className === 'ug-keyboard__key' ? this : this.parentNode?.closest(selector); }
  focus() { this.ownerDocument.activeElement = this; }
  setSelectionRange(start, end) { this.selectionStart = start; this.selectionEnd = end; }
  addEventListener(name, fn, options) { super.addEventListener(name, fn, options); if (!this.listeners.has(name)) this.listeners.set(name, new Set()); this.listeners.get(name).add(fn); }
  removeEventListener(name, fn, options) { super.removeEventListener(name, fn, options); this.listeners.get(name)?.delete(fn); }
}
function setup(value = 'سالام دۇنيا') {
  const doc = new EventTarget(); doc.defaultView = { Event, CustomEvent }; doc.readyState = 'complete'; doc.createElement = (tag) => new Element(tag, doc); doc.ids = new Map(); doc.head = doc.createElement('head');
  const findId = (node, id) => node.id === id || node.getAttribute('id') === id ? node : node.children.map((child) => findId(child, id)).find(Boolean);
  doc.getElementById = (id) => doc.ids.get(id) || findId(doc.head, id);
  const parent = doc.createElement('main'), target = doc.createElement('textarea'); target.value = value; target.setSelectionRange(value.length, value.length); parent.appendChild(target);
  return { doc, target, parent };
}
function key(target, name, modifiers = {}) { const event = new Event('keydown', { cancelable: true }); Object.assign(event, { key: name, ...modifiers }); target.dispatchEvent(event); return event; }
function buttonEvent(root, button, name = 'click', details = {}) {
  const event = new Event(name, { cancelable: true });
  Object.defineProperty(event, 'target', { value: button });
  Object.assign(event, details);
  root.dispatchEvent(event);
  return event;
}
function buttons(root) { return root.children.flatMap((child) => child.tagName === 'BUTTON' ? [child] : buttons(child)); }

test('package can be imported in Node/SSR without defining browser globals', () => { assert.equal(defineUyghurKeyboard(), null); });
test('virtual layout includes every Uyghur alphabet letter and phonetic map stays explicit', () => {
  for (const letter of [...'ئابپتجچخدرزژسشغفقكگڭلمنھەوۇۆۈۋېىي']) {
    assert(KEY_LAYOUT.flat().includes(letter), `Missing ${letter}`);
  }
  assert.equal(PHONETIC_MAP.q, 'ق'); assert.equal(PHONETIC_MAP.N, 'ڭ');
});
test('selection insertion replaces precisely the chosen middle range and updates caret', () => {
  assert.deepEqual(replaceSelection('سالام دۇنيا', 6, 11, 'ئۇيغۇر'), { value: 'سالام ئۇيغۇر', start: 12, end: 12 });
  assert.deepEqual(replaceSelection('abc', 2, 1, 'X'), { value: 'aXc', start: 2, end: 2 });
  assert.deepEqual(replaceSelection('abc', -4, 100, 'ئۈ'), { value: 'ئۈ', start: 2, end: 2 });
});
test('deletion handles selected ranges, start of text, emoji and combining characters', () => {
  assert.deepEqual(deleteSelectionBackward('سالام', 1, 4), { value: 'سم', start: 1, end: 1 });
  assert.deepEqual(deleteSelectionBackward('سالام', 0, 0), { value: 'سالام', start: 0, end: 0 });
  const text = 'A👩‍💻ب'; assert.deepEqual(deleteSelectionBackward(text, text.length - 1, text.length - 1), { value: 'Aب', start: 1, end: 1 });
  assert.deepEqual(deleteSelectionBackward('بَ', 2, 2), { value: '', start: 0, end: 0 });
  assert.throws(() => deleteSelectionBackward(null, 0, 0), TypeError);
});
test('controller inserts at selection and dispatches cancellable beforeinput then input', () => {
  const { target } = setup('سالام'); target.setSelectionRange(1, 3); const events = [];
  target.addEventListener('beforeinput', (event) => events.push([event.type, target.value, event.data, event.inputType]));
  target.addEventListener('input', (event) => events.push([event.type, target.value, event.data, event.inputType]));
  const keyboard = createKeyboard(target); assert.equal(keyboard.insert('ئۈ'), true);
  assert.equal(target.value, 'سئۈام'); assert.equal(target.selectionStart, 3); assert.equal(target.getAttribute('dir'), 'rtl');
  assert.deepEqual(events, [['beforeinput', 'سالام', 'ئۈ', 'insertText'], ['input', 'سئۈام', 'ئۈ', 'insertText']]);
});
test('cancelled beforeinput preserves value and blocks the Latin physical fallback', () => {
  const { target } = setup('abc'); const keyboard = createKeyboard(target, { physical: true }); target.addEventListener('beforeinput', (event) => event.preventDefault());
  assert.equal(keyboard.insert('ئ'), false); assert.equal(target.value, 'abc'); assert.equal(key(target, 'q').defaultPrevented, true); assert.equal(target.value, 'abc');
});
test('virtual keys preserve selection focus and emit composed public events', () => {
  const { target, doc } = setup('ab'); target.setSelectionRange(1, 1); const keyboard = createKeyboard(target); const keys = buttons(keyboard.element), q = keys.find((button) => button.dataset.text === 'ق');
  assert(buttonEvent(keyboard.element, q, 'pointerdown').defaultPrevented); let detail;
  keyboard.element.addEventListener('uyghur-input', (event) => { detail = event.detail; assert(event.composed); });
  buttonEvent(keyboard.element, q); assert.equal(target.value, 'aقb'); assert.equal(doc.activeElement, target); assert.equal(detail.value, 'aقb');
  buttonEvent(keyboard.element, keys.find((button) => button.dataset.action === 'backspace')); assert.equal(target.value, 'ab');
  buttonEvent(keyboard.element, keys.find((button) => button.dataset.action === 'space')); assert.equal(target.value, 'a b');
});
test('physical mapping is opt-in and leaves shortcuts, composition and unmapped keys alone', () => {
  const { target } = setup(''); const keyboard = createKeyboard(target, { layout: 'phonetic' }); assert.equal(key(target, 'q').defaultPrevented, false); assert.equal(target.value, '');
  keyboard.setPhysicalMapping(true); assert(key(target, 'q').defaultPrevented); assert.equal(target.value, 'ق');
  for (const options of [{ ctrlKey: true }, { metaKey: true }, { altKey: true }, { isComposing: true }]) assert.equal(key(target, 'a', options).defaultPrevented, false);
  target.dispatchEvent(new Event('compositionstart')); assert.equal(key(target, 'a').defaultPrevented, false); assert.equal(keyboard.insert('ا'), false); target.dispatchEvent(new Event('compositionend'));
  assert(key(target, 'A').defaultPrevented); assert.equal(target.value, 'قئا'); assert.equal(key(target, 'Escape').defaultPrevented, false);
  keyboard.setPhysicalMapping(false); assert.equal(key(target, 'a').defaultPrevented, false);
});
test('read-only/disabled targets reject mutation; destroy removes listeners and restores direction', () => {
  const { target, parent } = setup('abc'); target.setAttribute('dir', 'auto'); const keyboard = createKeyboard(target);
  target.readOnly = true; assert.equal(keyboard.insert('ا'), false); target.readOnly = false; target.disabled = true; assert.equal(keyboard.backspace(), false); target.disabled = false;
  keyboard.setVisible(false); assert.equal(keyboard.element.hidden, true); keyboard.setVisible(true); assert.equal(keyboard.element.hidden, false);
  keyboard.destroy(); keyboard.destroy(); assert.equal(target.getAttribute('dir'), 'auto'); assert.equal(parent.children.length, 1); assert.equal(keyboard.insert('ا'), false);
  assert([...target.listeners.values()].every((listeners) => listeners.size === 0));
});
test('consumer direction changes survive cleanup and invalid targets are rejected', () => {
  const { target } = setup(); const keyboard = createKeyboard(target); target.setAttribute('dir', 'ltr'); keyboard.destroy(); assert.equal(target.getAttribute('dir'), 'ltr');
  assert.throws(() => createKeyboard({}), TypeError); const email = setup().doc.createElement('input'); email.type = 'email'; assert.throws(() => createKeyboard(email), TypeError);
});
test('standalone keyboards share one document font registration and clean up the last owned reference', () => {
  const { target, doc } = setup();
  const first = createKeyboard(target), second = createKeyboard(target);
  assert.equal(doc.head.children.length, 1);
  const font = doc.head.children[0];
  assert.equal(font.id, 'uyghur-keyboard-alkatip-font');
  assert.match(font.textContent, /font-family: "ALKATIP Basma"/);
  assert.match(font.textContent, /3c16518f40da2fc2901f37666c0556a7\.woff2/);
  assert.match(font.textContent, /font-display: swap/);
  first.destroy(); assert.equal(doc.head.children.length, 1);
  second.destroy(); assert.equal(doc.head.children.length, 0);
  second.destroy(); assert.equal(doc.head.children.length, 0);
});
test('consumer-provided document font styles are reused and preserved on cleanup', () => {
  const { target, doc } = setup();
  const existing = doc.createElement('link'); existing.id = 'uyghur-keyboard-alkatip-font'; doc.head.appendChild(existing);
  const keyboard = createKeyboard(target);
  assert.equal(doc.head.children.length, 1);
  keyboard.destroy(); assert.equal(doc.head.children[0], existing);
});
test('web component registers idempotently, mounts, updates physical mapping and cleans up', () => {
  const { doc, target } = setup(''); doc.ids.set('target', target); const oldElement = globalThis.HTMLElement, oldRegistry = globalThis.customElements;
  const classes = new Map(); globalThis.HTMLElement = class extends Element { constructor() { super('uyghur-keyboard', doc); this.isConnected = false; } attachShadow() { this.shadowRoot = new Element('shadow-root', doc); return this.shadowRoot; } };
  globalThis.customElements = { get: (name) => classes.get(name), define: (name, value) => classes.set(name, value) };
  try {
    const Component = defineUyghurKeyboard(); assert.equal(defineUyghurKeyboard(), Component); const element = new Component(); element.setAttribute('for', 'target'); element.setAttribute('layout', 'phonetic'); element.isConnected = true; element.connectedCallback();
    assert.equal(doc.head.children.length, 1);
    assert.match(element.controller.element.children[0].textContent, /"ALKATIP Basma"/);
    assert.doesNotMatch(element.controller.element.children[0].textContent, /@font-face/);
    assert.equal(element.insert('ئ'), true); assert.equal(target.value, 'ئ');
    element.setAttribute('physical', ''); element.attributeChangedCallback('physical'); key(target, 'q'); assert.equal(target.value, 'ئق');
    element.setAttribute('layout', 'usy'); element.attributeChangedCallback('layout');
    assert.equal(element.layout, 'usy'); assert.equal(target.getAttribute('dir'), 'ltr');
    element.setAttribute('theme', 'dark'); element.attributeChangedCallback('theme');
    element.setAttribute('compact', ''); element.attributeChangedCallback('compact');
    assert.equal(element.controller.element.dataset.theme, 'dark'); assert.equal(element.controller.element.dataset.compact, 'true');
    element.disconnectedCallback(); assert.equal(element.insert('ا'), false); assert.equal(doc.head.children.length, 0); assert([...target.listeners.values()].every((listeners) => listeners.size === 0));
  } finally { if (oldElement === undefined) delete globalThis.HTMLElement; else globalThis.HTMLElement = oldElement; if (oldRegistry === undefined) delete globalThis.customElements; else globalThis.customElements = oldRegistry; }
});

// New Uyghur layout data, example strings and accessibility labels in these tests need native-speaker review.
test('built-in layouts switch by API and through the native layout selector', () => {
  const { target } = setup('');
  const { element, setLayout, destroy } = createKeyboard(target, { physical: true });
  const selector = element.children.find((child) => child.tagName === 'SELECT');
  assert.deepEqual(selector.children.map((item) => item.value), ['uey-desktop', 'phonetic', 'uly', 'usy']);
  assert.equal(selector.value, 'uey-desktop', 'the standard layout is the default');
  setLayout('phonetic');
  setLayout('uey-desktop');
  assert.equal(selector.value, 'uey-desktop');
  assert.equal(key(target, 'q').defaultPrevented, true);
  assert.equal(key(target, 'D').defaultPrevented, true);
  assert.equal(key(target, '?').defaultPrevented, true);
  assert.equal(target.value, 'چژ؟');
  selector.value = 'uly';
  selector.dispatchEvent(new Event('change'));
  assert.equal(target.getAttribute('dir'), 'ltr');
  assert.equal(key(target, 'q').defaultPrevented, false);
  const shift = buttons(element).find((button) => button.dataset.action === 'shift');
  assert.equal(shift.getAttribute('aria-pressed'), 'false');
  buttonEvent(element, shift);
  assert.equal(buttons(element).find((button) => button.dataset.action === 'shift').getAttribute('aria-pressed'), 'true');
  buttonEvent(element, buttons(element).find((button) => button.dataset.text === 'Ë'));
  setLayout('usy');
  for (const letter of 'әғҗқңөүһ') assert(buttons(element).some((button) => button.dataset.text === letter));
  buttonEvent(element, buttons(element).find((button) => button.dataset.text === 'ә'));
  assert.equal(target.value, 'چژ؟Ëә');
  assert.throws(() => setLayout('unknown'), TypeError);
  assert.equal(target.getAttribute('dir'), 'ltr');
  destroy();
  assert.equal(target.getAttribute('dir'), null);
  for (const id of ['uey-desktop', 'uly', 'usy']) assert.equal(KEYBOARD_LAYOUTS[id].reviewStatus, 'draft');
});

test('custom data layouts provide virtual keys and an optional physical map', () => {
  const { target } = setup('');
  const layout = {
    id: 'custom', labels: { en: 'Custom' }, lang: 'en', direction: 'ltr',
    rows: [['x']], physicalMap: { a: 'x' },
  };
  const keyboard = createKeyboard(target, { layout: 'custom', layouts: [layout], locale: 'en', physical: true, direction: 'preserve' });
  assert.equal(keyboard.layout, 'custom');
  buttonEvent(keyboard.element, buttons(keyboard.element)[0]);
  assert(key(target, 'a').defaultPrevented);
  assert.equal(target.value, 'xx');
  assert.equal(target.getAttribute('dir'), null);
});

test('automatic hamza is independent, opt-in and uses the word boundary before the selection', () => {
  const { target } = setup('');
  const keyboard = createKeyboard(target, { physical: true, layout: 'phonetic' });
  const vowel = () => buttonEvent(keyboard.element, buttons(keyboard.element).find((button) => button.dataset.text === 'ا'));
  vowel();
  assert.equal(target.value, 'ا');
  keyboard.setAutoHamza(true);
  vowel();
  assert.equal(target.value, 'اا');
  keyboard.insert('، ');
  vowel();
  assert.equal(target.value, 'اا، ئا');
  target.setSelectionRange(0, 2);
  key(target, 'a');
  assert.equal(target.value, 'ئا، ئا');
  keyboard.setPhysicalMapping(false);
  target.setSelectionRange(target.value.length, target.value.length);
  keyboard.insert(' ');
  assert(key(target, 'ۈ').defaultPrevented);
  assert.equal(target.value, 'ئا، ئا ئۈ');
  keyboard.insert(' ');
  assert.equal(key(target, 'ۈ', { isComposing: true }).defaultPrevented, false);
  keyboard.insert('ۈ');
  assert.equal(target.value, 'ئا، ئا ئۈ ۈ');
  keyboard.setLayout('uly');
  assert.equal(key(target, 'ا').defaultPrevented, false);
});

test('optional secondary keys, themes and compact mode can be toggled independently', () => {
  const { target } = setup('');
  const keyboard = createKeyboard(target, { layout: 'uly' });
  const find = (text) => buttons(keyboard.element).find((button) => button.dataset.text === text);
  const extras = ['ch', 'gh', 'ng', 'sh', 'zh', '،', '؛', '؟', '«', '»'];
  for (const text of extras) assert.equal(find(text), undefined);
  keyboard.setSecondaryKeys(true);
  for (const text of extras) buttonEvent(keyboard.element, find(text));
  assert.equal(target.value, extras.join(''));
  keyboard.setTheme('dark');
  keyboard.setCompact(true);
  keyboard.setSecondaryKeys(false);
  assert.equal(find('؟'), undefined);
  assert.equal(keyboard.element.dataset.theme, 'dark');
  assert.equal(keyboard.element.dataset.compact, 'true');
  assert.throws(() => keyboard.setTheme('unknown'), TypeError);
  keyboard.setTheme('light');
  keyboard.setCompact(false);
  assert.equal(keyboard.element.dataset.theme, 'light');
  assert.equal(keyboard.element.dataset.compact, 'false');
});

test('English and Uyghur expose native roles, localized names and script-aware key languages', () => {
  for (const [locale, group, layout, space, backspace, question] of [
    ['en', 'Uyghur keyboard', 'Keyboard layout', 'Space', 'Backspace', 'Question mark'],
    ['ug', 'ئۇيغۇرچە كۇنۇپكا تاختىسى', 'كۇنۇپكا تاختىسىنىڭ ئورۇنلاشتۇرۇلۇشى', 'بوشلۇق', 'ئالدىنقى ھەرپنى ئۆچۈرۈش', 'سوئال بەلگىسى'],
  ]) {
    const { target } = setup('');
    const { element } = createKeyboard(target, { locale, layout: 'usy', secondaryKeys: true });
    const keys = buttons(element);
    assert.equal(element.lang, locale);
    assert.equal(element.getAttribute('role'), 'group');
    assert.equal(element.getAttribute('aria-label'), group);
    assert.equal(element.children.find((item) => item.tagName === 'SELECT').getAttribute('aria-label'), layout);
    assert.equal(keys.find((item) => item.dataset.action === 'space').getAttribute('aria-label'), space);
    assert.equal(keys.find((item) => item.dataset.action === 'backspace').getAttribute('aria-label'), backspace);
    assert.equal(keys.find((item) => item.dataset.text === '؟').getAttribute('aria-label'), question);
    assert.equal(keys.find((item) => item.dataset.text === 'й').lang, 'ug-Cyrl');
  }
});

test('roving tab stop supports arrows, Home and End while activation keeps focus on the virtual key', () => {
  const { doc, target } = setup('xy');
  target.setSelectionRange(1, 1);
  const { element } = createKeyboard(target, { layout: 'phonetic' });
  const keys = element.children.find((item) => item.className === 'ug-keyboard__keys');
  const [first, second] = buttons(keys);
  assert.deepEqual(buttons(keys).filter((button) => button.tabIndex === 0), [first]);
  first.focus();
  assert(buttonEvent(keys, first, 'keydown', { key: 'ArrowLeft' }).defaultPrevented);
  assert.equal(doc.activeElement, second);
  buttonEvent(element, second, 'click', { detail: 0 });
  assert.equal(target.value, 'xۋy');
  assert.equal(doc.activeElement, second);
  assert.deepEqual(buttons(keys).filter((button) => button.tabIndex === 0), [second]);
  assert(buttonEvent(keys, second, 'keydown', { key: 'End' }).defaultPrevented);
  assert.equal(doc.activeElement.dataset.text, 'پ');
  assert(buttonEvent(keys, doc.activeElement, 'keydown', { key: 'ArrowDown' }).defaultPrevented);
  assert.equal(doc.activeElement.dataset.text, 'ژ');
  assert(buttonEvent(keys, doc.activeElement, 'keydown', { key: 'Home' }).defaultPrevented);
  assert.equal(doc.activeElement.dataset.text, 'ھ');
  assert(buttonEvent(keys, doc.activeElement, 'keydown', { key: 'ArrowUp' }).defaultPrevented);
  assert.equal(doc.activeElement, first);
  assert(buttonEvent(keys, first, 'keydown', { key: 'ArrowRight' }).defaultPrevented);
  assert.equal(doc.activeElement, first);
  assert.equal(buttonEvent(keys, first, 'keydown', { key: 'Tab' }).defaultPrevented, false);
});

test('virtual navigation follows wrapped rows regardless of source-row boundaries', () => {
  const buttonAt = (left, top) => ({ getBoundingClientRect: () => ({ left, top, width: 44 }) });
  const first = buttonAt(0, 0), second = buttonAt(48, 0), wrapped = buttonAt(0, 48), next = buttonAt(0, 96);
  const logicalRows = [[first, second, wrapped], [next]];
  assert.equal(nextKey(logicalRows, second, 'ArrowDown', false), wrapped);
  assert.equal(nextKey(logicalRows, wrapped, 'ArrowDown', false), next);
  assert.equal(nextKey(logicalRows, wrapped, 'ArrowUp', false), first);
});

test('mobile and compact CSS maintain 44px touch targets, 16px control text and visible focus', () => {
  const style = createKeyboard(setup().target, { compact: true, theme: 'dark' }).element.children[0].textContent;
  assert.match(style, /min-width:44px;\s*min-height:44px/);
  assert.match(style, /flex-wrap:wrap/);
  assert.match(style, /font:16px\/1\.5/);
  assert.match(style, /\.ug-keyboard__key:focus-visible, \.ug-keyboard__layout:focus-visible\s*\{\s*outline:2px/);
  assert.match(style, /\.ug-keyboard\[data-compact="true"\] \.ug-keyboard__key \{ padding:2px; font-size:18px; \}/);
});

test('single-file browser bundle resolves no imports and exposes the same public exports', async () => {
  const source = await import('../src/index.js');
  const bundle = await import('../dist/uyghur-keyboard.js');
  const bundleText = await readFile(new URL('../dist/uyghur-keyboard.js', import.meta.url), 'utf8');
  assert.doesNotMatch(bundleText, /^(?:import |export .+ from )/m);
  assert.deepEqual(Object.keys(bundle), Object.keys(source));
  assert.deepEqual(bundle.KEYBOARD_LAYOUTS, source.KEYBOARD_LAYOUTS);
});

test('the default layout is the standard Uyghur computer layout, letter for letter', () => {
  // Same positions as Windows KLID 00010480, XKB cn(ug) and the Konupka reference sheet.
  const base = { q: 'چ', w: 'ۋ', e: 'ې', r: 'ر', t: 'ت', y: 'ي', u: 'ۇ', i: 'ڭ', o: 'و', p: 'پ',
    a: 'ھ', s: 'س', d: 'د', f: 'ا', g: 'ە', h: 'ى', j: 'ق', k: 'ك', l: 'ل',
    z: 'ز', x: 'ش', c: 'غ', v: 'ۈ', b: 'ب', n: 'ن', m: 'م', '/': 'ئ', ',': '،', ';': '؛' };
  const shifted = { D: 'ژ', F: 'ف', G: 'گ', H: 'خ', J: 'ج', K: 'ۆ', L: 'لا', '?': '؟' };
  const map = KEYBOARD_LAYOUTS[DEFAULT_LAYOUT].physicalMap;
  assert.equal(DEFAULT_LAYOUT, 'uey-desktop');
  for (const [k, letter] of Object.entries({ ...base, ...shifted })) assert.equal(map[k], letter, `key ${k}`);
  const letters = new Set(Object.values(map).join(''));
  for (const letter of 'ئابپتجچخدرزژسشغفقكگڭلمنھەوۇۆۈۋېىي') assert(letters.has(letter), `missing ${letter}`);
  const { target } = setup('');
  const keyboard = createKeyboard(target, { physical: true });
  assert.equal(keyboard.layout, 'uey-desktop');
  for (const k of 'salam') key(target, k);
  assert.equal(target.value, 'سھلھم', 'physical keys type the standard letters');
  keyboard.destroy();
});

test('standard keys show their Shift letter and Latin key cap, and legends can be turned off', () => {
  const { target } = setup('');
  const keyboard = createKeyboard(target);
  const all = buttons(keyboard.element);
  const d = all.find((button) => button.dataset.code === 'KeyD');
  assert.equal(d.dataset.text, 'د');
  const legendText = (button, cls) => button.children.find((child) => child.className === cls)?.textContent;
  assert.equal(legendText(d, 'ug-keyboard__shift-legend'), 'ژ');
  assert.equal(legendText(d, 'ug-keyboard__cap'), 'D');
  const q = all.find((button) => button.dataset.code === 'KeyQ');
  assert.equal(legendText(q, 'ug-keyboard__shift-legend'), undefined, 'no Shift legend when Shift gives the same letter');
  for (const child of d.children) assert.equal(child.getAttribute('aria-hidden'), 'true');
  keyboard.setLegends(false);
  assert.equal(buttons(keyboard.element).find((button) => button.dataset.code === 'KeyD').children.length, 0);
  keyboard.destroy();
});

test('a real key press lights up the matching virtual key, by position or by letter', () => {
  const { target } = setup('');
  const keyboard = createKeyboard(target);
  const find = (code) => buttons(keyboard.element).find((button) => button.dataset.code === code);
  // By position: works whatever layout the operating system uses.
  key(target, 'ق', { code: 'KeyJ' });
  assert.equal(find('KeyJ').dataset.pressed, 'true');
  const up = new Event('keyup'); Object.assign(up, { key: 'ق', code: 'KeyJ' }); target.dispatchEvent(up);
  assert.equal(find('KeyJ').dataset.pressed, undefined);
  // By letter, when the browser gives no code.
  key(target, 'س');
  assert.equal(find('KeyS').dataset.pressed, 'true');
  key(target, ' ');
  assert.equal(buttons(keyboard.element).find((button) => button.dataset.action === 'space').dataset.pressed, 'true');
  keyboard.destroy();
  assert.equal(find('KeyS').dataset.pressed, undefined, 'destroy clears highlights and timers');
});

test('Shift and Delete use icons, not symbol characters', () => {
  const { target } = setup('');
  const keyboard = createKeyboard(target);
  const shift = buttons(keyboard.element).find((button) => button.dataset.action === 'shift');
  const del = buttons(keyboard.element).find((button) => button.dataset.action === 'backspace');
  assert.equal(shift.children[0].className, 'ug-keyboard__icon ug-keyboard__icon--shift');
  assert.equal(del.children[0].className, 'ug-keyboard__icon ug-keyboard__icon--backspace');
  assert.doesNotMatch(shift.textContent + del.textContent, /[\u2190-\u23FF]/);
  keyboard.destroy();
});
