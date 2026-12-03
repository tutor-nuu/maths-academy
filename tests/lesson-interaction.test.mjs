import assert from 'node:assert/strict';
import test from 'node:test';
import { correctCount, nextGuidedQuestion, PASS_TARGET } from '../js/lesson-interaction.js';
import { generate, guidedQuestionPair, lessons } from '../syllabuses/algebra-beginners/intro.js';

test('guided sections start with two distinct questions and can replace either one', () => {
  for (const lesson of Object.keys(lessons).map(Number)) {
    for (const { topic } of lessons[lesson]) {
      for (let seed = 0; seed < 100; seed++) {
        const questions = [];
        const [first, second] = guidedQuestionPair(lesson, topic);
        for (const family of [first, second, first]) questions.push(nextGuidedQuestion(generate, lesson, topic, seed, questions, family));
        assert.deepEqual(questions.map(question => question.family), [first, second, first]);
        assert.equal(new Set(questions.map(question => question.prompt)).size, 3);
        assert.ok(questions.every(question => question.lesson === lesson && question.topic === topic));
      }
    }
  }
});

test('optional practice reaches the remaining Lesson 2 question families', () => {
  assert.deepEqual(guidedQuestionPair(2, 0), ['add-negative', 'subtract-negative']);
  const optional = [1, 2].flatMap(round => guidedQuestionPair(2, 0, round));
  for (const family of ['cross-zero', 'land-on-zero', 'subtract-positive']) assert.ok(optional.includes(family));
});

test('bad generated candidates and duplicates are skipped with a bounded retry', () => {
  const invalid = { prompt: 'No answer', answer: null };
  const duplicate = { prompt: 'Original', answer: 3 };
  const alternative = { prompt: 'Different', answer: 0 };
  const candidates = [invalid, duplicate, alternative];
  assert.equal(nextGuidedQuestion((_lesson, _topic, seed) => candidates[seed], 1, 0, 0, [duplicate]), alternative);
  assert.throws(() => nextGuidedQuestion(() => duplicate, 1, 0, 0, [duplicate]), /another question/);
});

test('progress only counts correct answers', () => {
  assert.equal(correctCount({ attempts: [{ correct: false }, { correct: true }] }), 1);
  assert.equal(correctCount({ attempts: [{ correct: true }, null, { correct: true }] }), PASS_TARGET);
});

for (const { title, scenes, steps } of lessons[1].filter(section => section.scenes)) {
  test(`${title} has documented symbol callouts and valid highlights`, () => {
    const byId = new Map(steps.map(step => [step.id, step]));
    assert.equal(byId.size, steps.length);
    for (const [scene, tokens] of Object.entries(scenes)) {
      for (const [index, [text, target]] of tokens.entries()) {
        const step = byId.get(target);
        assert.ok(text && step?.label && step.callout);
        if (step.scene === scene) assert.ok(step.focus.includes(index));
      }
    }
    for (const step of steps) {
      assert.ok(step.focus.every(index => index >= 0 && index < scenes[step.scene].length));
    }
  });
}

test('the equation is taught separately without reusing the saved substitution topic', () => {
  const [expression, equation, substitution] = lessons[1];
  assert.deepEqual(lessons[1].map(section => section.topic), [0, 2, 1]);
  assert.ok(expression.scenes.expression.every(([text]) => text !== '='));
  assert.ok(equation.scenes.equation.some(([text]) => text === '='));
  assert.equal(substitution.demo, 'substitute');
});
