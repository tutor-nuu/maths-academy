import { iconButton, labelIcon } from './icons.js';

const SYMBOLS = ['7', '8', '9', '×', '÷', '4', '5', '6', '+', '−', '1', '2', '3', '=', '(', '0', '.', 'x', 'y', ')', 'a', 'b', '^', '²', '√', '<', '>', '≤', '≥', ' '];

export function workingPad(initial, onChange, node) {
  const state = { mode: 'draw', strokes: [], lines: [{ text: '' }], ...initial };
  const panel = node('details', '', 'card working-pad');
  panel.open = true;
  panel.append(node('summary', 'Working pad'));
  const controls = node('div');
  const body = node('div');
  const redo = [];
  const textUndo = [];
  let active = null;
  let observer;
  let keyboardOpen = false;

  function button(label, run) {
    const element = node('button', label);
    element.type = 'button';
    element.addEventListener('click', run);
    return element;
  }

  const drawTab = iconButton('draw', 'Draw', () => switchMode('draw'));
  const typeTab = iconButton('type', 'Type maths', () => switchMode('type'));
  const expand = iconButton('expand', 'Expand pad', () => {
    const expanded = panel.classList.toggle('working-expanded');
    labelIcon(expand, expanded ? 'collapse' : 'expand', expanded ? 'Close expanded pad' : 'Expand pad');
    expand.setAttribute('aria-expanded', String(expanded));
  });
  controls.append(drawTab, typeTab, expand);
  panel.append(controls, body);

  function switchMode(mode) {
    state.mode = mode;
    onChange(state);
    render();
  }

  function drawing() {
    const canvas = node('canvas');
    canvas.setAttribute('aria-label', 'Drawing surface');
    const context = canvas.getContext('2d');
    const thickness = node('input');
    thickness.type = 'range';
    thickness.min = '1';
    thickness.max = '10';
    thickness.value = '3';
    const label = node('label', 'Pen thickness ');
    label.append(thickness);
    let erase = false;
    let current = null;

    function paint() {
      const { width, height } = canvas.getBoundingClientRect();
      if (!width || !height) return;
      const ratio = devicePixelRatio || 1;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.lineCap = 'round';
      context.lineJoin = 'round';
      context.strokeStyle = getComputedStyle(canvas).color;
      for (const { points, size, eraser } of current ? [...state.strokes, current] : state.strokes) {
        context.globalCompositeOperation = eraser ? 'destination-out' : 'source-over';
        context.lineWidth = size;
        context.beginPath();
        const [first, ...rest] = points;
        context.moveTo(first[0] * width, first[1] * height);
        context.lineTo(first[0] * width + .01, first[1] * height);
        for (const [x, y] of rest) context.lineTo(x * width, y * height);
        context.stroke();
      }
    }

    function point(event) {
      const rect = canvas.getBoundingClientRect();
      return [(event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height];
    }

    canvas.addEventListener('pointerdown', event => {
      if (current || event.button !== 0) return;
      canvas.setPointerCapture(event.pointerId);
      current = { id: event.pointerId, points: [point(event)], size: erase ? 16 : Number(thickness.value), eraser: erase };
      paint();
    });
    canvas.addEventListener('pointermove', event => {
      if (current?.id !== event.pointerId) return;
      for (const sample of event.getCoalescedEvents?.() ?? [event]) current.points.push(point(sample));
      paint();
    });
    function finish(event) {
      if (current?.id !== event.pointerId) return;
      state.strokes.push(current);
      current = null;
      redo.length = 0;
      onChange(state);
      paint();
    }
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(event, finish);

    const eraser = iconButton('eraser', 'Eraser', () => {
      erase = !erase;
      eraser.setAttribute('aria-pressed', String(erase));
    });
    eraser.setAttribute('aria-pressed', 'false');
    function changed() { onChange(state); paint(); }
    body.append(canvas, label, eraser, iconButton('undo', 'Undo', () => {
      if (state.strokes.length) redo.push(state.strokes.pop());
      changed();
    }), iconButton('redo', 'Redo', () => {
      if (redo.length) state.strokes.push(redo.pop());
      changed();
    }), iconButton('clear', 'Clear drawing', () => {
      if (!state.strokes.length || !confirm('Clear this question’s drawing?')) return;
      state.strokes = [];
      redo.length = 0;
      changed();
    }));
    const resize = new ResizeObserver(paint);
    observer = resize;
    resize.observe(canvas);
    // An observer tied to the canvas should stop when the question view is removed.
    const removal = new MutationObserver(() => {
      if (canvas.isConnected) return;
      removal.disconnect();
      resize.disconnect();
    });
    removal.observe(document.querySelector('main'), { childList: true });
  }

  function typing() {
    active = null;
    function input(row, key, label) {
      const field = node('input');
      field.value = row[key];
      field.setAttribute('aria-label', label);
      field.addEventListener('focus', () => { active = field; });
      field.addEventListener('beforeinput', () => textUndo.push(structuredClone(state.lines)));
      field.addEventListener('input', () => { row[key] = field.value; onChange(state); });
      return field;
    }
    for (const [index, row] of state.lines.entries()) {
      if ('text' in row) body.append(input(row, 'text', `Working line ${index + 1}`));
      else {
        const fraction = node('div', '', 'working-fraction');
        fraction.append(input(row, 'numerator', 'Numerator'), input(row, 'denominator', 'Denominator'));
        body.append(fraction);
      }
    }
    const keypad = node('div', '', 'keypad');
    keypad.hidden = !keyboardOpen;
    const keyboard = iconButton('keyboard', 'Working pad maths keyboard', () => {
      keyboardOpen = !keyboardOpen;
      keypad.hidden = !keyboardOpen;
      keyboard.setAttribute('aria-expanded', String(keyboardOpen));
    });
    keyboard.setAttribute('aria-expanded', String(keyboardOpen));
    function insert(symbol) {
      const field = active ?? body.querySelector('input');
      if (!field) return;
      textUndo.push(structuredClone(state.lines));
      const start = field.selectionStart, end = field.selectionEnd;
      field.setRangeText(symbol ?? '', symbol === null && start === end ? Math.max(0, start - 1) : start, end, 'end');
      field.dispatchEvent(new Event('input'));
      field.focus();
    }
    function add(row) {
      textUndo.push(structuredClone(state.lines));
      state.lines.push(row);
      onChange(state);
      render();
      body.querySelectorAll('input')[body.querySelectorAll('input').length - ('text' in row ? 1 : 2)]?.focus();
    }
    for (const symbol of SYMBOLS) keypad.append(symbol === ' ' ? iconButton('space', 'Space', () => insert(symbol)) : button(symbol, () => insert(symbol)));
    function move(offset) {
      if (!active) return;
      const caret = Math.max(0, Math.min(active.value.length, active.selectionEnd + offset));
      active.focus();
      active.setSelectionRange(caret, caret);
    }
    keypad.append(iconButton('left', 'Left', () => move(-1)), iconButton('right', 'Right', () => move(1)), iconButton('backspace', 'Backspace', () => insert(null)), iconButton('newline', 'New line', () => add({ text: '' })), iconButton('fraction', 'Fraction', () => add({ numerator: '', denominator: '' })), iconButton('undo', 'Undo', () => {
      if (!textUndo.length) return;
      state.lines = textUndo.pop();
      onChange(state);
      render();
    }), iconButton('clear', 'Clear typing', () => {
      if (!confirm('Clear this question’s typed workings?')) return;
      textUndo.push(structuredClone(state.lines));
      state.lines = [{ text: '' }];
      onChange(state);
      render();
    }));
    body.append(keyboard, keypad);
  }

  function render() {
    observer?.disconnect();
    body.replaceChildren();
    drawTab.setAttribute('aria-pressed', String(state.mode === 'draw'));
    typeTab.setAttribute('aria-pressed', String(state.mode === 'type'));
    if (state.mode === 'draw') drawing();
    else typing();
  }

  render();
  return panel;
}

