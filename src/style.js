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
.ug-keyboard__key[data-action] { font-size:16px; }
.ug-keyboard__key[data-action="space"] { flex-grow:4; }
.ug-keyboard[data-compact="true"] { padding:6px; }
.ug-keyboard[data-compact="true"] .ug-keyboard__row { gap:3px; margin-block:3px; }
.ug-keyboard[data-compact="true"] .ug-keyboard__key { padding:2px; font-size:18px; }
.ug-keyboard[hidden] { display:none; }
@media (max-width:420px) {
  .ug-keyboard { padding:6px; }
  .ug-keyboard__row { gap:4px; }
}
`;
