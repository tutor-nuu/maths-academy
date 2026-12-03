import assert from 'node:assert/strict';

const { chromium, webkit, devices } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.MATHS_ACADEMY_URL || 'http://127.0.0.1:8765/maths-academy/';
const engines = process.argv.slice(2);
const targets = [
  { name: 'chrome', engine: chromium, launch: { channel: 'chrome' }, device: process.env.MATHS_ACADEMY_DEVICE || 'iPhone 13' },
  { name: 'webkit', engine: webkit, launch: {}, device: 'iPad Mini' },
];

for (const { name, engine, launch, device } of targets.filter(item => !engines.length || engines.includes(item.name))) {
  const browser = await engine.launch(launch);
  try {
    const page = await browser.newPage(devices[device]);
    page.setDefaultTimeout(8000);
    const errors = [];
    const requests = new Set();
    page.on('pageerror', error => errors.push(error.message));
    page.on('request', request => requests.add(request.url()));
    await page.route('**/*', route => new URL(route.request().url()).origin === new URL(base).origin
      ? route.continue() : route.abort());
    await page.goto(`${base}#learn/1`);
    await page.getByRole('button', { name: 'Start exercises' }).first().click();
    const field = page.locator('math-field');
    const fraction = page.getByRole('button', { name: 'Insert fraction' });
    const keys = page.getByRole('button', { name: 'Maths keyboard', exact: true });
    const check = page.getByRole('button', { name: 'Check answer' });
    await field.waitFor();
    const answer = await page.evaluate(() => JSON.parse(localStorage.getItem('maths-academy.progress')).practice.questions[0].answer);
    await fraction.tap();
    await page.keyboard.type(String(answer * 2));
    await check.tap();
    await page.getByRole('status').filter({ hasText: 'Fill both parts of the fraction' }).waitFor();
    assert.match(await field.evaluate(element => element.value), /\\placeholder/);
    await field.focus();
    await page.keyboard.press('Tab');
    await keys.tap();
    await page.waitForFunction(() => window.mathVirtualKeyboard.visible);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), await page.evaluate(() => innerWidth));
    const two = page.locator('.MLK__keycap[data-keycap-value="2"]').first();
    await two.tap();
    const formats = [`\\frac{${answer * 2}}{2}`];
    if (/^\d$/.test(String(answer * 2))) formats.push(`\\frac${answer * 2}2`);
    await page.waitForFunction(values => values.includes(document.querySelector('math-field').value), formats);
    const latex = await field.evaluate(element => element.value);
    await page.reload();
    await field.waitFor();
    assert.equal(await field.evaluate(element => element.value), latex);
    await check.tap();
    await page.getByRole('status').filter({ hasText: 'Correct.' }).waitFor();
    await page.reload();
    await field.waitFor();
    assert.equal(await field.evaluate(element => element.value), latex);
    assert.ok(await field.evaluate(element => element.readOnly));
    await page.getByRole('button', { name: 'Next question' }).tap();
    await keys.waitFor();
    assert.equal(await field.evaluate(element => element.value), '');
    assert.equal(await field.evaluate(element => element.readOnly), false);
    assert.ok([...requests].some(url => url.startsWith(`${base}vendor/mathlive/fonts/`) && url.endsWith('.woff2')));
    assert.ok([...requests].every(url => new URL(url).origin === new URL(base).origin));
    assert.deepEqual(errors, []);
    console.log(`${name} (${device} simulation): fractions, keyboard, draft, marking and local assets passed`);
  } finally {
    await browser.close();
  }
}
