import assert from 'node:assert/strict';

const { chromium, devices } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.MATHS_ACADEMY_URL || 'http://127.0.0.1:8765/maths-academy/';
const browser = await chromium.launch({ channel: 'chrome' });

try {
  const page = await browser.newPage(devices['iPhone 13']);
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const main = page.locator('main');
  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  const navigateFromHeader = async name => {
    await page.getByRole('button', { name: 'Navigation menu', exact: true }).tap();
    await nav.getByRole('link', { name, exact: true }).tap();
  };
  const go = async name => {
    await navigateFromHeader(name);
    await main.getByRole('heading', { name: name === 'Learn' ? 'Explore lessons' : name, level: 1, exact: true }).waitFor();
    await main.getByLabel('Module', { exact: true }).waitFor();
  };
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('maths-academy.progress')));
  const startQuiz = main.getByRole('button', { name: 'Start quiz', exact: true });
  const module = main.getByLabel('Module', { exact: true });
  const introCard = main.locator('.grid > li').filter({ has: page.getByRole('heading', { name: 'Introduction to Algebra' }) });
  const progressRow = title => main.locator('.progress-lessons li').filter({ hasText: title });

  async function answer(key) {
    const session = (await saved())[key];
    const question = session.questions[session.index];
    const field = main.locator('math-field');
    await main.getByRole('button', { name: 'Maths keyboard', exact: true }).waitFor();
    if (question.options) await main.getByLabel('Answer choices').selectOption(question.answer);
    else await field.evaluate((editor, value) => { editor.value = value; }, String(question.answer));
    await main.getByRole('button', { name: 'Check answer' }).tap();
    await main.getByRole('status').filter({ hasText: /^Correct\./ }).waitFor();
  }

  await page.goto(base);
  await page.getByRole('region', { name: 'Subjects' }).waitFor();
  for (const [menu, title] of [['Learn', 'Explore lessons'], ['Exercises', 'Exercises'], ['Quiz', 'Quiz']]) {
    await go(menu);
    await main.getByRole('heading', { name: title, level: 1, exact: true }).waitFor();
    assert.equal(await module.inputValue(), '');
    assert.equal(await main.locator('.grid > li').count(), 0);
    await module.selectOption('core');
    assert.equal(await main.locator('.grid > li').count(), 7);
    assert.equal(await main.getByText('Coming soon', { exact: true }).count(), 1);
    await module.selectOption('extended');
    assert.equal(await main.locator('.grid > li').count(), 6);
    assert.equal(await main.getByText('Coming soon', { exact: true }).count(), 6);
    assert.ok(await main.getByText(/Finish Core before starting Extended/).isVisible());
  }
  assert.ok(await startQuiz.isDisabled());

  await page.goto(`${base}#learn/8`);
  await main.getByRole('heading', { name: 'Algebra (Extended)', level: 2 }).waitFor();
  assert.equal(await module.inputValue(), 'extended');
  assert.equal(await main.locator('.grid > li').count(), 6);
  assert.equal(await main.locator('.grid > li').first().getByRole('heading').textContent(), 'Quick Core Revision');
  assert.equal(await main.getByRole('link', { name: 'Open lesson' }).count(), 0);

  await navigateFromHeader('Progress');
  await main.getByText('Open a lesson to start tracking your progress.').waitFor();
  assert.equal(await main.locator('.progress-module').count(), 0);

  await go('Exercises');
  await module.selectOption('core');
  await main.getByRole('link', { name: 'Choose section', exact: true }).first().tap();
  await main.getByText('Locked', { exact: true }).first().waitFor();
  assert.equal(await main.getByText('Locked', { exact: true }).count(), 2);
  await main.getByRole('button', { name: /^Start exercises: 1\.1/ }).tap();
  await main.getByText('0 of 2 correct', { exact: true }).waitFor();
  await answer('practice');
  await navigateFromHeader('Progress');
  await progressRow('Introduction to Algebra').getByText('In progress', { exact: true }).waitFor();
  assert.equal(await main.locator('.progress-module').count(), 1);
  assert.ok(await main.getByRole('heading', { name: 'Algebra for Beginners (Core)' }).isVisible());
  assert.ok(await progressRow('Algebraic Operations').getByText('Not started', { exact: true }).isVisible());
  assert.ok(await progressRow('Simplifying Expressions').getByText('Not started', { exact: true }).isVisible());
  assert.ok(await progressRow('Expanding Brackets').getByText('Not started', { exact: true }).isVisible());
  assert.ok(await progressRow('Factorisation').getByText('Not started', { exact: true }).isVisible());
  assert.ok(await progressRow('Linear Equations').getByText('Not started', { exact: true }).isVisible());
  assert.ok(await progressRow('Linear Simultaneous Equations').getByText('Coming soon', { exact: true }).isVisible());
  await go('Exercises');
  await main.getByRole('button', { name: /^Resume exercises · 1\.1/ }).tap();
  await main.getByRole('button', { name: 'Next question', exact: true }).tap();
  await answer('practice');
  const answerCharacter = await main.locator('.page-companion .companion-peek img').boundingBox();
  await main.getByRole('button', { name: 'Finish section' }).tap();
  await main.getByRole('heading', { name: 'Section complete!' }).waitFor();
  const celebration = main.locator('.section-complete .page-companion[data-mood="celebrate"]');
  const character = celebration.locator('.companion-peek img');
  await character.evaluate(image => image.decode());
  assert.match(await character.getAttribute('src'), /companion-otter\.webp$/);
  assert.ok((await character.boundingBox()).height > answerCharacter.height * 1.5);
  assert.equal(await main.locator('.page-companion').count(), 1);
  assert.ok(await celebration.getByText('You did it! Great work finishing this section.').isVisible());
  assert.equal(await character.evaluate(image => getComputedStyle(image).animationName), 'companion-hop');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await character.evaluate(image => getComputedStyle(image).animationName), 'none');
  await page.emulateMedia({ reducedMotion: null });
  await go('Learn');
  await module.selectOption('core');
  assert.equal(await introCard.getByText('✓ Complete', { exact: true }).count(), 0);
  await main.getByRole('link', { name: 'Open lesson', exact: true }).first().tap();
  await main.getByRole('heading', { name: '1.2 Read an equation' }).waitFor();
  await main.getByRole('button', { name: 'Start exercises' }).tap();
  await main.getByRole('heading', { name: '1.2 Guided practice' }).waitFor();
  assert.equal((await saved()).practice.topic, 2);
  await answer('practice');
  await main.getByRole('button', { name: 'Next question', exact: true }).tap();
  await answer('practice');
  await main.getByRole('button', { name: 'Finish section' }).tap();
  await main.getByRole('button', { name: 'Continue to 1.3' }).tap();
  await main.getByRole('heading', { name: '1.3 Write and evaluate expressions' }).waitFor();
  assert.equal((await saved()).segments['1/2'], true);
  assert.equal((await saved()).segments['1/1'], undefined);
  await main.locator('.section-picker').getByRole('link', { name: '1.1 Read an expression' }).tap();
  await main.getByRole('heading', { name: '1.1 Read an expression' }).waitFor();
  await main.locator('.section-picker').getByRole('link', { name: '1.3 Write and evaluate expressions' }).tap();
  await main.getByRole('button', { name: 'Start exercises' }).tap();
  await answer('practice');
  await main.getByRole('button', { name: 'Next question', exact: true }).tap();
  await answer('practice');
  await main.getByRole('button', { name: 'Finish section' }).tap();
  await main.getByRole('heading', { name: 'Lesson complete!' }).waitFor();
  assert.equal(new URL(page.url()).hash, '#learn/core');
  assert.equal(await module.inputValue(), 'core');
  assert.ok(await main.locator('.section-complete .page-companion[data-mood="celebrate"]').isVisible());
  assert.equal(await main.locator('.section-complete').getByRole('link', { name: 'Take lesson quiz' }).getAttribute('href'), '#learn/1/4');
  assert.ok(await introCard.getByText('✓ Complete', { exact: true }).isVisible());
  assert.equal(await main.getByText('✓ Complete', { exact: true }).count(), 1);
  await page.reload();
  await introCard.getByText('✓ Complete', { exact: true }).waitFor();
  assert.equal(await module.inputValue(), 'core');
  await navigateFromHeader('Progress');
  await progressRow('Introduction to Algebra').getByText('✓ Complete', { exact: true }).waitFor();
  await progressRow('Algebraic Operations').getByRole('link').tap();
  await main.getByRole('heading', { name: '2.1 Move on a number line' }).waitFor();
  await navigateFromHeader('Progress');
  await progressRow('Algebraic Operations').getByText('In progress', { exact: true }).waitFor();
  await page.reload();
  await progressRow('Algebraic Operations').getByText('In progress', { exact: true }).waitFor();
  await progressRow('Introduction to Algebra').getByRole('link', { name: 'Introduction to Algebra' }).tap();
  await main.getByRole('heading', { name: '1.1 Read an expression' }).waitFor();

  await go('Quiz');
  await module.selectOption('core');
  await main.getByRole('checkbox', { name: 'Include Algebraic Operations' }).check();
  await module.selectOption('extended');
  assert.ok(await main.getByText('1 lesson selected', { exact: true }).isVisible());
  await module.selectOption('core');
  assert.ok(await main.getByRole('checkbox', { name: 'Include Algebraic Operations' }).isChecked());
  await startQuiz.tap();
  await main.getByText('Question 1 of 10', { exact: true }).waitFor();
  const original = (await saved()).quiz;
  assert.ok(original.questions.every(question => question.lesson === 2));
  await answer('quiz');
  await main.getByRole('button', { name: 'Next question', exact: true }).tap();
  await go('Quiz');
  await module.selectOption('core');
  await main.getByRole('checkbox', { name: 'Include Introduction to Algebra' }).check();
  page.once('dialog', dialog => dialog.dismiss());
  await startQuiz.tap();
  assert.equal((await saved()).quiz.seed, original.seed);
  await main.getByRole('button', { name: 'Resume quiz' }).tap();
  await main.getByText('Question 2 of 10', { exact: true }).waitFor();
  await page.reload();
  await main.getByText('Question 2 of 10', { exact: true }).waitFor();

  await go('Quiz');
  await module.selectOption('core');
  await main.getByRole('checkbox', { name: 'Include Introduction to Algebra' }).check();
  await main.getByRole('checkbox', { name: 'Include Algebraic Operations' }).check();
  page.once('dialog', dialog => dialog.accept());
  await startQuiz.tap();
  await main.getByText('Question 1 of 10', { exact: true }).waitFor();
  for (const id of [1, 2]) assert.equal((await saved()).quiz.questions.filter(question => question.lesson === id).length, 5);
  for (let index = 0; index < 10; index++) {
    await answer('quiz');
    await main.getByRole('button', { name: index === 9 ? 'See results' : 'Next question', exact: true }).tap();
  }
  await main.getByRole('heading', { name: 'You answered 10 of 10 correctly.' }).waitFor();
  assert.equal((await saved()).quizHistory.length, 1);
  await go('Quiz');
  await main.getByRole('button', { name: 'View last result' }).tap();
  await main.getByRole('heading', { name: 'You answered 10 of 10 correctly.' }).waitFor();
  await navigateFromHeader('Progress');
  const customHistory = main.locator('.progress-module').filter({ has: page.getByRole('heading', { name: 'Custom quizzes' }) });
  await customHistory.getByText('Quiz history · 1 attempt', { exact: true }).tap();
  await customHistory.getByText('10/10', { exact: true }).waitFor();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
  assert.deepEqual(errors, []);
  console.log('Shared lists, section selection, lesson completion, exercise resume, quiz selection, resume and results passed.');
} finally {
  await browser.close();
}
