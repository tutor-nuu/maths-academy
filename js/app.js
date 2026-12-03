import { createProfiles } from './profiles.js';
import { courseReadiness, lessonLabel, loadSyllabus } from './syllabus.js';
import { createPrototype } from './prototype.js';
import { createCompanion, createCompanionRotation } from './companion.js';
import { logLessonQuizAttempt, quizHistoryDetails, starSummary } from './lesson-quiz.js';
import { correctCount } from './lesson-interaction.js';

const app = document.querySelector('#app');
const menu = document.querySelector('#site-menu');
const menuToggle = document.querySelector('.site-menu-toggle');
const links = [...menu.querySelectorAll('a'), document.querySelector('.site-login')];
const headerLessonTitle = document.querySelector('#header-lesson-title');
const profiles = createProfiles({
  getItem: key => localStorage.getItem(key),
  setItem: (key, value) => localStorage.setItem(key, value),
});
let settings = profiles.progress();
let finishedLessonId;
const idlePose = createCompanionRotation();

function setMenuOpen(open) {
  menu.hidden = !open;
  menuToggle.setAttribute('aria-expanded', String(open));
}

menuToggle.addEventListener('click', () => setMenuOpen(menu.hidden));
menu.addEventListener('click', event => {
  const destination = event.target.closest('a');
  if (!destination) return;
  setMenuOpen(false);
  if (destination.hash === location.hash) menuToggle.focus();
});
for (const eventName of ['pointerdown', 'focusin']) {
  document.addEventListener(eventName, event => {
    if (!menu.hidden && !menu.contains(event.target) && !menuToggle.contains(event.target)) setMenuOpen(false);
  });
}
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || menu.hidden) return;
  event.preventDefault();
  setMenuOpen(false);
  menuToggle.focus();
});

function element(tag, value, className) {
  const node = document.createElement(tag);
  if (value) node.textContent = value;
  if (className) node.className = className;
  return node;
}

function action(label, route) {
  const link = element('a', label, 'button');
  link.href = `#${route}`;
  return link;
}

function lessonGroup(title, lessons, actionFor, prerequisite, isComplete, lessonQuizzes) {
  const group = element('section');
  const list = element('ol', '', 'grid');
  for (const lesson of lessons) {
    const item = element('li', '', 'card');
    item.append(element('small', lessonLabel(lesson), 'muted'), element('h3', lesson.title, 'lesson-card-title'));
    if (isComplete?.(lesson)) item.append(element('p', '✓ Complete', 'lesson-complete-label'));
    const stars = lessonQuizzes?.[lesson.id]?.stars;
    if (stars) item.append(element('p', starSummary(stars), 'lesson-stars'));
    if (lesson.summary) item.append(element('p', lesson.summary, 'lesson-summary'));
    item.append(actionFor(lesson) ?? element('span', 'Coming soon', 'lesson-unavailable'));
    list.append(item);
  }
  group.append(element('h2', title));
  if (prerequisite) group.append(element('p', prerequisite, 'muted'));
  group.append(list);
  return group;
}

function renderProgress(courses, saved, sectionTopics, readiness, lessonQuizControl) {
  app.append(element('h1', 'Progress'));
  const practiceLessons = new Set([saved.practice, ...Object.values(saved.practiceSessions ?? {})]
    .map(session => session?.lesson));
  const started = ({ id }) => Boolean(saved.startedLessons?.[id] || practiceLessons.has(id)
    || sectionTopics(id).some(topic => saved.segments?.[`${id}/${topic}`]));
  const startedCourses = courses.filter(course => course.lessons.some(started));
  if (!startedCourses.length) {
    app.append(element('p', 'Open a lesson to start tracking your progress.'), action('Explore lessons', 'learn'));
  }

  for (const course of startedCourses) {
    const group = element('section', '', 'card progress-module');
    const list = element('ul', '', 'progress-lessons');
    group.append(element('h2', course.title), list);
    for (const lesson of course.lessons) {
      const row = element('li');
      const canOpen = readiness.canOpen(lesson);
      const name = element(canOpen ? 'a' : 'span', lesson.title);
      if (canOpen) name.href = `#learn/${lesson.id}`;
      const complete = readiness.isComplete(lesson);
      const status = complete ? '✓ Complete' : started(lesson) ? 'In progress'
        : sectionTopics(lesson.id).length ? 'Not started' : 'Coming soon';
      const details = element('div', '', 'progress-lesson-details');
      details.append(element('span', status, complete ? 'lesson-complete-label' : 'muted'));
      const quiz = logLessonQuizAttempt(saved.lessonQuizzes?.[lesson.id]);
      const stars = quiz?.stars;
      if (stars) details.append(element('span', starSummary(stars), 'lesson-stars'));
      if (complete && canOpen) details.append(lessonQuizControl(lesson.id));
      row.append(name, details);
      if (quiz?.history?.length) row.append(quizHistoryDetails(quiz.history, element));
      list.append(row);
    }
    app.append(group);
  }
  if (saved.quizHistory?.length) {
    const titles = new Map(courses.flatMap(course => course.lessons.map(lesson => [lesson.id, lesson.title])));
    const history = saved.quizHistory.map(session => ({
      score: correctCount(session),
      total: session.questions.length,
      completedAt: session.completedAt,
      description: [...new Set(session.questions.map(question => titles.get(question.lesson)))].filter(Boolean).join(', '),
    }));
    const group = element('section', '', 'card progress-module');
    group.append(element('h2', 'Custom quizzes'), quizHistoryDetails(history, element));
    app.append(group);
  }
}

function modulePicker(courses, showCourse, selected) {
  const wrapper = element('div', '', 'module-picker');
  const field = element('div', '', 'module-label');
  const label = element('label', 'Module');
  const select = element('select');
  select.id = 'module-selection';
  label.htmlFor = select.id;
  const placeholder = element('option', 'Choose a module');
  placeholder.value = '';
  select.append(placeholder);
  for (const course of courses) {
    const option = element('option', course.title);
    option.value = course.id;
    select.append(option);
  }
  select.value = courses.some(course => course.id === selected) ? selected : '';
  const results = element('div', '', 'module-lessons');
  results.id = 'module-lessons';
  select.setAttribute('aria-controls', results.id);
  function showSelection() {
    const course = courses.find(item => item.id === select.value);
    results.replaceChildren(...(course ? [showCourse(course)] : []));
  }
  select.addEventListener('change', showSelection);
  showSelection();
  field.append(label, select);
  wrapper.append(field, results);
  return wrapper;
}

function subjectCards(courses) {
  const subjects = element('section', '', 'subject-cards');
  subjects.setAttribute('aria-label', 'Subjects');
  for (const { id, title, cover } of courses) {
    const card = element('a', '', 'card subject-card');
    card.href = `#learn/${id}`;
    const art = element('img', '', 'subject-art');
    art.src = new URL(`../assets/${cover}`, import.meta.url);
    art.alt = '';
    art.width = 1040;
    art.height = 586;
    const copy = element('div', '', 'subject-copy');
    const heading = element('h2', title);
    heading.id = `subject-${id}`;
    card.setAttribute('aria-labelledby', heading.id);
    copy.append(heading);
    card.append(art, copy);
    subjects.append(card);
  }
  return subjects;
}

function renderLogin(syllabus) {
  const profileCard = element('section', '', 'card profile-card');
  const savedProfiles = profiles.list();
  const active = savedProfiles.find(profile => profile.id === profiles.active());
  const profileLabel = element('label', 'Saved profile ');
  const picker = element('select');
  picker.required = true;
  const placeholder = element('option', 'Choose a nickname');
  placeholder.value = '';
  picker.append(placeholder);
  for (const { id, name } of savedProfiles) {
    const option = element('option', name);
    option.value = id;
    picker.append(option);
  }
  picker.value = profiles.active() ?? '';
  profileLabel.append(picker);
  const loginForm = element('form');
  loginForm.append(profileLabel, element('button', 'Log in'));
  const form = element('form');
  const nicknameLabel = element('label', 'New nickname ');
  const nickname = element('input');
  nickname.maxLength = 24;
  nickname.required = true;
  nickname.autocomplete = 'off';
  nicknameLabel.append(nickname);
  form.append(nicknameLabel, element('button', 'Create profile'));
  const notice = element('p', profiles.warning);
  notice.setAttribute('role', 'status');
  function changeProfile(change, goHome = true) {
    try {
      change();
      settings = profiles.progress();
      document.documentElement.dataset.theme = settings.read().theme;
      if (goHome) location.hash = 'home';
      else {
        render(syllabus);
        app.focus();
      }
    } catch (error) {
      notice.textContent = error.message;
    }
  }
  loginForm.addEventListener('submit', event => {
    event.preventDefault();
    if (picker.value) changeProfile(() => profiles.select(picker.value));
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    changeProfile(() => profiles.add(nickname.value));
  });
  profileCard.append(
    element('h2', active ? `Using ${active.name}’s profile` : 'Log in on this device'),
    element('p', 'Profiles save progress in this browser. Anyone using this device can switch profiles.'),
  );
  if (savedProfiles.length) profileCard.append(loginForm);
  profileCard.append(form, notice);
  if (active) {
    const logout = element('button', 'Log out to Guest');
    logout.type = 'button';
    logout.addEventListener('click', () => changeProfile(() => profiles.select(null), false));
    profileCard.append(logout);
  } else profileCard.append(action('Continue as Guest', 'home'));
  const label = element('label', 'Appearance ');
  const select = element('select');
  for (const theme of ['Light', 'Dark']) {
    const option = element('option', theme);
    option.value = theme.toLowerCase();
    select.append(option);
  }
  select.value = settings.read().theme;
  const warning = element('p', settings.warning, 'muted');
  warning.setAttribute('role', 'status');
  select.addEventListener('change', () => {
    settings.update({ theme: select.value });
    document.documentElement.dataset.theme = select.value;
    warning.textContent = settings.warning;
  });
  label.append(select);
  app.append(element('h1', 'Login'), profileCard, label, warning);
}

function render(syllabus) {
  if (app.querySelector('math-field')) window.mathVirtualKeyboard?.hide();
  const [section, lessonId, sectionNumber] = location.hash.split('/');
  const legacyPractice = section === '#practice';
  const navHash = legacyPractice ? '#exercises' : section === '#settings' ? '#login' : section;
  const link = links.find(item => item.hash === navHash) ?? links[0];
  const route = link.hash.slice(1);
  const courses = [
    { id: 'core', title: syllabus.title, cover: 'adventure-islands.webp', lessons: syllabus.lessons.filter(lesson => lesson.tier !== 'extended') },
    { id: 'extended', title: syllabus.extendedTitle, cover: 'adventure-gate.webp', lessons: syllabus.lessons.filter(lesson => lesson.tier === 'extended') },
  ];
  const saved = settings.read();
  const finishedLesson = syllabus.lessons.find(lesson => lesson.id === finishedLessonId);
  finishedLessonId = undefined;
  const activeLesson = route === 'exercises' && (lessonId === 'session' || legacyPractice) ? saved.practice?.lesson : finishedLesson?.id ?? Number(lessonId);
  const defaultCharacter = activeLesson === 2 || ['quiz', 'progress'].includes(route) ? 'gecko' : 'otter';
  const character = ['otter', 'gecko'].includes(saved.companion) ? saved.companion : defaultCharacter;
  const idleForPage = idlePose(location.hash || '#home');
  const companion = route === 'home' ? null : createCompanion(element, character, id => settings.update({ companion: id }), idleForPage);
  function openLessonList(id, celebrate = false) {
    if (celebrate) finishedLessonId = id;
    const course = courses.find(item => item.lessons.some(lesson => lesson.id === id));
    location.hash = `learn/${course.id}`;
  }
  const prototype = createPrototype(app, settings, element, () => render(syllabus), companion, openLessonList, syllabus);
  const readiness = courseReadiness(syllabus, saved.segments, prototype.sectionTopics);
  const selectedLesson = syllabus.lessons.find(lesson => lesson.id === Number(lessonId));
  if (route === 'quiz' && readiness.canOpen(selectedLesson) && readiness.isComplete(selectedLesson)) {
    history.replaceState(null, '', prototype.lessonQuizRoute(selectedLesson.id));
    render(syllabus);
    return;
  }
  function lessonQuizControl(id) {
    const quiz = saved.lessonQuizzes?.[id];
    if (quiz?.session.recorded) {
      const control = element('button', 'Redo quiz', 'button');
      const feedback = element('span');
      feedback.setAttribute('role', 'status');
      control.type = 'button';
      control.addEventListener('click', () => {
        try {
          prototype.startLessonQuiz(id);
        } catch (error) {
          feedback.textContent = error.message;
          control.after(feedback);
        }
      });
      return control;
    }
    const link = element('a', quiz ? 'Resume lesson quiz' : 'Take lesson quiz', 'button');
    link.href = prototype.lessonQuizRoute(id);
    return link;
  }
  for (const item of links) {
    if (item === link) item.setAttribute('aria-current', 'page');
    else item.removeAttribute('aria-current');
  }
  app.replaceChildren();
  const lessonTitle = route === 'learn' && readiness.canOpen(selectedLesson) ? selectedLesson.title : '';
  headerLessonTitle.textContent = lessonTitle;
  headerLessonTitle.parentElement.hidden = !lessonTitle;
  document.title = `${lessonTitle || link.textContent} | Maths Academy`;
  const recap = syllabus.lessons.find(lesson => lesson.recap);
  const prerequisite = !readiness.coreReady ? `Finish Core before starting Extended. ${readiness.coreFinished} of ${readiness.coreTotal} Core lessons complete.`
    : readiness.canOpen(recap) ? 'Start with Quick Core Revision.' : 'Core complete. Extended lessons are coming soon.';
  const chooseModule = (actionFor, selected, isComplete) => modulePicker(courses, course => lessonGroup(
    course.title, course.lessons, actionFor, course.id === 'extended' ? prerequisite : '', isComplete, saved.lessonQuizzes,
  ), selected);
  const openLesson = lesson => {
    if (!readiness.canOpen(lesson)) return null;
    const actions = element('div', '', 'lesson-card-actions');
    actions.append(action('Open lesson', `learn/${lesson.id}`));
    if (readiness.isComplete(lesson)) actions.append(lessonQuizControl(lesson.id));
    return actions;
  };
  const openExercises = lesson => readiness.canOpen(lesson) ? action('Choose section', `exercises/${lesson.id}`) : null;
  if (route === 'home') {
    app.append(subjectCards(courses));
  } else if (lessonTitle) {
    if (!saved.startedLessons?.[selectedLesson.id]) {
      settings.update({ startedLessons: { ...saved.startedLessons, [selectedLesson.id]: true } });
    }
    prototype.showLesson(selectedLesson.id, sectionNumber ? Number(sectionNumber) - 1 : undefined);
  } else if (route === 'learn') {
    const selected = selectedLesson?.tier === 'extended' ? 'extended' : lessonId;
    app.append(element('h1', 'Explore lessons'));
    if (finishedLesson && readiness.isComplete(finishedLesson)) {
      const result = element('section', '', 'card section-complete');
      const heading = element('h2', 'Lesson complete!');
      const title = element('p', finishedLesson.title);
      result.append(heading, title, lessonQuizControl(finishedLesson.id));
      companion.reactBeside(title, true, 'You did it! Great work finishing this lesson.');
      app.append(result);
    }
    app.append(chooseModule(openLesson, selected, readiness.isComplete));
  } else if (route === 'quiz') {
    if (lessonId === 'session' && saved.quiz) prototype.showQuizSession();
    else prototype.showQuizPicker(chooseModule, readiness.canOpen);
  } else if (route === 'exercises') {
    if ((legacyPractice || lessonId === 'session') && saved.practice) prototype.showExerciseSession();
    else if (readiness.canOpen(selectedLesson)) prototype.showExerciseSections(selectedLesson.id);
    else {
      app.append(element('h1', 'Exercises'));
      prototype.showExerciseResume();
      app.append(chooseModule(openExercises, selectedLesson?.tier === 'extended' ? 'extended' : lessonId));
    }
  } else if (route === 'login') {
    renderLogin(syllabus);
  } else {
    renderProgress(courses, saved, prototype.sectionTopics, readiness, lessonQuizControl);
  }
  const companionAnchor = app.querySelector('.segment > h1, form.card > h2, .profile-card > h2') ?? app.querySelector('h1');
  companion?.showBeside(companionAnchor);
}

document.documentElement.dataset.theme = settings.read().theme;
try {
  const syllabus = await loadSyllabus('algebra-beginners');
  render(syllabus);
  window.addEventListener('hashchange', () => {
    setMenuOpen(false);
    render(syllabus);
    app.focus();
  });
} catch {
  app.replaceChildren(element('h1', 'Course unavailable'), element('p', 'The course could not be loaded. Try refreshing this page.'));
}
