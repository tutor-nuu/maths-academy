const registry = {
  'algebra-beginners': new URL('../syllabuses/algebra-beginners/syllabus.json', import.meta.url),
};

export function lessonCode(lesson) {
  return lesson.code ?? String(lesson.number ?? lesson.id);
}

export function lessonLabel(lesson) {
  return lesson.code ?? `Lesson ${lessonCode(lesson)}`;
}

export async function loadSyllabus(id) {
  if (!Object.hasOwn(registry, id)) throw new Error('Unknown syllabus');
  const response = await fetch(registry[id]);
  if (!response.ok) throw new Error('Could not load the syllabus');
  return response.json();
}

export function courseReadiness(syllabus, sections, sectionTopics) {
  function isComplete({ id }) {
    const topics = sectionTopics(id);
    return topics.length > 0 && topics.every(topic => sections?.[`${id}/${topic}`] === true);
  }

  const core = syllabus.lessons.filter(lesson => lesson.tier !== 'extended');
  const coreFinished = core.filter(isComplete).length;
  const coreReady = core.length > 0 && coreFinished === core.length;
  const recap = syllabus.lessons.find(lesson => lesson.recap);
  return {
    coreFinished,
    coreTotal: core.length,
    coreReady,
    isComplete,
    canOpen(lesson) {
      if (!lesson || sectionTopics(lesson.id).length === 0) return false;
      if (lesson.tier !== 'extended') return true;
      return coreReady && (lesson.recap || Boolean(recap && isComplete(recap)));
    },
  };
}
