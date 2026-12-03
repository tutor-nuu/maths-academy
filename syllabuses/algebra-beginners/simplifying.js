const groups = [
  { label: 'x terms', values: ['x', 'x', 'x', '−x'] },
  { label: 'Constant', values: ['2'] },
];

export const simplifyingSections = [
  {
    title: 'Spot like terms', topic: 0, prompt: 'Which terms go together?',
    scenes: {
      groups: [['3x', 'like'], [' + '], ['2', 'constant'], [' −x', 'like']],
      powers: [['x', 'powers'], [' and '], ['x²', 'powers']],
    },
    steps: [
      { id: 'like', label: 'Like terms', scene: 'groups', focus: [0, 3], tiles: groups, callout: '3x and −x are both x terms. They have the same letter raised to the same power.' },
      { id: 'constant', label: 'Constant', scene: 'groups', focus: [2], tiles: groups, callout: '2 is a constant. Group it with other constants.' },
      { id: 'powers', label: 'Different powers', scene: 'powers', focus: [0, 2], callout: 'x has power 1. x² means x × x and has power 2. These terms stay separate.' },
    ],
  },
  {
    title: 'Collect like terms', topic: 1, prompt: 'Collect the x terms.',
    scenes: {
      collect: [['3x', 'collect'], [' + 2', 'constant'], [' −x', 'collect']],
      cancel: [['5x', 'cancel'], [' − 5x', 'cancel'], [' + 4']],
    },
    steps: [
      { id: 'collect', label: 'Collect the x terms', scene: 'collect', focus: [0, 2], tiles: [
        { label: 'Before', values: ['x', 'x', 'x', '−x'] },
        { label: 'After', values: ['x', 'x'] },
      ], callout: 'Three copies of x minus one copy leaves two copies.', worked: '3x − x = 2x.' },
      { id: 'constant', label: 'Keep the constant', scene: 'collect', focus: [1], callout: 'The +2 stays by itself. Keep the sign with its term.', worked: '3x + 2 − x = 2x + 2.' },
      { id: 'cancel', label: 'When terms cancel', scene: 'cancel', focus: [0, 1], callout: 'Five copies of x minus five copies leaves zero copies of x.', worked: '5x − 5x + 4 = 4.' },
    ],
  },
  {
    title: 'Multiply algebraic terms', topic: 2, prompt: 'Multiply the numbers, then the letters.',
    scenes: {
      product: [['2', 'numbers'], ['x', 'letters'], [' × '], ['3', 'numbers'], ['x', 'letters']],
      compare: [['2x + 3x', 'compare'], [' and '], ['2x × 3x', 'compare']],
    },
    steps: [
      { id: 'numbers', label: 'Multiply the numbers', scene: 'product', focus: [0, 3], callout: '2 × 3 = 6. That gives the coefficient.' },
      { id: 'letters', label: 'Multiply the letters', scene: 'product', focus: [1, 4], callout: 'x × x = x². Put the coefficient and the letter part together.', worked: '2x × 3x = 6x².' },
      { id: 'compare', label: 'Compare with addition', scene: 'compare', focus: [0, 2], callout: 'Addition counts copies of x. Multiplication multiplies one x by another x.', worked: '2x + 3x = 5x. 2x × 3x = 6x².' },
    ],
  },
];

const signed = number => String(number).replace('-', '−');
const square = letter => `${letter}²`;

export const simplifyingQuestionFamilies = {
  0: {
    'match-letter': ({ a, b, letter, choose }) => {
      const answer = `${b}${letter}`;
      const other = letter === 'x' ? 'y' : 'x';
      return choose(`Which term is like ${a}${letter}?`, answer, [`${b}${other}`, String(b)],
        'Look at the letter and its power.', `${answer} and ${a}${letter} both have ${letter} to the first power.`);
    },
    'match-power': ({ a, b, letter, choose }) => {
      const answer = `${b}${square(letter)}`;
      return choose(`Which term is like ${a}${square(letter)}?`, answer, [`${b}${letter}`, String(b)],
        `Look for another term with ${letter} squared.`, `${answer} and ${a}${square(letter)} have the same letter and power.`);
    },
    'match-constant': ({ a, b, letter, choose }) =>
      choose(`Which term is like the constant −${a}?`, String(b), [`${b}${letter}`, `${b}${square(letter)}`],
        'A constant has no variable.', `${b} and −${a} are both constants, so they can be grouped together.`),
  },
  1: {
    'collect-sum': ({ a, b, letter, collected }) =>
      collected(`Collect like terms: ${a}${letter} + ${b}${letter}.`, `${a + b}${letter}`,
        `Add the numbers in front of ${letter}.`, `${a} copies of ${letter} plus ${b} copies gives ${a + b}${letter}.`),
    'collect-constant': ({ a, b, c, letter, collected }) =>
      collected(`Collect like terms: ${a}${letter} + ${c} + ${b}${letter}.`, `${a + b}${letter} + ${c}`,
        `Group the two ${letter} terms. Keep ${c} separate.`, `Add ${a} and ${b} to get ${a + b}${letter}. Keep the constant ${c}.`),
    'collect-negative': ({ a, b, c, letter, collected }) =>
      collected(`Collect like terms: ${a}${letter} + ${c} − ${a + b}${letter}.`, `−${b}${letter} + ${c}`,
        `Keep the minus sign with ${a + b}${letter}.`, `${a} − ${a + b} = ${signed(-b)}, so the ${letter} terms make −${b}${letter}. Keep the constant ${c}.`),
    'collect-cancel': ({ a, b, letter, collected }) =>
      collected(`Collect like terms: ${a}${letter} − ${a}${letter} + ${b}.`, String(b),
        `What do you get when you take away all ${a} copies of ${letter}?`, `The ${letter} terms cancel to zero. Only ${b} is left.`),
  },
  2: {
    'multiply-number': ({ a, b, letter, collected }) =>
      collected(`Multiply and simplify: ${a} × ${b}${letter}.`, `${a * b}${letter}`,
        'Multiply the two numbers and keep the letter.', `${a} × ${b} = ${a * b}. The result is ${a * b}${letter}.`),
    'multiply-letters': ({ a, b, letter, collected }) =>
      collected(`Multiply and simplify: ${a}${letter} × ${b}${letter}.`, `${a * b}${square(letter)}`,
        `Multiply the numbers first. Then write ${letter} × ${letter} as ${square(letter)}.`,
        `${a} × ${b} = ${a * b}, and ${letter} × ${letter} = ${square(letter)}. The product is ${a * b}${square(letter)}.`),
    'multiply-negative': ({ a, b, letter, collected }) =>
      collected(`Multiply and simplify: (−${a}${letter}) × ${b}${letter}.`, `−${a * b}${square(letter)}`,
        'The signs differ. Work out the number and letter parts separately.',
        `The coefficient is −${a * b}. The letter part is ${square(letter)}, so the product is −${a * b}${square(letter)}.`),
  },
};
