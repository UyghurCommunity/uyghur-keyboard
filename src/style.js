export const alkatipFontFace = `@font-face {
  font-family: "ALKATIP Basma";
  src: url("https://db.onlinewebfonts.com/t/3c16518f40da2fc2901f37666c0556a7.woff2") format("woff2"),
       url("https://db.onlinewebfonts.com/t/3c16518f40da2fc2901f37666c0556a7.woff") format("woff"),
       url("https://db.onlinewebfonts.com/t/3c16518f40da2fc2901f37666c0556a7.ttf") format("truetype");
  font-weight: normal;
  font-style: normal;
  font-display: swap;
}`;
export const alkatipHelperStyles = `.alkatip-basma {
  font-family: "ALKATIP Basma", serif;
  direction: rtl;
  unicode-bidi: embed;
  line-height: 2.2;
}`;
export const keyboardStyles = `
${alkatipHelperStyles}
.ug-keyboard {
  --_bg:#f1f3ef; --_key:#fff; --_ink:#17362f; --_line:#ccd7cf; --_hover:#e3ede5; --_focus:#087866;
  box-sizing:border-box;
  width:100%;
  padding:12px;
  border:1px solid var(--ug-line,var(--_line));
  border-radius:16px;
  background:var(--ug-bg,var(--_bg));
  color:var(--ug-ink,var(--_ink));
  color-scheme:light;
  font-family:"ALKATIP Basma",Tahoma,Arial,sans-serif;
  line-height:1.5;
}
.ug-keyboard[dir="ltr"] { direction:ltr; }
.ug-keyboard[data-theme="dark"] {
  --_bg:#182722; --_key:#263c33; --_ink:#eef7f2; --_line:#527367; --_hover:#37564a; --_focus:#89e6ca;
  color-scheme:dark;
}
.ug-keyboard * { box-sizing:border-box; }
.ug-keyboard__row {
  display:flex;
  flex-wrap:wrap;
  justify-content:center;
  gap:6px;
  margin-block:6px;
}
.ug-keyboard__layout, .ug-keyboard__key {
  min-width:44px;
  min-height:44px;
  border:1px solid var(--ug-line,var(--_line));
  border-radius:8px;
  background:var(--ug-key,var(--_key));
  color:inherit;
  cursor:pointer;
  touch-action:manipulation;
}
.ug-keyboard__layout {
  max-width:100%;
  padding:4px 8px;
  font:16px/1.5 "ALKATIP Basma",Tahoma,Arial,sans-serif;
}
.ug-keyboard__key {
  display:inline-flex;
  align-items:center;
  justify-content:center;
  flex:1 0 44px;
  padding:4px 2px;
  font:22px/1.5 "ALKATIP Basma",Tahoma,Arial,sans-serif;
}
.ug-keyboard__key:hover, .ug-keyboard__key[aria-pressed="true"] { background:var(--ug-hover,var(--_hover)); }
.ug-keyboard__key:focus-visible, .ug-keyboard__layout:focus-visible {
  outline:2px solid var(--ug-focus,var(--_focus));
  outline-offset:1px;
  z-index:1;
}
.ug-keyboard__key[data-action] { font-size:16px; gap:8px; }
.ug-keyboard__key { position:relative; }
/* Shift letter (top) and Latin key cap (bottom), as printed on a Uyghur keyboard. */
.ug-keyboard__shift-legend { position:absolute; top:1px; left:6px; font-size:13px; line-height:1.3; opacity:.72; pointer-events:none; }
.ug-keyboard__cap { position:absolute; bottom:2px; right:6px; font:10px/1 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace; opacity:.45; pointer-events:none; }
/* A real key press lights up its virtual key. */
.ug-keyboard__key[data-pressed="true"] { background:var(--ug-focus,var(--_focus)); color:var(--ug-key,var(--_key)); border-color:var(--ug-focus,var(--_focus)); transform:translateY(1px); }
/* Shift and Delete icons are Uyghur UI drawings (arrow-up, arrow-left), drawn as masks so they follow the text colour. */
.ug-keyboard__icon { display:inline-block; width:18px; height:18px; flex:none; background-color:currentColor; -webkit-mask:center/contain no-repeat; mask:center/contain no-repeat; }
.ug-keyboard__icon--shift { -webkit-mask-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 19V5m-6 6 6-6 6 6'/%3E%3C/svg%3E"); mask-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 19V5m-6 6 6-6 6 6'/%3E%3C/svg%3E"); }
.ug-keyboard__icon--backspace { -webkit-mask-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M19 12H5m6-6-6 6 6 6'/%3E%3C/svg%3E"); mask-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M19 12H5m6-6-6 6 6 6'/%3E%3C/svg%3E"); }
.ug-keyboard[data-compact="true"] .ug-keyboard__cap { display:none; }
.ug-keyboard__key[data-action="space"] { flex-grow:4; }
.ug-keyboard[data-compact="true"] { padding:6px; }
.ug-keyboard[data-compact="true"] .ug-keyboard__row { gap:3px; margin-block:3px; }
.ug-keyboard[data-compact="true"] .ug-keyboard__key { padding:2px; font-size:18px; }
.ug-keyboard[hidden] { display:none; }
@media (max-width:420px) {
  .ug-keyboard { padding:6px; }
  .ug-keyboard__row { gap:4px; }
  .ug-keyboard__cap { display:none; }
  .ug-keyboard__shift-legend { left:3px; font-size:11px; }
  .ug-keyboard__key[data-action="backspace"] { font-size:13px; gap:4px; }
}
`;
