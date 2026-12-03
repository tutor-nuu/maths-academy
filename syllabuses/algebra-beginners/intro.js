import { guidedFamilies, questionFamilies, quizBlueprints } from './questions.js';
import { simplifyingSections } from './simplifying.js';
import { expandingSections } from './expanding.js';
import { factorisingSections } from './factorising.js';
import { linearSections } from './linear.js';
import { simultaneousSections } from './simultaneous.js';

export const lessons = {
  1: [
    {
      title: 'Read an expression',
      topic: 0,
      scenes: {
        expression: [['4', 'coefficient'], ['x', 'variable'], ['+', 'operator'], ['7', 'constant']],
      },
      steps: [
        { id: 'variable', label: 'Variable', scene: 'expression', focus: [1], callout: 'x is a variable, so it can stand for different numbers. If x is 2, then 4x means 4 × 2, which is 8.' },
        { id: 'constant', label: 'Constant', scene: 'expression', focus: [3], callout: '7 is fixed. It stays 7 even when x changes.' },
        { id: 'coefficient', label: 'Coefficient', scene: 'expression', focus: [0], callout: '4 is the coefficient. It multiplies the variable x.' },
        { id: 'operator', label: 'Operator', scene: 'expression', focus: [2], callout: '+, −, × and ÷ are operators. Here, 4x means 4 × x. The + tells you to add 7 to that amount, so 4x + 7 is 7 more than 4x.' },
        { id: 'terms', label: 'Terms', scene: 'expression', focus: [0, 1, 3], callout: '4x and 7 are the two terms. Keep the sign with its term. In 4x − 7, the terms are 4x and −7.' },
      ],
    },
    {
      title: 'Read an equation',
      topic: 2,
      scenes: {
        equation: [['x', 'unknown'], ['+', 'operator'], ['7', 'left-side'], ['=', 'equation'], ['10', 'right-side']],
      },
      steps: [
        { id: 'equation', label: 'Equation', scene: 'equation', focus: [3], callout: 'The equals sign joins two expressions to make an equation. Both sides have the same value.' },
        { id: 'left-side', label: 'Left side expression', scene: 'equation', focus: [0, 1, 2], callout: 'x + 7 is the expression to the left of the equals sign.' },
        { id: 'right-side', label: 'Right side expression', scene: 'equation', focus: [4], callout: '10 is the expression to the right of the equals sign. Both expressions must have the same value.' },
        { id: 'unknown', label: 'Variable', scene: 'equation', focus: [0], callout: 'x is a variable. Here we call it the unknown because we need to find its value.' },
        { id: 'operator', label: 'Operator', scene: 'equation', focus: [1], callout: '+, −, × and ÷ are operators. Here, + tells us to add 7.' },
      ],
      workedSolution: [
        { equation: 'x + 7 = 10', explanation: 'Start with the equation. We want x on its own.' },
        { equation: 'x + 7 − 7 = 10 − 7', explanation: 'Subtract 7 from both sides. The sides stay equal.' },
        { equation: 'x = 3', explanation: 'Simplify both sides. The solution is 3.' },
      ],
    },
    { title: 'Write and evaluate expressions', topic: 1, demo: 'substitute', prompt: 'Find the value of this expression when x = 4.', steps: [
      { label: 'Expression', parts: ['3x', ' + 2'], focus: [0, 1], callout: 'The expression means three times x, then add two.' },
      { label: 'Substitute', parts: ['3 × ', '4', ' + 2'], focus: [1], callout: 'Replace the variable x with its given value, 4.' },
      { label: 'Calculate', parts: ['12', ' + 2 = 14'], focus: [0], callout: 'Multiply first, then add.' },
    ] },
  ],
  2: [
    { title: 'Move on a number line', topic: 0, prompt: 'Where do you land?', steps: [
      { label: 'Add a negative', parts: ['1 + ', '(−4)', ' = −3'], focus: [1], move: [1, -3], callout: 'Adding −4 moves four steps left.' },
      { label: 'Subtract a negative', parts: ['2 ', '− ', '(−3)', ' = 5'], focus: [1, 2], move: [2, 5], callout: 'The first minus tells you to subtract. The second is the sign of −3. Subtracting −3 moves three steps right.' },
      { label: 'Land on zero', parts: ['−3 ', '+ 3', ' = 0'], focus: [1], move: [-3, 0], callout: 'Adding 3 moves three steps right. Zero is neither positive nor negative.' },
    ] },
    { title: 'Signs and order of operations', topic: 1, prompt: 'Which operation comes first?', steps: [
      { label: 'Signs', parts: ['(−4) × (−3)', ' = 12'], focus: [0], callout: 'Two nonzero numbers with matching signs give a positive product or quotient. Different signs give a negative result.', worked: '(−12) ÷ 3 = −4. Multiplying by zero gives zero. Division by zero is undefined.' },
      { label: 'Brackets', parts: ['(4 + 2)', ' × 5'], focus: [0], callout: 'Add inside the brackets first, then multiply.', worked: '(4 + 2) × 5 = 6 × 5 = 30. With the brackets removed, 4 + 2 × 5 = 4 + 10 = 14.' },
      { label: 'Powers', parts: ['3²', ' + 5'], focus: [0], callout: 'Square 3 before you add. 3² means 3 × 3.', worked: '3² + 5 = 9 + 5 = 14.' },
      { label: 'Multiply or divide', parts: ['18 ÷ 3', ' × 2'], focus: [0], callout: 'Multiplication and division have equal priority. Start on the left.', worked: '18 ÷ 3 × 2 = 6 × 2 = 12.' },
      { label: 'Add or subtract', parts: ['12 − 5', ' + 2'], focus: [0], callout: 'Addition and subtraction have equal priority. Start on the left.', worked: '12 − 5 + 2 = 7 + 2 = 9.' },
      { label: 'Substitute a negative', parts: ['2 × ', '(−3)', ' + 7'], focus: [1], callout: 'If x = −3, put (−3) in place of x in 2x + 7. Multiply before adding.', worked: '2 × (−3) + 7 = −6 + 7 = 1.' },
    ] },
  ],
  3: simplifyingSections,
  4: expandingSections,
  5: factorisingSections,
  6: linearSections,
  9: simultaneousSections,
};

export function generate(lesson, topic, seed, difficulty = 'standard', family) {
  const families = questionFamilies[lesson]?.[topic];
  if (!families) throw new Error(`No questions are registered for lesson ${lesson}, topic ${topic}.`);
  let state = seed >>> 0;
  function pick(min, max) {
    state = (state + 0x6D2B79F5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return min + ((mixed ^ (mixed >>> 14)) >>> 0) % (max - min + 1);
  }
  const max = { easy: 5, standard: 11, challenge: 17 }[difficulty];
  if (!max) throw new Error('Choose a quiz difficulty.');
  const familyNames = Object.keys(families);
  const selected = family ?? familyNames[pick(0, familyNames.length - 1)];
  if (!Object.hasOwn(families, selected)) throw new Error(`Question family ${selected} is unavailable.`);
  const a = pick(2, max), b = pick(2, max), c = pick(2, max);
  const letter = ['x', 'y', 'a', 'b'][pick(0, 3)];
  const q = (prompt, answer, hint, solution, options) => ({
    id: `algebra-beginners/${lesson}/${topic}/v2/${selected}/${difficulty}/${seed}`,
    lesson, topic, family: selected, prompt, answer, hint, solution, options,
  });
  function choose(prompt, answer, distractors, hint, solution) {
    const options = [...new Set(distractors)].filter(option => option !== answer);
    options.splice(pick(0, options.length), 0, answer);
    return q(prompt, answer, hint, solution, options);
  }
  const polynomial = type => (prompt, answer, hint, solution) => ({
    ...q(prompt, answer, hint, solution), grading: { type, variable: letter },
  });
  const pair = (prompt, x, y, hint, solution) => ({
    ...q(prompt, { x, y }, hint, solution), grading: { type: 'number-pair' },
  });
  return families[selected]({ a, b, c, letter, pick, q, choose, pair,
    collected: polynomial('collected-polynomial'), expanded: polynomial('expanded-polynomial'),
    factored: polynomial('factored-polynomial'),
  });
}

export function guidedQuestionPair(lesson, topic, round = 0) {
  const initial = guidedFamilies[lesson][topic];
  const order = [...new Set([...initial, ...Object.keys(questionFamilies[lesson][topic])])];
  const offset = (round * initial.length) % order.length;
  return [...order.slice(offset), ...order.slice(0, offset)].slice(0, initial.length);
}

export function makeQuiz(seed, difficulty, selected = [1, 2]) {
  const lessonIds = [...new Set(selected)].sort((a, b) => a - b);
  if (!lessonIds.length || lessonIds.some(id => !Object.hasOwn(lessons, id))) {
    throw new Error('Choose at least one available lesson.');
  }
  const questions = [];
  const prompts = new Set();
  const singleLesson = lessonIds.length === 1;
  const blueprint = singleLesson && quizBlueprints[lessonIds[0]];
  const quizSlots = blueprint && lessons[lessonIds[0]].flatMap(({ topic }) => blueprint[topic].map(family => ({ topic, family })));
  let variation = 0;
  for (let slot = 0; slot < 10; slot++) {
    const lesson = lessonIds[slot % lessonIds.length];
    const sections = lessons[lesson];
    const topic = quizSlots ? quizSlots[slot].topic : sections[Math.floor(slot / lessonIds.length) % sections.length].topic;
    const coverage = quizSlots?.[slot]?.family;
    const family = Array.isArray(coverage) ? coverage[((seed + slot) >>> 0) % coverage.length] : coverage;
    const before = questions.length;
    for (let retry = 0; retry < 256; retry++) {
      const question = generate(lesson, topic, (seed + variation++) >>> 0, difficulty, family);
      if (prompts.has(question.prompt)) continue;
      prompts.add(question.prompt);
      questions.push(question);
      break;
    }
    if (questions.length === before) throw new Error('Couldn’t build a fresh quiz. Try again.');
  }
  return questions;
}
