import assert from 'node:assert/strict';

const { chromium, devices } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.MATHS_ACADEMY_URL || 'http://127.0.0.1:8765/maths-academy/';
const browser = await chromium.launch({ channel: 'chrome' });

try {
  const page = await browser.newPage(devices['iPhone 13']);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const main = page.locator('main');
  const button = name => main.getByRole('button', { name, exact: true });
  const navigateFromHeader = async name => {
    await page.getByRole('button', { name: 'Navigation menu', exact: true }).tap();
    await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name, exact: true }).tap();
  };
  const progress = () => page.evaluate(() => JSON.parse(localStorage.getItem('maths-academy.progress')));
  const quiz = async (id = 1) => (await progress()).lessonQuizzes[id];
  const stars = count => main.getByText(new RegExp(`${count} of 3 stars$`)).waitFor();

  async function answer(session, correct) {
    const question = session.questions[session.index];
    const field = main.locator('math-field');
    await button('Maths keyboard').waitFor();
    if (question.options) {
      const value = correct ? question.answer : question.options.find(option => option !== question.answer);
      await main.getByLabel('Answer choices').selectOption(value);
    } else {
      const value = correct ? question.answer : Number(question.answer) + 1;
      await field.evaluate((editor, answerValue) => { editor.value = answerValue; }, String(value));
    }
    await button('Check answer').tap();
    await main.getByRole('status').filter({ hasText: correct ? /^Correct\./ : /^Here’s how to work it out\./ }).waitFor();
  }

  async function takeQuiz(missed = 0, lesson = 1) {
    for (let index = 0; index < 10; index++) {
      const { session } = await quiz(lesson);
      assert.equal(session.questions.length, 10);
      assert.ok(session.questions.every(question => question.lesson === lesson));
      await answer(session, index >= missed);
      await button(index === 9 ? 'See results' : 'Next question').tap();
    }
    await main.getByRole('heading', { name: `You answered ${10 - missed} of 10 correctly.` }).waitFor();
  }

  await page.goto(`${base}#learn/1/4`);
  const quizRow = main.locator('.section-picker li').filter({ hasText: '1.4 Lesson quiz' });
  await quizRow.getByText('Locked', { exact: true }).waitFor();
  assert.equal(await quizRow.getByRole('link').count(), 0);
  assert.equal(await button('Start lesson quiz').count(), 0);
  await page.goto(`${base}#quiz/1`);
  await main.getByRole('heading', { name: 'Quiz', exact: true }).waitFor();
  await page.evaluate(() => localStorage.setItem('maths-academy.progress', JSON.stringify({
    version: 1, theme: 'light', segments: { '1/0': true, '1/1': true, '1/2': true },
  })));
  await page.reload();
  await main.getByRole('heading', { name: '1.4 Lesson quiz', level: 1 }).waitFor();
  assert.equal(new URL(page.url()).hash, '#learn/1/4');
  assert.equal(await quizRow.getByRole('link', { name: '1.4 Lesson quiz' }).getAttribute('aria-current'), 'step');
  await button('Progress 3/4').tap();
  await main.getByRole('dialog').getByRole('link', { name: '1.4 Lesson quiz' }).waitFor();
  await button('Close progress').tap();
  await button('Start lesson quiz').tap();
  await takeQuiz(2);
  await stars(0);
  const initialHistory = (await quiz()).history;
  assert.equal(initialHistory.length, 1);
  assert.equal(initialHistory[0].score, 8);
  assert.equal(initialHistory[0].total, 10);
  assert.ok(Number.isFinite(Date.parse(initialHistory[0].completedAt)));
  await main.getByText('Quiz history · 1 attempt', { exact: true }).tap();
  await main.getByText('8/10', { exact: true }).waitFor();
  await button('Start corrections').tap();
  let review = (await quiz()).session.review;
  await main.getByText('Correction 1 of 2', { exact: true }).waitFor();
  await main.getByText(review.questions[0].hint, { exact: true }).waitFor();
  await button('Show worked solution').tap();
  await main.getByRole('status').filter({ hasText: review.questions[0].solution }).waitFor();
  await answer(review, false);
  await button('Try again').tap();
  await answer((await quiz()).session.review, true);
  await button('Next correction').tap();
  await page.reload();
  await main.getByText('Correction 2 of 2', { exact: true }).waitFor();
  await answer((await quiz()).session.review, true);
  await button('Finish corrections').tap();
  await stars(1);
  await button('Progress 4/4').waitFor();
  await quizRow.getByText('Complete', { exact: true }).waitFor();
  assert.equal((await quiz()).session.attempts.filter(attempt => attempt.correct).length, 8);
  assert.deepEqual((await quiz()).history, initialHistory);

  for (const count of [2, 3, 3]) {
    await button('Redo quiz').tap();
    await takeQuiz();
    await stars(count);
    await page.reload();
    await stars(count);
  }
  await navigateFromHeader('Progress');
  await stars(3);
  const history = main.locator('.quiz-history');
  await history.getByText('Quiz history · 4 attempts', { exact: true }).tap();
  assert.deepEqual(await history.locator('strong').allTextContents(), ['10/10', '10/10', '10/10', '8/10']);
  assert.equal(await main.locator('.progress-lessons li').filter({ hasText: 'Algebraic Operations' }).locator('.lesson-stars').count(), 0);
  for (const menu of ['Learn', 'Exercises', 'Quiz']) {
    await navigateFromHeader(menu);
    await main.getByRole('heading', { name: menu === 'Learn' ? 'Explore lessons' : menu, level: 1 }).waitFor();
    await main.getByLabel('Module', { exact: true }).selectOption('core');
    const cards = main.locator('.grid > li');
    await cards.filter({ hasText: 'Introduction to Algebra' }).getByText(/3 of 3 stars$/).waitFor();
    assert.equal(await cards.filter({ hasText: 'Algebraic Operations' }).locator('.lesson-stars').count(), 0);
  }
  await page.goto(`${base}#learn/core`);
  await button('Redo quiz').tap();
  await main.getByText('Question 1 of 10', { exact: true }).waitFor();
  assert.equal((await quiz()).stars, 3);
  assert.equal((await quiz()).session.attempts.length, 0);
  assert.equal((await quiz()).history.length, 4);

  await page.goto(`${base}#learn/2/1`);
  await button('Start exercises').tap();
  const firstPractice = (await progress()).practice;
  assert.deepEqual(firstPractice.questions.map(question => question.family), ['add-negative', 'subtract-negative']);
  const incorrect = firstPractice.questions[0];
  await main.locator('math-field').evaluate((editor, value) => { editor.value = value; }, String(incorrect.answer + 1));
  await button('Check answer').tap();
  await main.getByRole('status').filter({ hasText: incorrect.hint }).waitFor();
  await button('Show worked solution').tap();
  await main.getByRole('status').filter({ hasText: incorrect.solution }).waitFor();
  await button('Try a similar question').tap();
  const retry = (await progress()).practice;
  assert.equal(retry.questions[retry.index].family, incorrect.family);
  assert.notEqual(retry.questions[retry.index].prompt, incorrect.prompt);
  await answer(retry, true);
  await button('Next question').tap();
  await answer((await progress()).practice, true);
  await button('Finish section').tap();
  await button('Continue to 2.2').tap();
  await button('Start exercises').tap();
  const secondPractice = (await progress()).practice;
  assert.deepEqual(secondPractice.questions.map(question => question.family), ['signs', 'brackets']);
  await answer(secondPractice, true);
  await button('Next question').tap();
  await answer((await progress()).practice, true);
  await button('Finish section').tap();
  await main.locator('.section-complete').getByRole('link', { name: 'Take lesson quiz' }).tap();
  await main.getByRole('heading', { name: '2.3 Lesson quiz', level: 1 }).waitFor();
  await button('Start lesson quiz').tap();
  await takeQuiz(0, 2);
  await stars(2);
  assert.deepEqual((await quiz(2)).history.map(entry => entry.score), [10]);
  assert.equal((await quiz()).stars, 3);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
  assert.deepEqual(errors, []);
  console.log('Lesson quiz, corrections, saved attempt history, lesson card stars, and three-star cap passed.');
} finally {
  await browser.close();
}
