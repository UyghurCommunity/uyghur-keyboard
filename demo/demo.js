import { createKeyboard } from '../dist/uyghur-keyboard.js';
const target = document.getElementById('message');
const keyboard = createKeyboard(target, { container: document.getElementById('keyboard-mount') });
const status = document.getElementById('status');
const toast = document.getElementById('toast');
let timer;
function announce(text) { toast.textContent = text; clearTimeout(timer); timer = setTimeout(() => { toast.textContent = ''; }, 2600); }
function update() {
  const count = typeof Intl.Segmenter === 'function' ? [...new Intl.Segmenter('ug', { granularity: 'grapheme' }).segment(target.value)].length : [...target.value].length;
  document.getElementById('count').textContent = count + ' ھەرپ';
}
target.addEventListener('input', () => { update(); status.textContent = 'تېكىست يېڭىلاندى'; });
document.getElementById('physical').addEventListener('change', (event) => {
  keyboard.setPhysicalMapping(event.target.checked);
  updateMapNote();
  target.focus({ preventScroll: true });
});
function updateMapNote() {
  const physical = document.getElementById('physical').checked;
  document.getElementById('map-note').hidden = !physical || keyboard.layout !== 'phonetic';
}
keyboard.element.addEventListener('change', updateMapNote);
for (const [id, setter] of [
  ['legends', keyboard.setLegends],
  ['auto-hamza', keyboard.setAutoHamza],
  ['secondary-keys', keyboard.setSecondaryKeys],
  ['compact', keyboard.setCompact],
]) {
  document.getElementById(id).addEventListener('change', (event) => setter(event.target.checked));
}
document.getElementById('theme').addEventListener('change', (event) => keyboard.setTheme(event.target.value));
document.getElementById('clear').addEventListener('click', () => {
  target.focus({ preventScroll: true }); target.setSelectionRange(0, target.value.length); keyboard.insert('');
  status.textContent = 'تېكىست تازىلاندى';
});
async function copy(text) {
  try { await navigator.clipboard.writeText(text); announce('كۆچۈرۈلدى'); }
  catch { announce('كۆچۈرگىلى بولمىدى. تېكىستنى تاللاپ كۆچۈرۈڭ.'); }
}
document.getElementById('copy').addEventListener('click', () => copy(target.value));
document.querySelectorAll('.copy-example').forEach((button) => button.addEventListener('click', () => copy(document.getElementById(button.dataset.example).textContent)));
update();
