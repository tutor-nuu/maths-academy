import assert from 'node:assert/strict';
import { lessons } from '../syllabuses/algebra-beginners/intro.js';

const { chromium, devices } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.MATHS_ACADEMY_URL || 'http://127.0.0.1:8765/maths-academy/';
const browser = await chromium.launch({ channel: 'chrome' });

try {
  const page = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 320, height: 760 } });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const main = page.locator('main');
  const status = main.getByRole('status');
  const button = name => main.getByRole('button', { name, exact: true });
  const field = label => main.locator(`math-field[aria-label="${label}"]`);
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('maths-academy.progress')));
  const current = async mode => {
    const progress = await saved();
    const session = mode === 'quiz' ? progress.lessonQuizzes[9].session : progress.practice;
    return session.questions[session.index];
  };

  async function fill(label, value) {
    await field(label).evaluate((editor, input) => {
      editor.value = input;
      editor.dispatchEvent(new Event('input'));
    }, String(value));
  }

  async function enter(question, pair = question.answer) {
    if (question.grading?.type === 'number-pair') {
      await button('Maths keyboard for y').waitFor();
      await fill('Value of x', pair.x);
      await fill('Value of y', pair.y);
    } else {
      await button('Maths keyboard').waitFor();
      await fill('Final answer', question.answer);
    }
    await button('Check answer').tap();
  }

  async function correct(question, pair) {
    await enter(question, pair);
    await status.filter({ hasText: /^Correct\./ }).waitFor();
  }

  await page.goto(`${base}#learn/9/4`);
  await main.locator('.section-picker li').filter({ hasText: '7.4 Lesson quiz' }).getByText('Locked', { exact: true }).waitFor();
  await main.getByRole('heading', { name: '7.1 Read two clues and check a pair', exact: true }).waitFor();
  assert.ok(await main.getByText('Lesson 7 › 7.1', { exact: true }).isVisible());
  await button('Progress 0/4').tap();
  await main.getByRole('dialog', { name: 'Lesson 7 progress' }).getByRole('link', { name: '7.1 Read two clues and check a pair' }).waitFor();
  await button('Close progress').tap();
  const priorSections = Object.fromEntries([1, 2, 3, 4, 5, 6].flatMap(id => lessons[id].map(section => [`${id}/${section.topic}`, true])));
  await page.evaluate(segments => localStorage.setItem('maths-academy.progress', JSON.stringify({ version: 1, theme: 'light', segments })), priorSections);
  await page.reload();
  await main.getByRole('table', { name: 'Compare two possible pairs.' }).waitFor();
  await button('Check the difference').focus();
  await button('Check the difference').press('Enter');
  await main.getByText('6 − 3 = 3. The pair x = 6, y = 3 fits both clues.', { exact: true }).waitFor();
  await button('Start exercises').tap();
  await correct(await current());
  await button('Next question').tap();
  await correct(await current());
  await button('Finish section').tap();

  await button('Continue to 7.2').tap();
  await button('Replace y').tap();
  await main.getByText(/2x \+ 2 = 12/).first().waitFor();
  await button('Start exercises').tap();
  await main.getByRole('heading', { name: '7.2 Guided practice', exact: true }).waitFor();
  const initial = await current();
  await fill('Value of y', initial.answer.y);
  await page.reload();
  await button('Maths keyboard for y').waitFor();
  assert.equal(await field('Value of y').evaluate(editor => editor.value), String(initial.answer.y));
  await button('Check answer').tap();
  await status.filter({ hasText: 'Enter a value for x.' }).waitFor();
  assert.equal((await saved()).practice.attempts.length, 0);
  await fill('Value of x', initial.answer.x);
  await fill('Value of y', '');
  await button('Check answer').tap();
  await status.filter({ hasText: 'Enter a value for y.' }).waitFor();
  await enter(initial, { x: initial.answer.y, y: initial.answer.x });
  await status.filter({ hasText: /which value belongs to x/ }).waitFor();
  await button('Try a similar question').tap();
  const retry = await current();
  assert.equal(retry.family, initial.family);
  assert.notEqual(retry.prompt, initial.prompt);
  await enter(retry, { x: retry.answer.x, y: retry.answer.y + 1 });
  await status.filter({ hasText: 'Your x value is correct. Check y.' }).waitFor();
  await button('Try a similar question').tap();
  const correctRetry = await current();
  await correct(correctRetry, { x: `${correctRetry.answer.x}.0`, y: correctRetry.answer.y });
  await button('Next question').tap();
  assert.equal((await current()).family, 'substitute-story');
  await correct(await current());
  await button('Finish section').tap();

  await button('Continue to 7.3').tap();
  await button('Add both equations').tap();
  await main.getByText('2x = 12, so x = 6.', { exact: true }).waitFor();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
  await button('Start exercises').tap();
  await correct(await current());
  await button('Next question').tap();
  await correct(await current());
  await button('Finish section').tap();
  await main.locator('.section-complete').getByRole('link', { name: 'Take lesson quiz' }).tap();
  await main.getByRole('heading', { name: '7.4 Lesson quiz', exact: true }).waitFor();
  assert.equal(new URL(page.url()).hash, '#learn/9/4');
  await button('Start lesson quiz').tap();
  const questions = (await saved()).lessonQuizzes[9].session.questions;
  assert.deepEqual([0, 1, 2].map(topic => questions.filter(question => question.topic === topic).length), [2, 4, 4]);
  assert.ok(questions.some(question => question.family === 'substitute-story'));
  for (const [index, question] of questions.entries()) {
    if (index === 9) {
      await enter(question, { x: question.answer.x, y: question.answer.y + 1 });
      await status.filter({ hasText: 'Your x value is correct. Check y.' }).waitFor();
    } else await correct(question);
    await button(index === 9 ? 'See results' : 'Next question').tap();
  }
  await main.getByRole('heading', { name: 'You answered 9 of 10 correctly.' }).waitFor();
  await button('Start corrections').tap();
  await correct(questions.at(-1));
  await button('Finish corrections').tap();
  await page.reload();
  await main.getByText(/1 of 3 stars/).waitFor();
  assert.equal((await saved()).lessonQuizzes[9].history[0].score, 9);
  assert.equal((await saved()).segments['9/2'], true);
  assert.equal((await saved()).segments['7/2'], undefined);

  await page.goto(`${base}#learn/core`);
  await main.getByRole('heading', { name: 'Algebra for Beginners (Core)' }).waitFor();
  assert.deepEqual(await main.locator('.grid > li > small').allTextContents(), [1, 2, 3, 4, 5, 6, 7].map(number => `Lesson ${number}`));
  assert.equal(await main.getByText('✓ Complete', { exact: true }).count(), 7);
  await page.goto(`${base}#learn/extended`);
  await main.getByText('Core complete. Extended lessons are coming soon.', { exact: true }).waitFor();

  await page.goto(`${base}#quiz`);
  await main.getByRole('heading', { name: 'Quiz', exact: true, level: 1 }).waitFor();
  await main.getByLabel('Module', { exact: true }).selectOption('core');
  await main.getByRole('checkbox', { name: 'Include Introduction to Algebra', exact: true }).check();
  await main.getByRole('checkbox', { name: 'Include Linear Simultaneous Equations', exact: true }).check();
  await button('Start quiz').tap();
  await main.getByText('Question 1 of 10', { exact: true }).waitFor();
  for (let index = 0; index < 4; index++) {
    const { quiz } = await saved();
    const question = quiz.questions[quiz.index];
    if (question.options) {
      await button('Maths keyboard').waitFor();
      await main.getByLabel('Answer choices').selectOption(question.answer);
      await button('Check answer').tap();
      await status.filter({ hasText: /^Correct\./ }).waitFor();
    } else await correct(question);
    await button('Next question').tap();
  }
  const mixed = await saved();
  assert.equal(mixed.quiz.attempts[3].secondAnswer, String(mixed.quiz.questions[3].answer.y));
  assert.equal(mixed.lessonQuizzes[9].history[0].score, 9);
  assert.deepEqual(errors, []);
  console.log('Lesson 7 numbering, paired answers, lesson and custom quizzes, saved progress and Core completion passed.');
} finally {
  await browser.close();
}
