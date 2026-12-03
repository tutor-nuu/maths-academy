import assert from 'node:assert/strict';

const { chromium, devices } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.MATHS_ACADEMY_URL || 'http://127.0.0.1:8765/maths-academy/';
const browser = await chromium.launch({ channel: 'chrome' });

try {
  const page = await browser.newPage(devices['iPhone 13']);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));

  async function companion(character, mood) {
    const figure = page.locator(`.page-companion[data-character="${character}"]`);
    const picture = figure.locator('.companion-peek img');
    await picture.waitFor();
    await picture.evaluate(image => image.decode());
    const pose = mood === 'downcast' ? '-low' : mood === 'celebrate' ? '' : '-(rest|wave|stretch|curl|look)';
    assert.match(await picture.getAttribute('src'), new RegExp(`companion-${character}${pose}\\.webp$`));
    assert.equal(await page.locator('.page-companion').count(), 1);
    assert.equal(await figure.getAttribute('data-mood'), mood ?? null);
    return figure;
  }

  await page.goto(base);
  const homeCards = page.getByRole('region', { name: 'Subjects' });
  await homeCards.waitFor();
  assert.equal(await page.locator('main .card').count(), 2);
  assert.equal(await homeCards.getByRole('link').count(), 2);
  for (const [title, art, path] of [
    ['Algebra for Beginners (Core)', 'adventure-islands.webp', 'core'],
    ['Algebra (Extended)', 'adventure-gate.webp', 'extended'],
  ]) {
    const card = homeCards.getByRole('link', { name: title, exact: true });
    const image = card.locator('img');
    await image.evaluate(element => element.decode());
    assert.ok((await image.getAttribute('src')).endsWith(`/assets/${art}`));
    await card.tap();
    await page.getByRole('heading', { name: title, level: 2 }).waitFor();
    assert.equal(await page.getByLabel('Module').inputValue(), path);
    assert.equal(new URL(page.url()).hash, `#learn/${path}`);
    await page.goBack();
    await homeCards.waitFor();
  }
  assert.equal(await page.locator('.page-companion').count(), 0);
  for (const [route, character] of [['learn', 'otter'], ['learn/1', 'otter'], ['learn/2', 'gecko'], ['exercises', 'otter'], ['quiz', 'gecko'], ['progress', 'gecko'], ['login', 'otter']]) {
    await page.goto(`${base}#${route}`);
    await companion(character);
  }

  await page.goto(`${base}#learn/2`);
  await page.locator('.segment .companion-heading .page-companion').waitFor();
  await page.getByRole('button', { name: 'Start exercises' }).click();
  await companion('gecko');
  const expected = () => page.evaluate(() => {
    const { practice } = JSON.parse(localStorage.getItem('maths-academy.progress'));
    return practice.questions[practice.index].answer;
  });
  const answer = page.locator('math-field');
  const check = page.getByRole('button', { name: 'Check answer' });
  await answer.evaluate((field, value) => { field.value = value; }, String(await expected() + 1));
  await check.click();
  const support = await companion('gecko', 'downcast');
  assert.ok(await support.getByText('Let’s work it out together.').isVisible());
  assert.ok(await support.evaluate(figure => Boolean(figure.closest('form.card'))));
  assert.equal(await support.locator('.companion-peek img').evaluate(image => getComputedStyle(image).animationName), 'none');
  await page.getByRole('button', { name: 'Try a similar question' }).click();
  await companion('gecko');
  await answer.evaluate((field, value) => { field.value = value; }, String(await expected()));
  await check.click();
  const success = await companion('gecko', 'celebrate');
  assert.ok(await success.getByText('Nice work!').isVisible());
  assert.equal(await success.locator('.companion-peek img').evaluate(image => getComputedStyle(image).animationName), 'companion-hop');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await success.locator('.companion-peek img').evaluate(image => getComputedStyle(image).animationName), 'none');
  await page.reload();
  await companion('gecko', 'celebrate');
  await page.goto(`${base}#learn/1`);
  await page.getByRole('button', { name: 'Start exercises' }).click();
  await page.locator('math-field').waitFor();
  await page.locator('math-field').evaluate((field, value) => { field.value = value; }, String(await expected() + 1));
  await check.click();
  await companion('otter', 'downcast');
  const trigger = page.getByRole('button', { name: 'Choose companion' });
  await trigger.tap();
  const picker = page.getByRole('dialog', { name: 'Choose your companion' });
  await picker.waitFor();
  const otter = picker.getByRole('button', { name: 'Otter' });
  const gecko = picker.getByRole('button', { name: 'Gecko' });
  assert.equal(await otter.getAttribute('aria-pressed'), 'true');
  await gecko.tap();
  await picker.waitFor({ state: 'hidden' });
  await companion('gecko', 'downcast');
  assert.ok(await trigger.evaluate(button => button === document.activeElement));
  await page.reload();
  await companion('gecko', 'downcast');
  await page.goto(`${base}#learn/1`);
  await companion('gecko');
  await trigger.focus();
  await page.keyboard.press('Enter');
  assert.equal(await gecko.getAttribute('aria-pressed'), 'true');
  await page.keyboard.press('Escape');
  await picker.waitFor({ state: 'hidden' });
  await page.goto(`${base}#login`);
  await page.getByLabel('New nickname').fill('Second learner');
  await page.getByRole('button', { name: 'Create profile' }).tap();
  await page.waitForURL('**/#home');
  await page.goto(`${base}#login`);
  await companion('otter');
  await page.getByRole('button', { name: 'Log out to Guest' }).tap();
  await companion('gecko');
  await page.getByLabel('Saved profile').selectOption({ label: 'Second learner' });
  await page.getByRole('button', { name: 'Log in', exact: true }).tap();
  await page.waitForURL('**/#home');
  await page.reload();
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Login' }).tap();
  await page.getByRole('heading', { name: 'Using Second learner’s profile' }).waitFor();
  await page.getByRole('button', { name: 'Log out to Guest' }).tap();
  await companion('gecko');
  for (const [character, name] of [['otter', 'Otter'], ['gecko', 'Gecko']]) {
    await trigger.tap();
    await picker.getByRole('button', { name, exact: true }).tap();
    await picker.waitFor({ state: 'hidden' });
    await page.reload();
    const sources = [];
    const collect = async () => {
      const figure = await companion(character);
      sources.push(await figure.locator('.companion-peek img').getAttribute('src'));
    };
    await collect();
    for (const [route, heading] of [['learn', 'Explore lessons'], ['exercises', 'Exercises'], ['quiz', 'Quiz'], ['progress', 'Progress'], ['login', 'Login']]) {
      await page.goto(`${base}#${route}`);
      await page.getByRole('heading', { name: heading, level: 1, exact: true }).waitFor();
      await collect();
    }
    assert.equal(new Set(sources.slice(0, 5)).size, 5);
    assert.notEqual(sources[4], sources[5]);
  }
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
  assert.deepEqual(errors, []);
  console.log('Five idle poses per companion, page rotation, answer reactions, picker, and profile isolation passed.');
} finally {
  await browser.close();
}
