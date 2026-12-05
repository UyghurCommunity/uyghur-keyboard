export interface SelectionResult { value: string; start: number; end: number }
export type KeyboardLayoutId = 'phonetic' | 'uey-desktop' | 'uly' | 'usy';
export type KeyboardLocale = 'ug' | 'en';
export type KeyboardTheme = 'light' | 'dark';
export interface KeyboardLayout {
  readonly id: string;
  readonly labels: Readonly<{ en: string; ug?: string }>;
  readonly lang: string;
  readonly direction: 'rtl' | 'ltr';
  readonly keyDirection?: 'rtl' | 'ltr';
  readonly rows: readonly (readonly string[])[];
  readonly shiftedRows?: readonly (readonly string[])[];
  readonly physicalMap?: Readonly<Record<string, string>>;
  readonly secondary?: readonly string[];
  readonly reviewStatus?: 'draft';
  /** KeyboardEvent.code for each key, parallel to rows; lets real key presses light up virtual keys. */
  readonly keyCodes?: readonly (readonly string[])[];
  /** Latin key cap printed on each key, parallel to rows. */
  readonly keyCaps?: readonly (readonly string[])[];
}
export interface KeyboardOptions {
  container?: HTMLElement | ShadowRoot;
  physical?: boolean;
  direction?: 'rtl' | 'ltr' | 'auto' | 'preserve';
  layout?: string;
  layouts?: readonly KeyboardLayout[];
  locale?: KeyboardLocale;
  theme?: KeyboardTheme;
  autoHamza?: boolean;
  secondaryKeys?: boolean;
  /** Show each key's Shift letter and Latin key cap where the layout has them (default true). */
  legends?: boolean;
  compact?: boolean;
  label?: string;
}
export interface KeyboardController {
  readonly element: HTMLDivElement;
  readonly layout: string;
  setLayout(id: string): void;
  setTheme(theme: KeyboardTheme): void;
  setCompact(enabled: boolean): void;
  setAutoHamza(enabled: boolean): void;
  setSecondaryKeys(enabled: boolean): void;
  setLegends(enabled: boolean): void;
  insert(text: string): boolean;
  backspace(): boolean;
  setPhysicalMapping(enabled: boolean): void;
  setVisible(visible: boolean): void;
  destroy(): void;
}
export interface UyghurKeyboardElement extends HTMLElement {
  layout: KeyboardLayoutId;
  insert(text: string): boolean;
  backspace(): boolean;
}
/** The standard Uyghur computer layout, used when no layout is given. */
export const DEFAULT_LAYOUT: 'uey-desktop';
export const KEYBOARD_LAYOUTS: Readonly<Record<KeyboardLayoutId, KeyboardLayout>>;
export const KEY_LAYOUT: readonly (readonly string[])[];
export const PHONETIC_MAP: Readonly<Record<string, string>>;
export function replaceSelection(value: string, start: number | null, end: number | null, text: string): SelectionResult;
export function deleteSelectionBackward(value: string, start: number | null, end: number | null): SelectionResult;
export function createKeyboard(target: HTMLInputElement | HTMLTextAreaElement, options?: KeyboardOptions): KeyboardController;
export function defineUyghurKeyboard(name?: string, registry?: CustomElementRegistry): CustomElementConstructor | null;
declare global { interface HTMLElementTagNameMap { 'uyghur-keyboard': UyghurKeyboardElement } }
