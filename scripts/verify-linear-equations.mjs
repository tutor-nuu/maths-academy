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
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('maths-academy.progress')));
  const field = main.locator('math-field');
  const status = main.getByRole('status');

  async function answer(question, value = question.answer, correct = true) {
    await button('Maths keyboard').waitFor();
    const latex = String(value).replace(/^(-?\d+)\/(\d+)$/, '\\frac{$1}{$2}');
    await field.evaluate((editor, input) => { editor.value = input; }, latex);
    await button('Check answer').tap();
    await status.filter({ hasText: correct ? /^Correct\./ : /^Here’s how to work it out\./ }).waitFor();
  }

  async function finishPractice(firstValue) {
    await button('Start exercises').tap();
    const { practice } = await saved();
    const first = practice.questions[0];
    await answer(first, firstValue ? firstValue(first.answer) : first.answer);
    await button('Next question').tap();
    await answer((await saved()).practice.questions[1]);
    await button('Finish section').tap();
  }

  await page.goto(`${base}#learn/6/6`);
  await main.locator('.section-picker li').filter({ hasText: '6.6 Lesson quiz' }).getByText('Locked', { exact: true }).waitFor();
  await main.getByRole('list', { name: 'Left side', exact: true }).waitFor();
  const undo = button('Undo addition');
  await undo.focus();
  await undo.press('Enter');
  await main.locator('.worked-example-step').getByText('x = 5.', { exact: true }).waitFor();
  await finishPractice();

  await button('Continue to 6.2').tap();
  await main.locator('.lesson-strips').getByText('11 cards total', { exact: true }).waitFor();
  await button('Share equally').tap();
  await main.locator('.worked-example-step').getByText(/x = 4.*2 × 4 \+ 3 = 11/).waitFor();
  await finishPractice();

  await button('Continue to 6.3').tap();
  await main.locator('.worked-example-step').getByText(/2\(x \+ 3\) = 2x \+ 6/).waitFor();
  await finishPractice();

  await button('Continue to 6.4').tap();
  await button('Remove the same x terms').tap();
  await main.locator('.worked-example-step').getByText('2x + 2 = 10.', { exact: true }).waitFor();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
  await finishPractice();

  await button('Continue to 6.5').tap();
  await main.getByRole('img', { name: '1 of 2 equal parts' }).waitFor();
  await main.getByRole('img', { name: '2 of 4 equal parts' }).waitFor();
  await button('Divide fractions').tap();
  await main.locator('.worked-example-step').getByText(/½ ÷ ¼.*= 2/).waitFor();
  await finishPractice(value => {
    const [top, bottom = 1] = value.split('/').map(Number);
    return `${2 * top}/${2 * bottom}`;
  });

  await main.locator('.section-complete').getByRole('link', { name: 'Take lesson quiz' }).tap();
  await main.getByRole('heading', { name: '6.6 Lesson quiz', exact: true }).waitFor();
  await button('Start lesson quiz').tap();
  const questions = (await saved()).lessonQuizzes[6].session.questions;
  assert.deepEqual([0, 1, 2, 3, 4].map(topic => questions.filter(question => question.topic === topic).length), [2, 2, 2, 2, 2]);
  assert.ok(questions.some(question => question.family === 'linear-packs'));
  for (const [index, question] of questions.entries()) {
    if (index === 9) await answer(question, '0', false);
    else await answer(question);
    await button(index === 9 ? 'See results' : 'Next question').tap();
  }
  await main.getByRole('heading', { name: 'You answered 9 of 10 correctly.', exact: true }).waitFor();
  await main.getByText(/0 of 3 stars/).waitFor();
  await button('Start corrections').tap();
  await answer(questions.at(-1));
  await button('Finish corrections').tap();
  await page.reload();
  await main.getByText(/1 of 3 stars/).waitFor();
  assert.equal((await saved()).lessonQuizzes[6].history[0].score, 9);
  assert.deepEqual(errors, []);
  console.log('Lesson 6 balance, word problem, equation solving, exact fraction entry, quiz corrections and saved score passed.');
} finally {
  await browser.close();
}
