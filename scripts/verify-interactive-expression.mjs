import assert from 'node:assert/strict';

const { chromium, devices } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.MATHS_ACADEMY_URL || 'http://127.0.0.1:8765/maths-academy/';
const browser = await chromium.launch({ channel: 'chrome' });

try {
  const desktop = await browser.newPage({ viewport: { width: 1100, height: 900 } });
  const errors = [];
  desktop.on('pageerror', error => errors.push(error.message));
  await desktop.addInitScript(() => localStorage.setItem('maths-academy.progress', JSON.stringify({
    version: 1, theme: 'light', segments: { '1/0': true, '1/1': true },
  })));
  await desktop.goto(`${base}#learn/1/1`);
  const desktopLessonTitle = desktop.locator('#header-lesson-title');
  await desktopLessonTitle.getByText('Introduction to Algebra', { exact: true }).waitFor();
  const desktopBrand = await desktop.locator('.brand').boundingBox();
  assert.ok((await desktopLessonTitle.boundingBox()).x > desktopBrand.x + desktopBrand.width);
  assert.deepEqual(await desktop.locator('main h1').allTextContents(), ['1.1 Read an expression']);
  const expression = desktop.locator('.lesson-expression');
  const caption = desktop.locator('.lesson-caption');
  const coefficient = expression.getByRole('button', { name: '4: Coefficient', exact: true });
  await coefficient.hover();
  const bubble = coefficient.locator('.lesson-token-bubble');
  await bubble.waitFor();
  assert.equal(await bubble.textContent(), 'Coefficient');
  assert.match(await caption.textContent(), /different numbers/);

  for (const [token, label] of [['4', 'Coefficient'], ['x', 'Variable'], ['+', 'Operator'], ['7', 'Constant']]) {
    const choice = desktop.locator('.lesson-controls').getByRole('button', { name: label, exact: true });
    await choice.click();
    const buttonCaption = await caption.textContent();
    await expression.getByRole('button', { name: `${token}: ${label}`, exact: true }).click();
    assert.equal(await caption.textContent(), buttonCaption);
    assert.equal(await choice.getAttribute('aria-pressed'), 'true');
  }
  assert.equal(await expression.getByRole('button', { name: '=: Equation' }).count(), 0);
  const reading = desktop.locator('.lesson-reading');
  assert.equal(await reading.locator('dt').count(), 5);
  assert.equal(await reading.locator('dd').count(), 5);
  assert.match(await reading.textContent(), /\+, −, × and ÷ are operators/);

  await desktop.locator('.section-picker').getByRole('link', { name: '1.2 Read an equation' }).click();
  await desktop.getByRole('heading', { name: '1.2 Read an equation' }).waitFor();
  assert.equal(await desktop.locator('.section-picker').getByRole('link', { name: /1.3 Write and evaluate/ }).count(), 0);
  const storedSegments = await desktop.evaluate(() => JSON.parse(localStorage.getItem('maths-academy.progress')).segments);
  assert.equal(storedSegments['1/1'], true);
  assert.equal(storedSegments['1/2'], undefined);
  await desktop.getByRole('button', { name: 'Left side expression', exact: true }).click();
  assert.match(await caption.textContent(), /expression to the left of the equals sign/);
  await expression.getByRole('button', { name: '10: Right side expression' }).click();
  assert.match(await caption.textContent(), /expression to the right of the equals sign/);
  const unknown = expression.getByRole('button', { name: 'x: Variable', exact: true });
  await desktop.keyboard.press('Tab');
  await unknown.focus();
  const unknownBubble = unknown.locator('.lesson-token-bubble');
  await unknownBubble.waitFor();
  await unknown.press('Escape');
  await unknownBubble.waitFor({ state: 'hidden' });
  await unknown.press('Enter');
  assert.match(await caption.textContent(), /x is a variable.*unknown because we need to find its value/);
  await expression.getByRole('button', { name: '=: Equation' }).click();
  assert.match(await caption.textContent(), /same value/);

  assert.equal(await reading.locator('dt').count(), 5);
  assert.equal(await reading.locator('dd').count(), 5);
  assert.equal(await desktop.getByRole('button', { name: 'Check the answer', exact: true }).count(), 0);
  const solution = desktop.locator('.lesson-solution');
  await solution.getByRole('heading', { name: 'Solve the equation' }).waitFor();
  assert.deepEqual(await solution.locator('.solution-equation').allTextContents(), ['x + 7 = 10', 'x + 7 − 7 = 10 − 7', 'x = 3']);
  const stage = await desktop.locator('.lesson-demo').boundingBox();
  assert.ok((await reading.boundingBox()).y >= stage.y + stage.height);
  const readingBounds = await reading.boundingBox();
  const solutionBounds = await solution.boundingBox();
  assert.ok(solutionBounds.y >= readingBounds.y + readingBounds.height);
  assert.ok((await desktop.locator('.segment').getByRole('button', { name: 'Start exercises' }).boundingBox()).y >= solutionBounds.y + solutionBounds.height);
  assert.deepEqual(errors, []);

  const phone = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 320, height: 720 } });
  phone.on('pageerror', error => errors.push(error.message));
  await phone.addInitScript(() => localStorage.setItem('maths-academy.progress', JSON.stringify({
    version: 1, theme: 'light', segments: { '1/0': true, '1/2': true, '2/0': true },
  })));
  await phone.goto(`${base}#learn/1/1`);
  const phoneLessonTitle = phone.locator('#header-lesson-title');
  await phoneLessonTitle.getByText('Introduction to Algebra', { exact: true }).waitFor();
  const phoneBrand = await phone.locator('.brand').boundingBox();
  assert.ok((await phoneLessonTitle.boundingBox()).y >= phoneBrand.y + phoneBrand.height);
  await phone.locator('.lesson-expression').getByRole('button', { name: '7: Constant' }).tap();
  assert.match(await phone.locator('.lesson-caption').textContent(), /^7 is fixed/);
  await phone.locator('.section-picker').getByRole('link', { name: '1.2 Read an equation' }).tap();
  await phone.getByRole('heading', { name: '1.2 Read an equation' }).waitFor();
  assert.equal(await phone.locator('.lesson-token').count(), 5);
  await phone.locator('.lesson-expression').getByRole('button', { name: '+: Operator' }).tap();
  assert.match(await phone.locator('.lesson-caption').textContent(), /operators/);
  await phone.locator('.section-picker').getByRole('link', { name: '1.3 Write and evaluate expressions' }).tap();
  await phone.getByRole('heading', { name: '1.3 Write and evaluate expressions' }).waitFor();
  const example = phone.locator('.lesson-demo');
  await example.getByText('Find the value of this expression when x = 4.', { exact: true }).waitFor();
  const expressionChoice = example.getByRole('button', { name: 'Expression', exact: true });
  assert.equal(await expressionChoice.getAttribute('aria-pressed'), 'true');
  await example.getByRole('button', { name: 'Substitute', exact: true }).tap();
  assert.match(await example.locator('.lesson-expression').textContent(), /3 × 4 \+ 2/);
  await example.getByRole('button', { name: 'Calculate', exact: true }).tap();
  assert.equal(await example.locator('.lesson-expression').textContent(), '12 + 2 = 14');
  assert.equal(await phone.evaluate(() => document.documentElement.scrollWidth), 320);
  for (const [route, title] of [
    ['1/1', '1.1 Read an expression'], ['1/2', '1.2 Read an equation'], ['1/3', '1.3 Write and evaluate expressions'],
    ['2/1', '2.1 Move on a number line'], ['2/2', '2.2 Signs and order of operations'],
  ]) {
    await phone.goto(`${base}#learn/${route}`);
    await phone.getByRole('heading', { name: title, exact: true }).waitFor();
    assert.equal(await phone.getByRole('button', { name: /Play callouts|Pause callouts/ }).count(), 0);
  }
  assert.equal(await phoneLessonTitle.textContent(), 'Algebraic Operations');
  await phone.getByRole('button', { name: 'Brackets', exact: true }).tap();
  await phone.locator('.worked-example-step').getByText(/30.*14/).waitFor();
  await phone.getByRole('button', { name: 'Substitute a negative', exact: true }).tap();
  await phone.locator('.worked-example-step').getByText('2 × (−3) + 7 = −6 + 7 = 1.', { exact: true }).waitFor();
  await phone.goto(`${base}#learn/2/1`);
  const numberLine = phone.locator('.number-line-example');
  await numberLine.getByText('Start at 1. Move 4 steps left. Land on −3.', { exact: true }).waitFor();
  const moveRight = phone.getByRole('button', { name: 'Subtract a negative', exact: true });
  await moveRight.focus();
  await moveRight.press('Enter');
  await numberLine.getByText('Start at 2. Move 3 steps right. Land on 5.', { exact: true }).waitFor();
  await phone.getByRole('button', { name: 'Land on zero', exact: true }).tap();
  assert.equal(await numberLine.locator('[data-point="end"]').textContent(), '0');
  assert.equal(await phone.evaluate(() => document.documentElement.scrollWidth), 320);
  await phone.locator('.brand').tap();
  await phoneLessonTitle.waitFor({ state: 'hidden' });
  assert.deepEqual(errors, []);
  console.log('Expression and equation callouts, worked examples, and accessible number-line steps passed.');
} finally {
  await browser.close();
}
