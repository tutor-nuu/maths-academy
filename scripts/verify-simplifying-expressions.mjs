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
  const progress = () => page.evaluate(() => JSON.parse(localStorage.getItem('maths-academy.progress')));
  const current = async mode => {
    const saved = await progress();
    const session = mode === 'quiz' ? saved.lessonQuizzes[3].session : saved.practice;
    return session.questions[session.index];
  };
  const fillMath = value => editor.evaluate((field, latex) => { field.value = latex; }, value.replaceAll('²', '^2'));

  async function submit() {
    await button('Check answer').tap();
    await main.getByRole('status').filter({ hasText: /^Correct\./ }).waitFor();
  }

  async function answer(question, override) {
    await button('Maths keyboard').waitFor();
    if (question.options) await main.getByLabel('Answer choices').selectOption(question.answer);
    else await fillMath(override ?? question.answer);
    await submit();
  }

  await page.goto(`${base}#learn/3/4`);
  const quizRow = main.locator('.section-picker li').filter({ hasText: '3.4 Lesson quiz' });
  await quizRow.getByText('Locked', { exact: true }).waitFor();
  const expression = main.locator('.lesson-expression');
  const firstTerm = expression.getByRole('button', { name: '3x: Like terms', exact: true });
  await firstTerm.focus();
  await firstTerm.press('Enter');
  await main.locator('.lesson-caption').getByText(/same letter raised to the same power/).waitFor();
  assert.deepEqual(await main.getByRole('list', { name: 'x terms' }).getByRole('listitem').allTextContents(), ['x', 'x', 'x', '−x']);
  await button('Different powers').tap();
  await expression.getByRole('button', { name: 'x²: Different powers' }).waitFor();

  await button('Start exercises').tap();
  await answer(await current());
  await button('Next question').tap();
  await answer(await current());
  await button('Finish section').tap();
  await button('Continue to 3.2').tap();
  await button('Keep the constant').tap();
  await main.locator('.worked-example-step').getByText('3x + 2 − x = 2x + 2.', { exact: true }).waitFor();

  await button('Start exercises').tap();
  const uncollected = await current();
  await fillMath(uncollected.prompt.split(': ')[1].slice(0, -1));
  await button('Check answer').tap();
  await main.getByRole('status').filter({ hasText: /^Your expression has the same value/ }).waitFor();
  assert.equal((await progress()).practice.attempts[0].correct, false);
  await button('Try a similar question').tap();
  const retry = await current();
  assert.equal(retry.family, uncollected.family);
  await answer(retry, retry.answer.split(' + ').reverse().join(' + '));
  await button('Next question').tap();
  await answer(await current());
  await button('Finish section').tap();

  await button('Continue to 3.3').tap();
  await button('Compare with addition').tap();
  await main.locator('.worked-example-step').getByText(/5x.*6x²/).waitFor();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
  await button('Start exercises').tap();
  const squared = await current();
  await fillMath(squared.answer.replace('²', ''));
  await editor.evaluate(field => field.executeCommand('moveToMathfieldEnd'));
  await button('Square the previous term').tap();
  await submit();
  await button('Next question').tap();
  await answer(await current());
  await button('Finish section').tap();

  await main.locator('.section-complete').getByRole('link', { name: 'Take lesson quiz' }).tap();
  await main.getByRole('heading', { name: '3.4 Lesson quiz', exact: true }).waitFor();
  await button('Start lesson quiz').tap();
  for (let index = 0; index < 10; index++) {
    const question = await current('quiz');
    assert.equal(question.lesson, 3);
    await answer(question);
    await button(index === 9 ? 'See results' : 'Next question').tap();
  }
  await main.getByRole('heading', { name: 'You answered 10 of 10 correctly.', exact: true }).waitFor();
  await page.reload();
  await main.getByText(/2 of 3 stars$/).waitFor();
  assert.equal((await progress()).lessonQuizzes[3].history[0].score, 10);
  assert.deepEqual(errors, []);
  console.log('Lesson 3 callouts, symbolic answers, same-skill retries, square shortcut, quiz and saved results passed.');
} finally {
  await browser.close();
}
