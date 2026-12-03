import assert from 'node:assert/strict';

const { chromium, devices } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.MATHS_ACADEMY_URL || 'http://127.0.0.1:8765/maths-academy/';
const browser = await chromium.launch({ channel: 'chrome' });

try {
  const page = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 320, height: 760 } });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const main = page.locator('main');
  const button = name => main.getByRole('button', { name, exact: true });
  const editor = main.locator('math-field');
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('maths-academy.progress')));
  const current = async lesson => {
    const progress = await saved();
    const session = lesson ? progress.lessonQuizzes[lesson].session : progress.practice;
    return session.questions[session.index];
  };
  const fill = value => editor.evaluate((field, latex) => { field.value = latex; }, String(value).replaceAll('²', '^2'));

  async function answer(question, value = question.answer) {
    await button('Maths keyboard').waitFor();
    if (question.options) await main.getByLabel('Answer choices').selectOption(value);
    else await fill(value);
    await button('Check answer').tap();
    await main.getByRole('status').filter({ hasText: /^Correct\./ }).waitFor();
  }

  async function finishPractice() {
    await button('Start exercises').tap();
    await answer(await current());
    await button('Next question').tap();
    await answer(await current());
    await button('Finish section').tap();
  }

  async function finishQuiz(lesson, quota) {
    await main.locator('.section-complete').getByRole('link', { name: 'Take lesson quiz' }).tap();
    await main.getByRole('heading', { name: `${lesson}.4 Lesson quiz`, exact: true }).waitFor();
    await button('Start lesson quiz').tap();
    const questions = (await saved()).lessonQuizzes[lesson].session.questions;
    assert.deepEqual(quota, quota.map((_, topic) => questions.filter(question => question.lesson === lesson && question.topic === topic).length));
    for (let index = 0; index < 10; index++) {
      await answer(await current(lesson));
      await button(index === 9 ? 'See results' : 'Next question').tap();
    }
    await main.getByRole('heading', { name: 'You answered 10 of 10 correctly.', exact: true }).waitFor();
    await page.reload();
    await main.getByText(/2 of 3 stars$/).waitFor();
    assert.equal((await saved()).lessonQuizzes[lesson].history[0].score, 10);
  }

  await page.goto(`${base}#learn/4/1`);
  await main.getByRole('list', { name: 'Group 3' }).waitFor();
  await main.locator('.lesson-expression').getByRole('button', { name: '2: Multiply the 2' }).tap();
  await main.locator('.worked-example-step').getByText(/3x \+ 6/).waitFor();
  await button('Start exercises').tap();
  const first = await current();
  await button('Maths keyboard').waitFor();
  await fill(first.prompt.split(': ')[1].slice(0, -1));
  await button('Check answer').tap();
  await main.getByRole('status').filter({ hasText: /same value.*Finish expanding/ }).waitFor();
  assert.equal((await saved()).practice.attempts[0].correct, false);
  await button('Try a similar question').tap();
  const replacement = await current();
  assert.equal(replacement.family, first.family);
  await answer(replacement, replacement.answer.split(' + ').reverse().join(' + '));
  await button('Next question').tap();
  await answer(await current());
  await button('Finish section').tap();

  await button('Continue to 4.2').tap();
  await main.locator('.lesson-controls').getByRole('button', { name: 'Multiply the second term' }).tap();
  await main.locator('.worked-example-step').getByText(/−2x \+ 6/).waitFor();
  await finishPractice();

  await button('Continue to 4.3').tap();
  const grid = main.getByRole('table', { name: 'Multiply a row term by a column term.' });
  await grid.waitFor();
  assert.equal(await grid.getByRole('button').count(), 4);
  const cell = grid.getByRole('button', { name: '2 times 3 equals 6', exact: true });
  await cell.focus();
  await cell.press('Enter');
  assert.equal(await cell.getAttribute('aria-pressed'), 'true');
  await button('Collect the middle terms').tap();
  await main.locator('.worked-example-step').getByText(/x² \+ 5x \+ 6/).waitFor();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
  await finishPractice();
  await finishQuiz(4, [4, 3, 3]);

  await page.goto(`${base}#learn/5/1`);
  await main.getByRole('list', { name: 'Factors of 12' }).waitFor();
  await button('Find the shared numbers').tap();
  await main.locator('.lesson-caption').getByText(/both lists/).waitFor();
  await finishPractice();

  await button('Continue to 5.2').tap();
  await button('Expand to check').tap();
  await main.locator('.worked-example-step').getByText(/12x \+ 18/).waitFor();
  await button('Start exercises').tap();
  const unfactored = await current();
  await button('Maths keyboard').waitFor();
  await fill(unfactored.prompt.split(': ')[1].slice(0, -1));
  await button('Check answer').tap();
  await main.getByRole('status').filter({ hasText: /same value.*greatest common factor/ }).waitFor();
  assert.equal((await saved()).practice.attempts[0].formIssue, 'needs-factoring');
  await button('Try a similar question').tap();
  const factorised = await current();
  const [, factor, inside] = factorised.answer.match(/^(\d+)\((.+)\)$/);
  await answer(factorised, `(${inside.split(' + ').reverse().join(' + ')})*${factor}`);
  await button('Next question').tap();
  await answer(await current());
  await button('Finish section').tap();

  await button('Continue to 5.3').tap();
  await button('Write 4x outside').tap();
  await main.locator('.worked-example-step').getByText(/4x²/).waitFor();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
  await finishPractice();
  await finishQuiz(5, [2, 4, 4]);
  assert.equal((await saved()).lessonQuizzes[4].stars, 2);
  assert.deepEqual(errors, []);
  console.log('Lessons 4–5 expansion, greatest-common-factor form, keyboard-accessible grid, and both saved quizzes passed.');
} finally {
  await browser.close();
}
