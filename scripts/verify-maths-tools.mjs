import assert from 'node:assert/strict';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.MATHS_ACADEMY_URL || 'http://127.0.0.1:8765/maths-academy/';
const browser = await chromium.launch({ channel: 'chrome' });

try {
  const page = await browser.newPage({ viewport: { width: 1100, height: 850 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('maths-academy.progress')));
  const lessonQuestion = () => saved().then(({ practice }) => practice.questions[practice.index]);
  const icon = (label, scope = page) => scope.getByRole('button', { name: label, exact: true });
  async function hoverIcon(label, scope = page) {
    const button = icon(label, scope);
    await button.hover();
    await button.locator('.icon-tooltip').waitFor();
    assert.equal(await button.locator('.icon-tooltip').textContent(), label);
    return button;
  }

  await page.goto(`${base}#learn/1/1`);
  await page.getByRole('button', { name: 'Start exercises' }).click();
  await icon('Maths keyboard').waitFor();
  for (const width of [320, 1100]) {
    await page.setViewportSize({ width, height: 850 });
    const field = await page.locator('math-field').boundingBox();
    const check = await icon('Check answer').boundingBox();
    const tools = await page.locator('.final-answer-tools').boundingBox();
    assert.ok(tools.x >= field.x + field.width);
    assert.ok(check.y >= field.y + field.height && check.y >= tools.y + tools.height);
    assert.equal(check.x, field.x);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
  }
  const initial = await lessonQuestion();
  await (await hoverIcon('Hint')).click();
  await page.locator('form').getByRole('status').filter({ hasText: initial.hint }).waitFor();
  await (await hoverIcon('Replace question')).click();
  const replacement = await lessonQuestion();
  assert.notEqual(replacement.id, initial.id);
  await (await hoverIcon('Maths keyboard')).click();
  await page.waitForFunction(() => window.mathVirtualKeyboard.visible);
  await icon('Maths keyboard').click();
  await page.waitForFunction(() => !window.mathVirtualKeyboard.visible);

  const pad = page.locator('.working-pad');
  await pad.getByText('Working pad', { exact: true }).click();
  const canvas = pad.locator('canvas');
  await canvas.scrollIntoViewIfNeeded();
  const rect = await canvas.boundingBox();
  await page.mouse.move(rect.x + 15, rect.y + 15);
  await page.mouse.down();
  await page.mouse.move(rect.x + 65, rect.y + 50);
  await page.mouse.up();
  const strokeCount = () => saved().then(({ practice }) => practice.workings[replacement.id].strokes.length);
  assert.equal(await strokeCount(), 1);
  await (await hoverIcon('Undo', pad)).click();
  assert.equal(await strokeCount(), 0);
  await (await hoverIcon('Redo', pad)).click();
  assert.equal(await strokeCount(), 1);
  await (await hoverIcon('Eraser', pad)).click();
  assert.equal(await icon('Eraser', pad).getAttribute('aria-pressed'), 'true');
  await icon('Expand pad', pad).click();
  await icon('Close expanded pad', pad).click();
  await icon('Type maths', pad).click();
  const workingKeyboard = icon('Working pad maths keyboard', pad);
  await workingKeyboard.click();
  await icon('Fraction', pad).click();
  await pad.getByLabel('Numerator').fill('3');
  await pad.getByLabel('Denominator').fill('4');
  assert.deepEqual((await saved()).practice.workings[replacement.id].lines.at(-1), { numerator: '3', denominator: '4' });
  await icon('Draw', pad).click();
  assert.equal(await strokeCount(), 1);
  assert.deepEqual(errors, []);
  console.log('Icon hover descriptions, maths keyboard, guided replacement, and working pad controls passed.');
} finally {
  await browser.close();
}
