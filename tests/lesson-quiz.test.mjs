import assert from 'node:assert/strict';
import test from 'node:test';
import { logLessonQuizAttempt, makeCorrectionSession, recordLessonQuizResult } from '../js/lesson-quiz.js';

function finishedQuiz(score, previous = {}) {
  const questions = Array.from({ length: 10 }, (_, index) => ({ id: index }));
  const attempts = questions.map(({ id }) => ({ correct: id < score }));
  const session = { questions, attempts, index: questions.length };
  session.review = makeCorrectionSession(session);
  return { ...previous, session };
}

test('an 80% pass earns a star only after the missed questions are corrected', () => {
  const quiz = finishedQuiz(8);
  assert.deepEqual(quiz.session.review.questions.map(question => question.id), [8, 9]);
  assert.equal(recordLessonQuizResult(quiz), quiz);
  quiz.session.review.index = 1;
  assert.equal(recordLessonQuizResult(quiz), quiz);
  quiz.session.review.index = 2;
  const result = recordLessonQuizResult(quiz);
  assert.equal(result.stars, 1);
  assert.equal(result.perfectRuns, 0);
  assert.equal(result.session.attempts.filter(attempt => attempt.correct).length, 8);
});

test('a score below 80% earns no stars after corrections and does not remove earlier stars', () => {
  for (const stars of [0, 2]) {
    const quiz = finishedQuiz(7, { stars });
    quiz.session.review.index = 3;
    assert.equal(recordLessonQuizResult(quiz).stars, stars);
  }
});

test('two perfect attempts earn three stars at most and recording the same attempt is safe', () => {
  const first = recordLessonQuizResult(finishedQuiz(10));
  assert.equal(first.session.review, null);
  assert.equal(first.stars, 2);
  assert.equal(recordLessonQuizResult(first), first);
  const second = recordLessonQuizResult(finishedQuiz(10, first));
  assert.equal(second.stars, 3);
  const third = recordLessonQuizResult(finishedQuiz(10, second));
  assert.equal(third.stars, 3);
  assert.equal(third.perfectRuns, 2);
});

test('a submitted score is logged once before corrections and survives a redo', () => {
  const quiz = finishedQuiz(8);
  const time = '2026-12-03T10:00:00.000Z';
  quiz.session.index = 9;
  assert.equal(logLessonQuizAttempt(quiz, time), quiz);
  quiz.session.index = 10;
  const logged = logLessonQuizAttempt(quiz, time);
  assert.deepEqual(logged.history, [{ score: 8, total: 10, completedAt: time }]);
  assert.equal(logLessonQuizAttempt(logged, time), logged);
  logged.session.review.index = 2;
  const corrected = recordLessonQuizResult(logged);
  assert.equal(corrected.history, logged.history);
  const redo = logLessonQuizAttempt(finishedQuiz(10, corrected), time);
  assert.deepEqual(redo.history.map(entry => entry.score), [8, 10]);
});

test('a previous result still in an older save can be added without inventing a date', () => {
  const original = recordLessonQuizResult(finishedQuiz(10));
  const recovered = logLessonQuizAttempt(original);
  assert.deepEqual(recovered.history, [{ score: 10, total: 10, completedAt: null }]);
  assert.equal(logLessonQuizAttempt(recovered), recovered);
});
