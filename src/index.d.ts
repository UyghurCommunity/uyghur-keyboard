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
export const KEYBOARD_LAYOUTS: Readonly<Record<KeyboardLayoutId, KeyboardLayout>>;
export const KEY_LAYOUT: readonly (readonly string[])[];
export const PHONETIC_MAP: Readonly<Record<string, string>>;
export function replaceSelection(value: string, start: number | null, end: number | null, text: string): SelectionResult;
export function deleteSelectionBackward(value: string, start: number | null, end: number | null): SelectionResult;
export function createKeyboard(target: HTMLInputElement | HTMLTextAreaElement, options?: KeyboardOptions): KeyboardController;
export function defineUyghurKeyboard(name?: string, registry?: CustomElementRegistry): CustomElementConstructor | null;
declare global { interface HTMLElementTagNameMap { 'uyghur-keyboard': UyghurKeyboardElement } }
