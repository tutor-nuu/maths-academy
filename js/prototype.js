import { generate, guidedQuestionPair, lessons, makeQuiz } from '../syllabuses/algebra-beginners/intro.js';
import { checkNumber } from './validation/numeric.js';
import { gradePolynomial } from './validation/polynomial.js';
import { workingPad } from './working-pad.js';
import { enhanceNumericInput } from './mathlive-input.js';
import { iconButton } from './icons.js';
import { correctCount, guidedDemo, nextGuidedQuestion, PASS_TARGET } from './lesson-interaction.js';
import { logLessonQuizAttempt, makeCorrectionSession, quizHistoryDetails, recordLessonQuizResult, starSummary } from './lesson-quiz.js';
import { lessonCode, lessonLabel } from './syllabus.js';

const randomSeed = () => crypto.getRandomValues(new Uint32Array(1))[0];
const unfinished = session => Boolean(session && !session.passed && session.index < session.questions.length);
const normalizedChoice = value => value.replace(/\s+/gu, '').replaceAll('−', '-').replace(/[×∗]/g, '*')
  .replaceAll('÷', '/').replaceAll('-:', '/').replaceAll('²', '^2').replaceAll('^(2)', '^2');
const sectionPosition = (id, topic) => lessons[id].findIndex(segment => segment.topic === topic);
const sectionUnlocked = (completed, id, index) => lessons[id].slice(0, index).every(segment => completed?.[`${id}/${segment.topic}`]);
const formInstructions = {
  'needs-collecting': 'Finish simplifying.',
  'needs-expanding': 'Finish expanding and collecting like terms.',
  'needs-factoring': 'Take out the greatest common factor with a positive coefficient.',
};

export function createPrototype(app, storage, node, render, companion, openLessonList, syllabus) {
  const lessonById = new Map(syllabus.lessons.map(lesson => [lesson.id, lesson]));

  function sectionLabel(id, position) {
    return `${lessonCode(lessonById.get(id))}.${position + 1}`;
  }

  function button(label, action) {
    const control = node('button', label);
    control.type = 'button';
    control.addEventListener('click', action);
    return control;
  }

  function update(changes) {
    storage.update(changes);
    render();
    app.focus();
  }

  function lessonRoute(lesson, topic) {
    return `#learn/${lesson}/${topic + 1}`;
  }

  function quizSection(lesson, saved) {
    const index = lessons[lesson].length;
    const quiz = saved.lessonQuizzes?.[lesson];
    return {
      index,
      name: `${sectionLabel(lesson, index)} Lesson quiz`,
      href: lessonRoute(lesson, index),
      unlocked: sectionUnlocked(saved.segments, lesson, index),
      complete: quiz?.stars !== undefined,
      started: Boolean(quiz?.session),
    };
  }

  function quizSectionRow(quiz, current, popup) {
    const row = node('li');
    const title = node(quiz.unlocked ? 'a' : 'span', quiz.name);
    if (quiz.unlocked) {
      title.href = quiz.href;
      if (current) title.setAttribute('aria-current', 'step');
      if (popup) title.addEventListener('click', () => popup.close());
    }
    const status = quiz.complete ? 'Complete' : !quiz.unlocked ? 'Locked'
      : quiz.started ? 'In progress' : current ? 'Current' : 'Ready';
    row.append(title, node('small', status));
    return row;
  }

  function progress(lesson, topic) {
    const segments = lessons[lesson];
    const saved = storage.read();
    const completed = saved.segments ?? {};
    const quiz = quizSection(lesson, saved);
    const breadcrumbs = node('nav', '', 'lesson-progress');
    breadcrumbs.setAttribute('aria-label', 'Lesson progress');
    const learn = node('a', 'Learn');
    learn.href = '#learn';
    const label = lessonLabel(lessonById.get(lesson));
    const current = node('span', `${label} › ${sectionLabel(lesson, topic)}`);
    current.setAttribute('aria-current', 'step');
    const popup = node('dialog', '', 'card progress-dialog');
    const title = node('h2', `${label} progress`);
    title.id = 'progress-title';
    popup.setAttribute('aria-labelledby', title.id);
    const list = node('ol');
    segments.forEach((section, index) => {
      const done = completed[`${lesson}/${section.topic}`];
      const unlocked = sectionUnlocked(completed, lesson, index);
      const name = `${sectionLabel(lesson, index)} ${section.title}`;
      const item = node('li');
      if (unlocked) {
        const link = node('a', name);
        link.href = lessonRoute(lesson, index);
        link.addEventListener('click', () => popup.close());
        item.append(link);
      } else item.append(node('span', name));
      item.append(node('small', done ? 'Complete' : !unlocked ? 'Locked' : index === topic ? 'Current' : 'Ready'));
      list.append(item);
    });
    list.append(quizSectionRow(quiz, quiz.index === topic, popup));
    const count = segments.filter(section => completed[`${lesson}/${section.topic}`]).length + Number(quiz.complete);
    popup.append(title, list, button('Close progress', () => popup.close()));
    const open = button(`Progress ${count}/${segments.length + 1}`, () => popup.showModal());
    open.setAttribute('aria-haspopup', 'dialog');
    breadcrumbs.append(learn, current, open);
    app.append(breadcrumbs, popup);
  }

  function continueLesson(lesson, topic) {
    const next = sectionPosition(lesson, topic) + 1;
    return button(`Continue to ${sectionLabel(lesson, next)}`, () => { location.hash = lessonRoute(lesson, next); });
  }

  function newQuestion(session, family) {
    return nextGuidedQuestion(generate, session.lesson, session.topic, randomSeed(), [...(session.skipped ?? []), ...session.questions], family);
  }

  function savedExercise(saved, id, topic) {
    const session = saved.practiceSessions?.[`${id}/${topic}`] ?? saved.practice;
    return session?.lesson === id && session.topic === topic ? session : undefined;
  }

  function openExercise(session) {
    storage.update(sessionChanges('practice', session));
    location.hash = 'exercises/session';
  }

  function exerciseButton(id, topic, feedback) {
    const saved = storage.read();
    const current = savedExercise(saved, id, topic);
    const resume = unfinished(current);
    const complete = saved.segments?.[`${id}/${topic}`];
    return button(resume ? 'Resume exercises' : complete ? 'Practise again' : 'Start exercises', () => {
      try {
        if (resume) {
          openExercise(current);
          return;
        }
        const round = complete ? (current?.round ?? 0) + 1 : 0;
        const session = { lesson: id, topic, questions: [], attempts: [], index: 0, round };
        for (const family of guidedQuestionPair(id, topic, round)) session.questions.push(newQuestion(session, family));
        openExercise(session);
      } catch (error) {
        feedback.textContent = error.message;
      }
    });
  }

  function sectionList(id, mode, topic) {
    const list = node('ol', '', 'section-picker');
    const saved = storage.read();
    lessons[id].forEach((segment, index) => {
      const row = node('li');
      const name = `${sectionLabel(id, index)} ${segment.title}`;
      const complete = saved.segments?.[`${id}/${segment.topic}`];
      if (!sectionUnlocked(saved.segments, id, index)) {
        row.append(node('span', name), node('small', 'Locked'));
      } else if (mode === 'learn') {
        const link = node('a', name);
        link.href = lessonRoute(id, index);
        if (index === topic) link.setAttribute('aria-current', 'step');
        row.append(link);
        if (complete) row.append(node('small', 'Complete'));
      } else {
        const feedback = node('p', '', 'section-feedback');
        feedback.setAttribute('role', 'status');
        const start = exerciseButton(id, segment.topic, feedback);
        start.setAttribute('aria-label', `${start.textContent}: ${name}`);
        row.append(node('span', name), start, feedback);
      }
      list.append(row);
    });
    if (mode === 'learn') {
      const quiz = quizSection(id, saved);
      list.append(quizSectionRow(quiz, quiz.index === topic));
    }
    return list;
  }

  function showLessonSections(id, position) {
    const sections = node('section', '', 'card lesson-sections');
    sections.append(node('h2', 'Lesson sections'), sectionList(id, 'learn', position));
    app.append(sections);
  }

  function showSession(key, session, { review = false, save = current => sessionChanges(key, current) } = {}) {
    const guided = key === 'practice';
    const question = session.questions[session.index];
    const score = correctCount(session);
    if (guided && session.passed) {
      const result = node('section', '', 'card section-complete');
      const heading = node('h2', 'Section complete!');
      const next = continueLesson(session.lesson, session.topic);
      result.append(heading, next);
      companion?.reactBeside(next, true, 'You did it! Great work finishing this section.');
      app.append(result);
      return;
    }
    if (guided && !question) {
      app.append(node('h2', 'Practice finished'), continueLesson(session.lesson, session.topic));
      return;
    }
    if (!question) {
      app.append(node('h2', `You answered ${score} of ${session.questions.length} correctly.`));
      return;
    }
    const attempt = session.attempts[session.index];
    const grading = question.grading;
    const paired = grading?.type === 'number-pair';
    let mathEntry = null;
    let secondEntry = null;
    let choices;
    const form = node('form', '', 'card');
    const counter = guided ? `${score} of ${PASS_TARGET} correct`
      : `${review ? 'Correction' : 'Question'} ${session.index + 1} of ${session.questions.length}`;
    const [prompt, ...details] = question.prompt.split('\n');
    form.append(node('p', counter), node('h2', prompt), ...details.map(detail => node('p', detail, 'question-detail')));
    if (review) form.append(node('p', question.hint));
    const label = node('label', paired ? 'Value of x' : 'Final answer', 'final-answer-label');
    const input = node('input');
    input.id = 'final-answer';
    label.htmlFor = input.id;
    input.value = session.mathDraft?.ascii?.replaceAll('-:', '/') ?? '';
    input.addEventListener('input', () => saveDraft({ ascii: input.value }));
    function saveDraft(draft) {
      if (choices) choices.value = question.options.find(option => normalizedChoice(option) === normalizedChoice(draft.ascii)) ?? '';
      session.mathDraft = { ...session.mathDraft, ...draft };
      storage.update(save(session));
    }
    if (question.options && !attempt) {
      const choiceLabel = node('label', 'Answer choices ');
      choices = node('select');
      const placeholder = node('option', 'Choose an answer');
      placeholder.value = '';
      choices.append(placeholder, ...question.options.map(option => node('option', option)));
      choices.value = question.options.find(option => normalizedChoice(option) === normalizedChoice(input.value)) ?? '';
      choices.addEventListener('change', () => {
        input.value = choices.value;
        if (mathEntry) mathEntry.setAnswer(choices.value.replaceAll('²', '^2'));
        else saveDraft({ ascii: input.value });
      });
      choiceLabel.append(choices);
      form.append(choiceLabel);
    }
    input.required = true;
    const answerRow = node('div', '', 'final-answer-row');
    const tools = node('div', '', 'final-answer-tools');
    answerRow.append(input, tools);
    const feedback = node('p');
    feedback.setAttribute('role', 'status');
    form.append(label, answerRow);
    const secondInput = paired ? node('input') : null;
    const secondTools = paired ? node('div', '', 'final-answer-tools') : null;
    if (paired) {
      const secondLabel = node('label', 'Value of y', 'final-answer-label');
      const row = node('div', '', 'final-answer-row');
      secondInput.id = 'second-answer';
      secondLabel.htmlFor = secondInput.id;
      secondInput.required = true;
      secondInput.value = attempt?.secondAnswer ?? session.mathDraft?.second?.ascii?.replaceAll('-:', '/') ?? '';
      secondInput.disabled = Boolean(attempt);
      secondInput.addEventListener('input', () => saveDraft({ second: { ascii: secondInput.value } }));
      row.append(secondInput, secondTools);
      form.append(secondLabel, row);
    }
    if (attempt) {
      input.value = attempt.answer;
      input.disabled = true;
      const needsGuidedHint = guided && !attempt.correct;
      feedback.textContent = attempt.correct ? `Correct. ${question.solution}`
        : needsGuidedHint ? `Try this hint. ${question.hint}` : `Here’s how to work it out. ${question.solution}`;
      const formIssue = attempt.formIssue ?? (attempt.needsCollecting ? 'needs-collecting' : undefined);
      if (formInstructions[formIssue]) {
        const guidance = needsGuidedHint ? question.hint : question.solution;
        feedback.textContent = `Your expression has the same value. ${formInstructions[formIssue]} ${guidance}`;
      }
      if (attempt.swapped) feedback.textContent += ' Check which value belongs to x and which belongs to y.';
      else if (attempt.pairMatches?.[0] && !attempt.pairMatches[1]) feedback.textContent += ' Your x value is correct. Check y.';
      else if (attempt.pairMatches?.[1] && !attempt.pairMatches[0]) feedback.textContent += ' Your y value is correct. Check x.';
      const passed = guided && score >= PASS_TARGET;
      const last = session.index + 1 === session.questions.length;
      let nextLabel = last ? 'See results' : 'Next question';
      if (guided) nextLabel = passed ? 'Finish section' : attempt.correct ? 'Next question' : 'Try a similar question';
      if (review) nextLabel = !attempt.correct ? 'Try again' : last ? 'Finish corrections' : 'Next correction';
      form.append(feedback);
      if (needsGuidedHint) form.append(button('Show worked solution', () => {
        feedback.textContent = question.solution;
      }));
      form.append(button(nextLabel, () => {
        if (review && !attempt.correct) {
          session.attempts[session.index] = null;
          delete session.mathDraft;
          update(save(session));
          return;
        }
        if (guided && !passed && (!attempt.correct || session.index + 1 === session.questions.length)) {
          try {
            session.questions.splice(session.index + 1, 0, newQuestion(session, question.family));
          } catch (error) {
            feedback.textContent = error.message;
            return;
          }
        }
        session.index++;
        delete session.mathDraft;
        if (passed) session.passed = true;
        const changes = save(session);
        if (passed) changes.segments = { ...storage.read().segments, [`${session.lesson}/${session.topic}`]: true };
        if (key === 'quiz' && last) {
          changes.quizHistory = [...(storage.read().quizHistory ?? []), { ...session, completedAt: new Date().toISOString() }];
        }
        if (passed && lessons[session.lesson].at(-1).topic === session.topic) {
          storage.update(changes);
          openLessonList(session.lesson, true);
          return;
        }
        update(changes);
      }));
    } else {
      const check = node('button', 'Check answer', 'check-answer');
      check.type = 'submit';
      if (review) tools.append(iconButton('hint', 'Show worked solution', () => { feedback.textContent = question.solution; }));
      else if (key !== 'lessonQuiz') tools.append(iconButton('hint', 'Hint', () => { feedback.textContent = question.hint; }));
      if (guided) tools.append(iconButton('refresh', 'Replace question', () => {
        try {
          const replacement = newQuestion(session, question.family);
          session.skipped = [...(session.skipped ?? []), question];
          session.questions[session.index] = replacement;
          delete session.mathDraft;
          update(save(session));
        } catch (error) {
          feedback.textContent = error.message;
        }
      }));
      form.append(check, feedback);
      form.addEventListener('submit', event => {
        event.preventDefault();
        let activeInput = mathEntry?.field ?? input;
        try {
          const answer = mathEntry ? mathEntry.answer() : input.value.trim().replaceAll('−', '-');
          if (!answer) throw new Error(paired ? 'Enter a value for x.' : 'Enter your final answer.');
          let marked;
          if (paired) {
            const xCorrect = checkNumber(answer, question.answer.x);
            activeInput = secondEntry?.field ?? secondInput;
            const secondAnswer = secondEntry ? secondEntry.answer() : secondInput.value.trim().replaceAll('−', '-');
            if (!secondAnswer) throw new Error('Enter a value for y.');
            const yCorrect = checkNumber(secondAnswer, question.answer.y);
            marked = { answer, secondAnswer, correct: xCorrect && yCorrect, pairMatches: [xCorrect, yCorrect] };
            if (!xCorrect && !yCorrect) {
              marked.swapped = checkNumber(answer, question.answer.y) && checkNumber(secondAnswer, question.answer.x);
            }
            if (secondEntry) marked.secondLatex = secondEntry.field.value;
          } else {
            const result = grading ? gradePolynomial(answer, question.answer, grading) : null;
            const correct = grading ? result === 'correct'
              : question.options ? normalizedChoice(answer) === normalizedChoice(question.answer) : checkNumber(answer, question.answer);
            marked = { answer, correct };
            if (formInstructions[result]) marked.formIssue = result;
          }
          if (mathEntry) marked.latex = mathEntry.field.value;
          session.attempts[session.index] = marked;
        } catch (error) {
          feedback.textContent = error.message;
          activeInput.focus();
          return;
        }
        update(save(session));
      });
    }
    app.append(form);
    if (attempt) companion?.reactBeside(feedback, attempt.correct);
    enhanceNumericInput(input, {
      restoredLatex: attempt ? attempt.latex : session.mathDraft?.latex,
      readOnly: Boolean(attempt),
      saveDraft,
      tools,
      powers: Boolean(grading && !paired),
      variable: paired ? 'x' : undefined,
    }).then(entry => { mathEntry = entry; }).catch(() => {
      feedback.textContent ||= 'The maths editor is unavailable. Use / to type a fraction.';
    });
    if (paired) {
      enhanceNumericInput(secondInput, {
        restoredLatex: attempt ? attempt.secondLatex : session.mathDraft?.second?.latex,
        readOnly: Boolean(attempt), saveDraft: draft => saveDraft({ second: draft }), tools: secondTools,
        variable: 'y',
      }).then(entry => { secondEntry = entry; }).catch(() => {
        feedback.textContent ||= 'The maths editor is unavailable. Enter the values in the two fields.';
      });
    }
    const pad = workingPad(session.workings?.[question.id], workings => {
      session.workings = { ...session.workings, [question.id]: workings };
      storage.update(save(session));
    }, node);
    if (guided && !session.workings?.[question.id]) pad.open = false;
    app.append(pad);
  }

  function sessionChanges(key, session) {
    if (key === 'quiz') return { quiz: session };
    const segment = `${session.lesson}/${session.topic}`;
    return { practice: session, practiceSessions: { ...storage.read().practiceSessions, [segment]: session } };
  }

  function lessonQuizChanges(id, quiz) {
    return { lessonQuizzes: { ...storage.read().lessonQuizzes, [id]: quiz } };
  }

  function startLessonQuiz(id) {
    const quiz = logLessonQuizAttempt(storage.read().lessonQuizzes?.[id] ?? {});
    if (!quiz.session || quiz.session.recorded) {
      const seed = randomSeed();
      const questions = makeQuiz(seed, 'standard', [id]);
      storage.update(lessonQuizChanges(id, { ...quiz, session: { seed, questions, attempts: [], index: 0 } }));
    }
    const route = lessonRoute(id, lessons[id].length);
    if (location.hash === route) {
      render();
      app.focus();
    } else location.hash = route;
  }

  function showLessonQuiz(id) {
    const saved = storage.read();
    const quiz = logLessonQuizAttempt(saved.lessonQuizzes?.[id] ?? {});
    const section = quizSection(id, saved);
    const { session, stars = 0 } = quiz;
    progress(id, section.index);
    app.append(node('h1', section.name, 'section-title'));
    if (session && unfinished(session)) {
      showSession('lessonQuiz', session, { save(current) {
        const attempt = { ...quiz, session: current };
        if (current.index < current.questions.length) return lessonQuizChanges(id, attempt);
        current.review = makeCorrectionSession(current);
        return lessonQuizChanges(id, recordLessonQuizResult(logLessonQuizAttempt(attempt, new Date().toISOString())));
      } });
      return;
    }

    const review = session?.review;
    if (review?.started && !session.recorded) {
      showSession('lessonQuiz', review, { review: true, save(current) {
        return lessonQuizChanges(id, recordLessonQuizResult({ ...quiz, session: { ...session, review: current } }));
      } });
      return;
    }

    const card = node('section', '', 'card lesson-quiz-result');
    if (session) {
      card.append(node('h2', `You answered ${correctCount(session)} of ${session.questions.length} correctly.`));
      if (review && session.recorded) card.append(node('p', 'Corrections complete.'));
      if (session.recorded && !stars) card.append(node('p', 'Get at least 8 right on your next quiz to earn your first star.'));
    } else {
      card.append(node('h2', '10 questions'), node('p', 'Get at least 8 right and correct any missed questions to earn your first star. Earn two stars with a perfect quiz, and three with two perfect quizzes.'));
    }
    card.append(node('p', starSummary(stars), 'lesson-stars'));
    if (review && !session.recorded) {
      card.append(button('Start corrections', () => {
        review.started = true;
        update(lessonQuizChanges(id, quiz));
      }));
    } else {
      const feedback = node('p', '', 'section-feedback');
      feedback.setAttribute('role', 'status');
      card.append(button(session ? 'Redo quiz' : 'Start lesson quiz', () => {
        try {
          startLessonQuiz(id);
        } catch (error) {
          feedback.textContent = error.message;
        }
      }), feedback);
    }
    card.append(button('Back to lessons', () => openLessonList(id)));
    if (quiz.history?.length) card.append(quizHistoryDetails(quiz.history, node));
    app.append(card);
  }

  function substitutionDemo() {
    const label = node('label', 'Change x in 3x + 2 ');
    const slider = node('input');
    slider.type = 'range';
    slider.min = '0';
    slider.max = '6';
    slider.value = '4';
    const output = node('output');
    const change = () => {
      const value = Number(slider.value);
      output.textContent = `x = ${value}: 3 × ${value} + 2 = ${3 * value + 2}`;
    };
    slider.addEventListener('input', change);
    change();
    label.append(slider, output);
    return label;
  }

  return {
    sectionTopics: id => lessons[id]?.map(segment => segment.topic) ?? [],
    lessonQuizRoute: id => lessonRoute(id, lessons[id].length),
    startLessonQuiz,
    showExerciseResume() {
      const saved = storage.read();
      const session = unfinished(saved.practice) ? saved.practice
        : Object.values(saved.practiceSessions ?? {}).reverse().find(unfinished);
      if (session) {
        const position = sectionPosition(session.lesson, session.topic);
        const section = `${sectionLabel(session.lesson, position)} ${lessons[session.lesson][position].title}`;
        app.append(button(`Resume exercises · ${section}`, () => openExercise(session)));
      }
    },
    showExerciseSections(id) {
      app.append(node('h1', lessonById.get(id).title), sectionList(id, 'exercises'));
    },
    showExerciseSession() {
      const current = storage.read().practice;
      const position = sectionPosition(current.lesson, current.topic);
      progress(current.lesson, position);
      app.append(node('h1', `${sectionLabel(current.lesson, position)} Guided practice`));
      showSession('practice', current);
    },
    showQuizSession() {
      const quiz = storage.read().quiz;
      const ids = new Set(quiz.questions.map(question => question.lesson));
      const names = syllabus.lessons.filter(lesson => ids.has(lesson.id)).map(lesson => lesson.title);
      app.append(node('h1', 'Quiz'), node('p', names.join(' · ')));
      showSession('quiz', quiz);
      if (!unfinished(quiz)) app.append(button('Choose lessons', () => { location.hash = 'quiz'; }));
    },
    showQuizPicker(chooseModule, canOpen) {
      const quiz = storage.read().quiz;
      app.append(node('h1', 'Quiz'));
      if (quiz) app.append(button(unfinished(quiz) ? 'Resume quiz' : 'View last result', () => { location.hash = 'quiz/session'; }));
      app.append(node('p', 'Choose a module, then add lessons for a 10-question quiz.'));
      const form = node('form', '', 'quiz-picker');
      const choices = new Set();
      function pick(lesson) {
        if (!canOpen(lesson)) return null;
        const label = node('label', '', 'quiz-choice');
        const box = node('input');
        box.type = 'checkbox';
        box.checked = choices.has(lesson.id);
        box.setAttribute('aria-label', `Include ${lesson.title}`);
        box.addEventListener('change', () => {
          if (box.checked) choices.add(lesson.id);
          else choices.delete(lesson.id);
          start.disabled = choices.size === 0;
          selection.textContent = choices.size ? `${choices.size} ${choices.size === 1 ? 'lesson' : 'lessons'} selected` : '';
          feedback.textContent = '';
        });
        label.append(box, node('span', 'Include in quiz'));
        return label;
      }
      const label = node('label', 'Difficulty ');
      const difficulty = node('select');
      for (const name of ['Easy', 'Standard', 'Challenge']) {
        const option = node('option', name);
        option.value = name.toLowerCase();
        difficulty.append(option);
      }
      difficulty.value = quiz?.difficulty ?? 'standard';
      label.append(difficulty);
      const start = node('button', 'Start quiz');
      start.type = 'submit';
      start.disabled = true;
      const feedback = node('p');
      feedback.setAttribute('role', 'status');
      const selection = node('p', '', 'section-feedback');
      selection.setAttribute('role', 'status');
      form.append(chooseModule(pick), selection, label, start, feedback);
      form.addEventListener('submit', event => {
        event.preventDefault();
        if (!choices.size) return;
        if (unfinished(quiz) && !confirm('Start a new quiz and replace your unfinished quiz?')) return;
        try {
          const seed = randomSeed();
          const selectedLessons = [...choices];
          const questions = makeQuiz(seed, difficulty.value, selectedLessons);
          storage.update({ quiz: { seed, difficulty: difficulty.value, selectedLessons, questions, attempts: [], index: 0 } });
          location.hash = 'quiz/session';
        } catch (error) {
          feedback.textContent = error.message;
        }
      });
      app.append(form);
    },
    showLesson(id, requestedSection) {
      const saved = storage.read();
      const quiz = quizSection(id, saved);
      if (requestedSection === quiz.index && quiz.unlocked) {
        showLessonQuiz(id);
        showLessonSections(id, quiz.index);
        return;
      }
      const firstUnfinished = Math.max(0, lessons[id].findIndex(segment => !saved.segments?.[`${id}/${segment.topic}`]));
      const preferred = requestedSection ?? firstUnfinished;
      const position = lessons[id][preferred] && sectionUnlocked(saved.segments, id, preferred) ? preferred : 0;
      const segment = lessons[id][position];
      progress(id, position);
      const card = node('section', '', 'card segment');
      card.append(node('h1', `${sectionLabel(id, position)} ${segment.title}`, 'section-title'), guidedDemo(segment, node, button));
      if (segment.demo === 'substitute') card.append(substitutionDemo());
      const complete = saved.segments?.[`${id}/${segment.topic}`];
      const feedback = node('p');
      feedback.setAttribute('role', 'status');
      card.append(exerciseButton(id, segment.topic, feedback));
      if (complete) card.append(continueLesson(id, segment.topic));
      card.append(feedback);
      app.append(card);
      showLessonSections(id, position);
    },
  };
}
