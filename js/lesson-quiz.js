import { correctCount } from './lesson-interaction.js';

export function makeCorrectionSession(session) {
  const questions = session.questions.filter((_, index) => !session.attempts[index].correct);
  return questions.length ? { questions, attempts: [], index: 0 } : null;
}

export function logLessonQuizAttempt(quiz, completedAt = null) {
  const session = quiz?.session;
  if (!session || session.scoreLogged || session.index < session.questions.length) return quiz;
  const entry = { score: correctCount(session), total: session.questions.length, completedAt };
  return {
    ...quiz,
    history: [...(quiz.history ?? []), entry],
    session: { ...session, scoreLogged: true },
  };
}

export function recordLessonQuizResult(quiz) {
  const { session } = quiz;
  if (session.recorded || session.index < session.questions.length) return quiz;
  if (session.review && session.review.index < session.review.questions.length) return quiz;

  const score = correctCount(session);
  const perfectRuns = Math.min(2, (quiz.perfectRuns ?? 0) + Number(score === 10));
  const stars = Math.max(quiz.stars ?? 0, perfectRuns ? perfectRuns + 1 : Number(score >= 8));
  return { ...quiz, stars, perfectRuns, session: { ...session, recorded: true } };
}

export function starSummary(stars) {
  return `${'★'.repeat(stars)}${'☆'.repeat(3 - stars)} ${stars} of 3 stars`;
}

const attemptDate = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

export function quizHistoryDetails(history, node, title = 'Quiz history') {
  const details = node('details', '', 'quiz-history');
  const count = history.length;
  details.append(node('summary', `${title} · ${count} ${count === 1 ? 'attempt' : 'attempts'}`));
  const list = node('ol');
  list.reversed = true;
  for (const entry of [...history].reverse()) {
    const item = node('li');
    item.append(node('strong', `${entry.score}/${entry.total}`));
    if (entry.description) item.append(` · ${entry.description}`);
    if (entry.completedAt) {
      const time = node('time', attemptDate.format(new Date(entry.completedAt)));
      time.dateTime = entry.completedAt;
      item.append(' · ', time);
    }
    list.append(item);
  }
  details.append(list);
  return details;
}
