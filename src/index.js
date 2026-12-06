import { alkatipFontFace, alkatipHelperStyles, keyboardStyles } from './style.js';
import { DEFAULT_LAYOUT, KEYBOARD_LAYOUTS, keyboardLabels } from './layouts.js';
import { nextKey } from './navigation.js';
export { KEY_LAYOUT, PHONETIC_MAP, KEYBOARD_LAYOUTS, DEFAULT_LAYOUT } from './layouts.js';

const fontStyleId = 'uyghur-keyboard-alkatip-font';
const fontRegistrations = new WeakMap();
function acquireFont(document) {
  let registration = fontRegistrations.get(document);
  if (!registration) {
    const parent = document.head || document.documentElement;
    if (!parent) return () => {};
    let element = document.getElementById(fontStyleId);
    const owned = !element;
    if (!element) {
      element = document.createElement('style');
      element.id = fontStyleId;
      element.textContent = alkatipFontFace + '\n' + alkatipHelperStyles;
      parent.appendChild(element);
    }
    registration = { element, owned, count: 0 };
    fontRegistrations.set(document, registration);
  }
  registration.count++;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    if (--registration.count === 0) {
      if (registration.owned) registration.element.remove();
      fontRegistrations.delete(document);
    }
  };
}

function selection(value, start, end) {
  const length = value.length;
  const first = Number.isFinite(start) ? Math.max(0, Math.min(length, Math.trunc(start))) : length;
  const last = Number.isFinite(end) ? Math.max(0, Math.min(length, Math.trunc(end))) : first;
  return [Math.min(first, last), Math.max(first, last)];
}

/** Pure UTF-16 selection replacement, using the same offsets as HTML inputs. */
export function replaceSelection(value, start, end, text) {
  if (typeof value !== 'string' || typeof text !== 'string') throw new TypeError('value and text must be strings');
  const [a, b] = selection(value, start, end);
  return { value: value.slice(0, a) + text + value.slice(b), start: a + text.length, end: a + text.length };
}

/** Remove a selected range or the preceding complete grapheme. */
export function deleteSelectionBackward(value, start, end) {
  if (typeof value !== 'string') throw new TypeError('value must be a string');
  const [a, b] = selection(value, start, end);
  if (a !== b) return replaceSelection(value, a, b, '');
  if (!a) return { value, start: 0, end: 0 };
  let previous = 0;
  if (typeof Intl.Segmenter === 'function') {
    for (const part of new Intl.Segmenter('ug', { granularity: 'grapheme' }).segment(value)) {
      if (part.index >= a) break;
      previous = part.index;
    }
  } else {
    previous = a - 1;
    const code = value.charCodeAt(previous);
    if (previous && code >= 0xdc00 && code <= 0xdfff) previous--;
  }
  return replaceSelection(value, previous, a, '');
}

function makeEvent(target, name, type, text, cancelable) {
  const view = target.ownerDocument?.defaultView || globalThis;
  if (typeof view.InputEvent === 'function') {
    return new view.InputEvent(name, { bubbles: true, composed: true, cancelable, inputType: type, data: text });
  }
  const event = new view.Event(name, { bubbles: true, composed: true, cancelable });
  Object.defineProperties(event, { inputType: { value: type }, data: { value: text } });
  return event;
}

/** Mount a virtual keyboard next to a text input/textarea, or in options.container. */
export function createKeyboard(target, options = {}) {
  if (!target || typeof target.value !== 'string' || typeof target.setSelectionRange !== 'function' || !target.ownerDocument) {
    throw new TypeError('createKeyboard needs a text input or textarea');
  }
  if (target.tagName === 'INPUT' && !['text', 'search', 'tel', 'url', 'password'].includes(target.type || 'text')) {
    throw new TypeError('The input type must support text selection');
  }
  const layouts = new Map(Object.entries(KEYBOARD_LAYOUTS));
  for (const custom of options.layouts || []) {
    if (!custom.id || layouts.has(custom.id) || !custom.rows?.some((row) => row.length) ||
        !['rtl', 'ltr'].includes(custom.direction)) {
      throw new TypeError('Custom layouts need a unique id, at least one key, and a valid direction');
    }
    layouts.set(custom.id, custom);
  }
  let layout = layouts.get(options.layout ?? DEFAULT_LAYOUT);
  if (!layout) throw new TypeError('Unknown keyboard layout: ' + options.layout);
  const direction = options.direction;
  if (direction && !['rtl', 'ltr', 'auto', 'preserve'].includes(direction)) {
    throw new TypeError('direction must be rtl, ltr, auto, or preserve');
  }
  const originalDirection = target.getAttribute('dir');
  let appliedDirection;
  const doc = target.ownerDocument;
  const locale = options.locale === 'en' ? 'en' : 'ug';
  const labels = keyboardLabels[locale];
  const root = doc.createElement('div');
  root.className = 'ug-keyboard alkatip-basma';
  root.lang = locale;
  root.dir = locale === 'ug' ? 'rtl' : 'ltr';
  root.setAttribute('role', 'group');
  root.setAttribute('aria-label', options.label || labels.keyboard);
  const style = doc.createElement('style');
  style.textContent = keyboardStyles;
  root.appendChild(style);
  let physical = options.physical === true;
  let autoHamza = options.autoHamza === true;
  let secondary = options.secondaryKeys === true;
  // Shift letters and Latin key caps on each key, where the layout has them.
  let legends = options.legends !== false;
  const pressTimers = new Map();
  let destroyed = false;
  let composing = false;
  let shifted = false;
  let buttonRows = [];
  let activeButton;

  const layoutSelect = doc.createElement('select');
  layoutSelect.className = 'ug-keyboard__layout';
  layoutSelect.setAttribute('aria-label', labels.layout);
  for (const [id, item] of layouts) {
    const option = doc.createElement('option');
    option.value = id;
    option.textContent = item.labels[locale] || item.labels.en;
    layoutSelect.appendChild(option);
  }
  layoutSelect.value = layout.id;
  root.appendChild(layoutSelect);
  const keys = doc.createElement('div');
  keys.className = 'ug-keyboard__keys';
  root.appendChild(keys);

  function setTargetDirection() {
    const nextDirection = direction || layout.direction;
    if (nextDirection === 'preserve') return;
    if (appliedDirection !== undefined && target.getAttribute('dir') !== appliedDirection) return;
    target.setAttribute('dir', nextDirection);
    appliedDirection = nextDirection;
  }

  function legend(className, text) {
    const span = doc.createElement('span');
    span.className = className;
    span.textContent = text;
    span.setAttribute('aria-hidden', 'true');
    return span;
  }

  function keyButton(text, action, { shiftText, cap, code } = {}) {
    const button = doc.createElement('button');
    button.type = 'button';
    button.className = 'ug-keyboard__key';
    button.textContent = text;
    button.tabIndex = -1;
    if (action) button.dataset.action = action;
    else button.dataset.text = text;
    if (code) button.dataset.code = code;
    if (legends && shiftText) button.appendChild(legend('ug-keyboard__shift-legend', shiftText));
    if (legends && cap) button.appendChild(legend('ug-keyboard__cap', cap));
    if (action === 'shift' || action === 'backspace') button.insertBefore(legend(`ug-keyboard__icon ug-keyboard__icon--${action}`, ''), button.firstChild ?? null);
    const localized = labels[action] || labels.punctuation[text];
    button.lang = localized ? locale : layout.lang;
    button.setAttribute('aria-label', localized || text);
    if (action === 'shift') button.setAttribute('aria-pressed', String(shifted));
    return button;
  }

  function focusedElement() {
    return root.getRootNode?.().activeElement || doc.activeElement;
  }

  function setActiveButton(button) {
    if (activeButton) activeButton.tabIndex = -1;
    activeButton = button;
    activeButton.tabIndex = 0;
  }

  function renderKeys() {
    const index = buttonRows.flat().indexOf(activeButton);
    const restoreFocus = keys.contains(focusedElement());
    keys.dir = layout.keyDirection || layout.direction;
    const current = shifted ? layout.shiftedRows : layout.rows;
    const other = shifted ? layout.rows : layout.shiftedRows;
    const rows = current.map((row, r) => row.map((text, k) => keyButton(text, undefined, {
      // Show the Shift letter only where Shift gives a different letter (D: د and ژ).
      shiftText: !shifted && other?.[r]?.[k] && other[r][k] !== text ? other[r][k] : undefined,
      cap: layout.keyCaps?.[r]?.[k],
      code: layout.keyCodes?.[r]?.[k],
    })));
    if (secondary && layout.secondary?.length) rows.push(layout.secondary.map((text) => keyButton(text)));
    const actions = [keyButton(labels.space, 'space'), keyButton(locale === 'ug' ? 'ئۆچۈرۈش' : 'Delete', 'backspace')];
    if (layout.shiftedRows) actions.unshift(keyButton('', 'shift'));
    rows.push(actions);
    buttonRows = rows;
    keys.replaceChildren();
    for (const buttons of rows) {
      const row = doc.createElement('div');
      row.className = 'ug-keyboard__row';
      for (const button of buttons) row.appendChild(button);
      keys.appendChild(row);
    }
    const buttons = rows.flat();
    setActiveButton(buttons[Math.min(Math.max(index, 0), buttons.length - 1)]);
    if (restoreFocus) activeButton.focus();
  }

  function setLayout(id) {
    const next = layouts.get(id);
    if (!next) throw new TypeError('Unknown keyboard layout: ' + id);
    if (destroyed || next === layout) return;
    layout = next;
    shifted = false;
    layoutSelect.value = id;
    setTargetDirection();
    renderKeys();
  }

  function setTheme(theme) {
    if (!['light', 'dark'].includes(theme)) throw new TypeError('theme must be light or dark');
    root.dataset.theme = theme;
  }

  function setCompact(enabled) {
    root.dataset.compact = String(Boolean(enabled));
  }

  setTheme(options.theme ?? 'light');
  setCompact(options.compact);
  renderKeys();

  if (options.container) options.container.appendChild(root);
  else if (target.parentNode) target.parentNode.insertBefore(root, target.nextSibling);
  else throw new Error('Attach the target to a document or provide a container');
  // Font faces must be registered in the owner document, including when keys
  // themselves live in a Web Component's shadow root.
  const releaseFont = acquireFont(doc);
  setTargetDirection();

  function commit(result, inputType, text, focusTarget = true) {
    if (destroyed || target.disabled || target.readOnly || composing) return false;
    if (!target.dispatchEvent(makeEvent(target, 'beforeinput', inputType, text, true))) return false;
    target.value = result.value;
    if (focusTarget) target.focus({ preventScroll: true });
    target.setSelectionRange(result.start, result.end);
    target.dispatchEvent(makeEvent(target, 'input', inputType, text, false));
    const view = doc.defaultView || globalThis;
    if (typeof view.CustomEvent === 'function') {
      root.dispatchEvent(new view.CustomEvent('uyghur-input', { bubbles: true, composed: true, detail: { value: target.value, inputType, text } }));
    }
    return true;
  }
  function insert(text) {
    if (typeof text !== 'string') throw new TypeError('insert expects a string');
    return insertText(text, true);
  }
  function insertText(text, focusTarget) {
    const result = replaceSelection(target.value, target.selectionStart, target.selectionEnd, text);
    return commit(result, 'insertText', text, focusTarget);
  }
  function deleteBackward(focusTarget) {
    const result = deleteSelectionBackward(target.value, target.selectionStart, target.selectionEnd);
    return commit(result, 'deleteContentBackward', null, focusTarget);
  }
  function withHamza(text) {
    if (!autoHamza || layout.lang !== 'ug-Arab' || !/^[اەېىوۇۆۈ]$/u.test(text)) return text;
    const [start] = selection(target.value, target.selectionStart, target.selectionEnd);
    const insideWord = /[\p{L}\p{M}\p{N}\p{Pc}\u200c\u200d]$/u.test(target.value.slice(0, start));
    return insideWord ? text : 'ئ' + text;
  }
  function onClick(event) {
    const button = event.target.closest?.('button.ug-keyboard__key');
    if (!button || !keys.contains(button)) return;
    setActiveButton(button);
    const action = button.dataset.action;
    const focusTarget = event.detail !== 0 || focusedElement() !== button;
    if (action === 'shift') {
      shifted = !shifted;
      renderKeys();
    } else if (action === 'backspace') {
      deleteBackward(focusTarget);
    } else {
      insertText(withHamza(action === 'space' ? ' ' : button.dataset.text), focusTarget);
    }
  }
  function onPointerDown(event) {
    // Keep the selection in the target while clicking the virtual keys.
    if (event.target.closest?.('button.ug-keyboard__key')) event.preventDefault();
  }
  function onVirtualKeyDown(event) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return;
    const button = nextKey(buttonRows, event.target, event.key, keys.dir === 'rtl');
    if (!button) return;
    event.preventDefault();
    setActiveButton(button);
    button.focus();
  }
  /** The virtual key a physical key press corresponds to: by position first, then by character. */
  function buttonFor(event) {
    const all = buttonRows.flat();
    if (event.code) {
      const byCode = all.find((button) => button.dataset.code === event.code);
      if (byCode) return byCode;
    }
    if (event.key === ' ') return all.find((button) => button.dataset.action === 'space');
    if (event.key === 'Backspace') return all.find((button) => button.dataset.action === 'backspace');
    if (event.key === 'Shift') return all.find((button) => button.dataset.action === 'shift');
    const map = layout.physicalMap;
    const char = map && Object.hasOwn(map, event.key) ? map[event.key] : event.key;
    return all.find((button) => button.dataset.text === char || button.dataset.text === event.key);
  }
  function release(button) {
    clearTimeout(pressTimers.get(button));
    pressTimers.delete(button);
    if (button.dataset) delete button.dataset.pressed;
  }
  function press(event) {
    const button = buttonFor(event);
    if (!button) return;
    release(button);
    button.dataset.pressed = 'true';
    // Keyboards that never send keyup (some mobile IMEs) still clear the highlight.
    pressTimers.set(button, setTimeout(() => release(button), 600));
  }
  function onKeyUp(event) {
    const button = buttonFor(event);
    if (button) release(button);
  }
  function onKeyDown(event) {
    if (composing || event.isComposing || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    press(event);
    const map = layout.physicalMap;
    const mapped = physical && map && Object.hasOwn(map, event.key) ? map[event.key] : undefined;
    const text = withHamza(mapped ?? event.key);
    if (mapped !== undefined || text !== event.key) {
      event.preventDefault();
      insertText(text, true);
    }
  }
  const onLayoutChange = () => setLayout(layoutSelect.value);
  const beginComposition = () => { composing = true; };
  const endComposition = () => { composing = false; };
  root.addEventListener('click', onClick);
  root.addEventListener('pointerdown', onPointerDown);
  keys.addEventListener('keydown', onVirtualKeyDown);
  layoutSelect.addEventListener('change', onLayoutChange);
  target.addEventListener('keydown', onKeyDown);
  target.addEventListener('keyup', onKeyUp);
  target.addEventListener('compositionstart', beginComposition);
  target.addEventListener('compositionend', endComposition);

  return {
    element: root,
    get layout() { return layout.id; },
    insert,
    backspace() { return deleteBackward(true); },
    setLayout,
    setTheme,
    setCompact,
    setAutoHamza(enabled) { autoHamza = Boolean(enabled); },
    setSecondaryKeys(enabled) {
      if (destroyed) return;
      secondary = Boolean(enabled);
      renderKeys();
    },
    setPhysicalMapping(enabled) { physical = Boolean(enabled); },
    setLegends(enabled) {
      if (destroyed) return;
      legends = Boolean(enabled);
      renderKeys();
    },
    setVisible(visible) { root.hidden = !visible; },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      root.removeEventListener('click', onClick);
      root.removeEventListener('pointerdown', onPointerDown);
      keys.removeEventListener('keydown', onVirtualKeyDown);
      layoutSelect.removeEventListener('change', onLayoutChange);
      target.removeEventListener('keydown', onKeyDown);
      target.removeEventListener('keyup', onKeyUp);
      for (const button of [...pressTimers.keys()]) release(button);
      target.removeEventListener('compositionstart', beginComposition);
      target.removeEventListener('compositionend', endComposition);
      root.remove();
      releaseFont();
      if (appliedDirection !== undefined && target.getAttribute('dir') === appliedDirection) {
        if (originalDirection === null) target.removeAttribute('dir');
        else target.setAttribute('dir', originalDirection);
      }
    },
  };
}

/** Define the optional Web Component. Safe to import the package in Node/SSR. */
export function defineUyghurKeyboard(name = 'uyghur-keyboard', registry = globalThis.customElements) {
  if (!registry || typeof globalThis.HTMLElement !== 'function') return null;
  if (registry.get(name)) return registry.get(name);
  class UyghurKeyboardElement extends HTMLElement {
    static get observedAttributes() {
      return ['for', 'physical', 'layout', 'auto-hamza', 'secondary-keys', 'compact', 'theme', 'lang'];
    }
    connectedCallback() {
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      this.mountKeyboard();
      this.readyListener = () => this.mountKeyboard();
      if (this.ownerDocument.readyState === 'loading') this.ownerDocument.addEventListener('DOMContentLoaded', this.readyListener, { once: true });
    }
    attributeChangedCallback(name) {
      if (!this.isConnected) return;
      if (!this.controller || name === 'for' || name === 'lang') {
        this.mountKeyboard();
      } else if (name === 'layout') {
        this.controller.setLayout(this.requestedLayout);
      } else if (name === 'theme') {
        this.controller.setTheme(this.getAttribute('theme') === 'dark' ? 'dark' : 'light');
      } else {
        const setters = {
          physical: 'setPhysicalMapping', 'auto-hamza': 'setAutoHamza',
          'secondary-keys': 'setSecondaryKeys', compact: 'setCompact',
        };
        this.controller[setters[name]](this.hasAttribute(name));
      }
    }
    disconnectedCallback() {
      this.controller?.destroy();
      this.controller = null;
      if (this.readyListener) this.ownerDocument.removeEventListener('DOMContentLoaded', this.readyListener);
    }
    mountKeyboard() {
      this.controller?.destroy();
      this.controller = null;
      this.shadowRoot?.replaceChildren();
      const hostStyle = this.ownerDocument.createElement('style');
      hostStyle.textContent = ':host { display: block; }';
      this.shadowRoot?.appendChild(hostStyle);
      const target = this.ownerDocument.getElementById(this.getAttribute('for') || '');
      if (!target) return;
      this.controller = createKeyboard(target, {
        container: this.shadowRoot,
        layout: this.requestedLayout,
        physical: this.hasAttribute('physical'),
        autoHamza: this.hasAttribute('auto-hamza'),
        secondaryKeys: this.hasAttribute('secondary-keys'),
        compact: this.hasAttribute('compact'),
        theme: this.getAttribute('theme') === 'dark' ? 'dark' : 'light',
        locale: this.getAttribute('lang')?.split('-')[0] === 'en' ? 'en' : 'ug',
      });
    }
    get requestedLayout() {
      const id = this.getAttribute('layout');
      return Object.hasOwn(KEYBOARD_LAYOUTS, id) ? id : DEFAULT_LAYOUT;
    }
    get layout() { return this.controller?.layout ?? this.requestedLayout; }
    set layout(id) {
      if (!Object.hasOwn(KEYBOARD_LAYOUTS, id)) throw new TypeError('Unknown keyboard layout: ' + id);
      this.setAttribute('layout', id);
    }
    insert(text) { return this.controller?.insert(text) || false; }
    backspace() { return this.controller?.backspace() || false; }
  }
  registry.define(name, UyghurKeyboardElement);
  return UyghurKeyboardElement;
}
