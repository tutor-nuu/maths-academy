export const PASS_TARGET = 2;

export function correctCount(session) {
  return session.attempts.filter(attempt => attempt?.correct).length;
}

export function nextGuidedQuestion(generate, lesson, topic, seed, previous = [], family) {
  const used = new Set(previous.slice(-20).map(question => question.prompt));
  for (let offset = 0; offset < 256; offset++) {
    const question = generate(lesson, topic, (seed + offset) >>> 0, 'standard', family);
    if (question?.prompt && question.answer != null && !used.has(question.prompt)) return question;
  }
  throw new Error('Couldn’t find another question. Try again.');
}

export function guidedDemo(segment, node, button) {
  const { scenes, steps } = segment;
  const targetIndex = new Map();
  steps.forEach((step, index) => {
    if (step.id) targetIndex.set(step.id, index);
  });
  const demo = node('div');
  const stage = node('div', '', 'lesson-demo');
  const expression = node('div', '', 'lesson-expression');
  if (scenes) expression.classList.add('lesson-expression-interactive');
  const caption = node('p', '', 'lesson-caption');
  caption.setAttribute('aria-live', 'polite');
  const illustration = node('div', '', 'number-line-example');
  const tiles = node('div', '', 'algebra-tile-groups');
  const strips = node('div', '', 'lesson-strips');
  const worked = node('p', '', 'worked-example-step');
  const controls = node('div', '', 'lesson-controls');
  const gridButtons = [];
  let renderedScene;
  const choices = steps.map((step, index) => button(step.label, () => show(index)));

  function makePart(content, action) {
    const index = targetIndex.get(action);
    if (index === undefined) return node('span', content);
    const topic = steps[index].label;
    const part = button(content, () => {
      show(index);
      if (!part.isConnected) choices[index].focus({ preventScroll: true });
    });
    part.className = 'lesson-token';
    part.dataset.topic = action;
    if (['+', '−', '×', '÷', '='].includes(content)) part.classList.add('lesson-operator');
    part.setAttribute('aria-label', `${content}: ${topic}`);
    const bubble = node('span', topic, 'lesson-token-bubble');
    bubble.setAttribute('aria-hidden', 'true');
    part.append(bubble);
    part.addEventListener('pointerenter', () => { delete part.dataset.dismissed; });
    part.addEventListener('blur', () => { delete part.dataset.dismissed; });
    part.addEventListener('keydown', event => {
      if (event.key === 'Escape') part.dataset.dismissed = 'true';
    });
    return part;
  }

  function makeProductGrid({ rows, columns, cells }) {
    const table = node('table', '', 'lesson-product-grid');
    const head = node('thead');
    const top = node('tr');
    top.append(node('td', '×'));
    for (const column of columns) {
      const heading = node('th', column);
      heading.scope = 'col';
      top.append(heading);
    }
    head.append(top);
    const body = node('tbody');
    for (const [rowIndex, row] of rows.entries()) {
      const line = node('tr');
      const heading = node('th', row);
      heading.scope = 'row';
      line.append(heading);
      for (const [columnIndex, [value, step]] of cells[rowIndex].entries()) {
        const index = targetIndex.get(step);
        const cell = node('td');
        const control = button(value, () => show(index));
        control.setAttribute('aria-label', `${row} times ${columns[columnIndex]} equals ${value}`);
        gridButtons.push({ control, index });
        cell.append(control);
        line.append(cell);
      }
      body.append(line);
    }
    table.append(node('caption', 'Multiply a row term by a column term.'), head, body);
    return table;
  }

  function show(index) {
    const step = steps[index];
    const scene = step.scene ?? index;
    if (renderedScene !== scene) {
      const parts = scenes?.[step.scene] ?? step.parts.map(text => [text]);
      expression.replaceChildren(...parts.map(([text, action]) => makePart(text, action)));
      renderedScene = scene;
    }
    [...expression.children].forEach((part, i) => {
      part.classList.toggle('highlight-maths', step.focus.includes(i));
      if (part.dataset.topic) part.setAttribute('aria-pressed', String(part.dataset.topic === step.id));
    });
    caption.textContent = step.callout;
    if (step.move) {
      const [start, end] = step.move;
      const track = node('div', '', 'number-line-track');
      track.setAttribute('aria-hidden', 'true');
      for (let value = -4; value <= 5; value++) {
        const tick = node('span', String(value).replace('-', '−'));
        if (value === start) tick.dataset.point = 'start';
        if (value === end) tick.dataset.point = 'end';
        if (value >= Math.min(start, end) && value <= Math.max(start, end)) tick.classList.add('number-line-path');
        track.append(tick);
      }
      const summary = node('p', `Start at ${String(start).replace('-', '−')}. Move ${Math.abs(end - start)} steps ${end < start ? 'left' : 'right'}. Land on ${String(end).replace('-', '−')}.`);
      illustration.replaceChildren(track, summary);
    }
    tiles.replaceChildren(...(step.tiles ?? []).map(({ label, values }) => {
      const group = node('div', '', 'algebra-tile-group');
      const list = node('ul', '', 'algebra-tiles');
      list.setAttribute('aria-label', label);
      list.append(...values.map(value => node('li', value)));
      group.append(node('strong', label), list);
      return group;
    }));
    strips.replaceChildren();
    if (step.strip) {
      const parts = node('div', '', 'word-problem-strip');
      parts.append(...step.strip.parts.map(part => node('span', part)));
      strips.append(parts, node('p', step.strip.total));
    }
    for (const [filled, total] of step.fractionStrips ?? []) {
      const row = node('div', '', 'fraction-strip');
      const label = node('span', `${filled}/${total}`);
      label.setAttribute('aria-hidden', 'true');
      const bar = node('div', '', 'fraction-strip-bar');
      bar.setAttribute('role', 'img');
      bar.setAttribute('aria-label', `${filled} of ${total} equal parts`);
      for (let part = 0; part < total; part++) bar.append(node('span', '', part < filled ? 'filled' : ''));
      row.append(label, bar);
      strips.append(row);
    }
    worked.textContent = step.worked ?? '';
    choices.forEach((choice, i) => choice.setAttribute('aria-pressed', String(i === index)));
    for (const cell of gridButtons) cell.control.setAttribute('aria-pressed', String(cell.index === index));
  }
  controls.append(...choices);
  if (segment.prompt) stage.append(node('p', segment.prompt, 'lesson-prompt'));
  stage.append(expression, illustration, tiles, strips);
  if (segment.productGrid) stage.append(makeProductGrid(segment.productGrid));
  if (segment.exampleTable) {
    const { caption: name, headings, rows } = segment.exampleTable;
    const table = node('table', '', 'lesson-example-table');
    const head = node('thead');
    const headingRow = node('tr');
    for (const heading of headings) {
      const column = node('th', heading);
      column.scope = 'col';
      headingRow.append(column);
    }
    head.append(headingRow);
    const body = node('tbody');
    for (const values of rows) {
      const row = node('tr');
      row.append(...values.map(value => node('td', String(value))));
      body.append(row);
    }
    table.append(node('caption', name), head, body);
    stage.append(table);
  }
  stage.append(caption, worked, controls);
  const reading = node('section', '', 'lesson-reading');
  const glossary = node('dl');
  for (const step of steps) glossary.append(node('dt', step.label), node('dd', step.worked ? `${step.callout} ${step.worked}` : step.callout));
  reading.append(node('h3', 'Read the callouts'), glossary);
  demo.append(stage, reading);
  if (segment.workedSolution) {
    const solution = node('section', '', 'lesson-solution');
    const list = node('ol');
    for (const { equation, explanation } of segment.workedSolution) {
      const step = node('li');
      step.append(node('strong', equation, 'solution-equation'), node('p', explanation));
      list.append(step);
    }
    solution.append(node('h3', 'Solve the equation'), list);
    demo.append(solution);
  }
  show(0);
  return demo;
}
