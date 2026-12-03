import assert from 'node:assert/strict';

const { chromium, devices } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.MATHS_ACADEMY_URL || 'http://127.0.0.1:8765/maths-academy/';
const browser = await chromium.launch({ channel: 'chrome' });

try {
  for (const [theme, options] of [
    ['light', { viewport: { width: 1200, height: 820 } }],
    ['dark', { ...devices['iPhone 13'], viewport: { width: 320, height: 700 } }],
  ]) {
    const page = await browser.newPage(options);
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(theme => localStorage.setItem('maths-academy.progress', JSON.stringify({ version: 1, theme })), theme);
    await page.goto(base);
    const app = page.locator('main');
    await app.getByRole('region', { name: 'Subjects' }).waitFor();
    const header = page.getByRole('banner');
    const login = header.getByRole('link', { name: 'Login', exact: true });
    const launcher = header.getByRole('button', { name: 'Navigation menu', exact: true });
    const menu = page.locator('#site-menu');
    assert.ok((await login.boundingBox()).x < (await launcher.boundingBox()).x);
    assert.ok((await launcher.boundingBox()).x < (await header.locator('.brand').boundingBox()).x);
    assert.equal(await launcher.locator('.site-menu-dots > span').count(), 9);
    assert.equal(await launcher.getAttribute('aria-expanded'), 'false');
    assert.ok(await menu.isHidden());

    await launcher.focus();
    await launcher.press('Enter');
    await menu.waitFor();
    assert.deepEqual(await menu.getByRole('link').allTextContents(), ['Home', 'Learn', 'Exercises', 'Quiz', 'Progress']);
    assert.equal(await launcher.getAttribute('aria-expanded'), 'true');
    assert.equal(await menu.getByRole('link', { name: 'Home' }).getAttribute('aria-current'), 'page');
    const panel = await menu.boundingBox();
    assert.ok(panel.x >= 0 && panel.x + panel.width <= options.viewport.width);
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Home');
    await page.keyboard.press('Escape');
    assert.ok(await menu.isHidden());
    assert.equal(await launcher.evaluate(button => document.activeElement === button), true);

    await launcher.click();
    await menu.getByRole('link', { name: 'Learn', exact: true }).click();
    await app.getByRole('heading', { name: 'Explore lessons' }).waitFor();
    assert.ok(await menu.isHidden());
    await launcher.click();
    assert.equal(await menu.getByRole('link', { name: 'Learn' }).getAttribute('aria-current'), 'page');
    await page.mouse.click(options.viewport.width - 5, options.viewport.height - 5);
    await menu.waitFor({ state: 'hidden' });
    await login.click();
    await app.getByRole('heading', { name: 'Login', level: 1 }).waitFor();
    assert.equal(await login.getAttribute('aria-current'), 'page');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), options.viewport.width);
    assert.deepEqual(errors, []);
    await page.close();
  }
  console.log('Top-left Login and nine-dot navigation passed on desktop and a 320 px phone.');
} finally {
  await browser.close();
}
