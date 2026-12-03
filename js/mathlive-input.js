import { iconButton } from './icons.js';

const moduleURL = new URL('../vendor/mathlive/mathlive.min.mjs', import.meta.url);

export function numericMathLiveValue(ascii, latex) {
  if (latex.includes('\\placeholder')) throw new Error('Fill both parts of the fraction before checking.');
  return ascii.replaceAll('-:', '/').replaceAll('∗', '*').trim();
}

export async function enhanceNumericInput(nativeInput, { restoredLatex, readOnly, saveDraft, tools, powers, variable }) {
  const initialValue = nativeInput.value;
  const { MathfieldElement } = await import(moduleURL.href);
  if (!nativeInput.isConnected) return null;
  const hadFocus = nativeInput === document.activeElement;
  MathfieldElement.fontsDirectory = new URL('./fonts/', moduleURL).href;
  MathfieldElement.soundsDirectory = null;

  const field = new MathfieldElement();
  field.id = nativeInput.id;
  field.setAttribute('aria-label', variable ? `Value of ${variable}` : 'Final answer');
  field.mathVirtualKeyboardPolicy = 'manual';
  field.readOnly = readOnly;
  field.value = nativeInput.value === initialValue ? restoredLatex ?? initialValue : nativeInput.value;
  field.addEventListener('mount', () => { field.menuItems = []; }, { once: true });
  const save = () => saveDraft({ latex: field.value, ascii: field.getValue('ascii-math') });
  field.addEventListener('input', save);

  if (!readOnly) {
    const insert = powers ? iconButton('square', 'Square the previous term', () => {
      field.focus();
      field.insert('^{2}');
    }) : iconButton('fraction', variable ? `Insert fraction for ${variable}` : 'Insert fraction', () => {
      field.focus();
      field.insert('\\frac{#?}{#?}', { selectionMode: 'placeholder' });
    });
    const keyboard = iconButton('keyboard', variable ? `Maths keyboard for ${variable}` : 'Maths keyboard', () => {
      const virtualKeyboard = window.mathVirtualKeyboard;
      if (virtualKeyboard.visible) virtualKeyboard.hide();
      else {
        virtualKeyboard.layouts = ['numeric', 'alphabetic'];
        field.focus();
        virtualKeyboard.show();
      }
    });
    keyboard.addEventListener('pointerdown', event => event.preventDefault());
    tools.prepend(insert, keyboard);
  }
  nativeInput.replaceWith(field);
  if (hadFocus) field.focus();
  return {
    field,
    setAnswer(value) { field.value = value; save(); },
    answer: () => numericMathLiveValue(field.getValue('ascii-math'), field.value),
  };
}
