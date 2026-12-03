export const expandingSections = [
  {
    title: 'Multiply every term in one bracket', topic: 0, prompt: 'What does the 3 multiply?',
    scenes: { bracket: [['3', 'groups'], ['('], ['x', 'letter'], [' + '], ['2', 'constant'], [')']] },
    steps: [
      { id: 'groups', label: 'Three groups', scene: 'bracket', focus: [0], callout: 'The 3 means three groups of x + 2. Each group has an x and a 2.', tiles: [
        { label: 'Group 1', values: ['x', '2'] }, { label: 'Group 2', values: ['x', '2'] }, { label: 'Group 3', values: ['x', '2'] },
      ] },
      { id: 'letter', label: 'Multiply the x', scene: 'bracket', focus: [0, 2], callout: 'The 3 multiplies x. Three copies of x give 3x.', worked: '3 × x = 3x.' },
      { id: 'constant', label: 'Multiply the 2', scene: 'bracket', focus: [0, 4], callout: 'The same 3 multiplies 2. Put the two products together.', worked: '3 × 2 = 6, so 3(x + 2) = 3x + 6.' },
    ],
  },
  {
    title: 'Expand with subtraction and negative multipliers', topic: 1, prompt: 'Keep each sign with its term.',
    scenes: { bracket: [['−2', 'sign'], ['('], ['x', 'first'], [' '], ['−3', 'second'], [')']] },
    steps: [
      { id: 'sign', label: 'Keep the signs', scene: 'bracket', focus: [0, 4], callout: 'The outside multiplier is −2. Inside the bracket, the two terms are x and −3.' },
      { id: 'first', label: 'Multiply the first term', scene: 'bracket', focus: [0, 2], callout: 'Multiply −2 by x. Keep the negative sign.', worked: '(−2) × x = −2x.' },
      { id: 'second', label: 'Multiply the second term', scene: 'bracket', focus: [0, 4], callout: 'Multiply −2 by −3. Two negative numbers give a positive product.', worked: '(−2) × (−3) = 6, so −2(x − 3) = −2x + 6.' },
    ],
  },
  {
    title: 'Expand two simple brackets', topic: 2, prompt: 'Find all four products.',
    scenes: {
      brackets: [['(x + 2)'], ['(x + 3)']],
      products: [['x²'], [' + 3x', 'collect'], [' + 2x', 'collect'], [' + 6']],
    },
    productGrid: {
      rows: ['x', '2'], columns: ['x', '3'],
      cells: [[['x²', 'square'], ['3x', 'middle']], [['2x', 'middle'], ['6', 'constant']]],
    },
    steps: [
      { id: 'square', label: 'Multiply x by x', scene: 'brackets', focus: [0, 1], callout: 'The top-left cell multiplies the two x terms. That gives x².' },
      { id: 'middle', label: 'Find the middle terms', scene: 'brackets', focus: [0, 1], callout: 'The other products with x are x × 3 and 2 × x. That gives 3x and 2x.' },
      { id: 'constant', label: 'Multiply the numbers', scene: 'brackets', focus: [0, 1], callout: 'The bottom-right cell multiplies 2 by 3. That gives 6.' },
      { id: 'collect', label: 'Collect the middle terms', scene: 'products', focus: [1, 2], callout: 'Add the four products. Only the two x terms collect together.', worked: 'x² + 3x + 2x + 6 = x² + 5x + 6.' },
    ],
  },
];

export const expandingQuestionFamilies = {
  0: {
    'expand-single': ({ a, b, letter, expanded }) =>
      expanded(`Expand and simplify: ${a}(${letter} + ${b}).`, `${a}${letter} + ${a * b}`,
        `Multiply ${a} by both terms in the bracket.`, `${a} × ${letter} = ${a}${letter}, and ${a} × ${b} = ${a * b}.`),
    'expand-coefficient': ({ a, b, c, letter, expanded }) =>
      expanded(`Expand and simplify: ${a}(${b}${letter} + ${c}).`, `${a * b}${letter} + ${a * c}`,
        `Multiply ${a} by ${b}${letter} and by ${c}.`, `The products are ${a * b}${letter} and ${a * c}, so the result is ${a * b}${letter} + ${a * c}.`),
    'single-constant': ({ a, b, letter, q }) =>
      q(`What is the constant after expanding ${a}(${letter} + ${b})?`, a * b,
        `Multiply the outside ${a} by the number ${b}.`, `${a} × ${b} = ${a * b}, so the constant is ${a * b}.`),
    'choose-both-products': ({ a, b, letter, choose }) =>
      choose(`Which expression expands ${a}(${letter} + ${b})?`, `${a}${letter} + ${a * b}`,
        [`${a}${letter} + ${b}`, `${letter} + ${a * b}`], `Multiply both terms by ${a}.`,
        `Multiply ${letter} by ${a} and ${b} by ${a}. This gives ${a}${letter} + ${a * b}.`),
  },
  1: {
    'expand-subtraction': ({ a, b, letter, expanded }) =>
      expanded(`Expand and simplify: ${a}(${letter} − ${b}).`, `${a}${letter} − ${a * b}`,
        `Multiply ${a} by ${letter}, then by −${b}.`, `The products are ${a}${letter} and −${a * b}. The result is ${a}${letter} − ${a * b}.`),
    'expand-negative-plus': ({ a, b, letter, expanded }) =>
      expanded(`Expand and simplify: −${a}(${letter} + ${b}).`, `−${a}${letter} − ${a * b}`,
        `Multiply both terms by −${a}.`, `The products are −${a}${letter} and −${a * b}. The result is −${a}${letter} − ${a * b}.`),
    'expand-negative-minus': ({ a, b, letter, expanded }) =>
      expanded(`Expand and simplify: −${a}(${letter} − ${b}).`, `−${a}${letter} + ${a * b}`,
        `Think about the signs in (−${a}) × (−${b}).`, `The products are −${a}${letter} and ${a * b}. The result is −${a}${letter} + ${a * b}.`),
  },
  2: {
    'expand-double': ({ a, b, letter, expanded }) => {
      const first = 1 + a % 5;
      const second = 1 + b % 5;
      return expanded(`Expand and simplify: (${letter} + ${first})(${letter} + ${second}).`,
        `${letter}² + ${first + second}${letter} + ${first * second}`, 'Multiply each term in the first bracket by both terms in the second.',
        `The products are ${letter}², ${second}${letter}, ${first}${letter} and ${first * second}. Collect the middle terms to get ${first + second}${letter}.`);
    },
    'double-middle': ({ a, b, letter, q }) => {
      const first = 1 + a % 5;
      const second = 1 + b % 5;
      return q(`What is the coefficient of ${letter} after expanding (${letter} + ${first})(${letter} + ${second})?`, first + second,
        `Find the two products that each contain one ${letter}.`, `${second}${letter} + ${first}${letter} = ${first + second}${letter}. The coefficient is ${first + second}.`);
    },
    'double-constant': ({ a, b, letter, q }) => {
      const first = 1 + a % 5;
      const second = 1 + b % 5;
      return q(`What is the constant after expanding (${letter} + ${first})(${letter} + ${second})?`, first * second,
        'Multiply the terms that have no letter.', `${first} × ${second} = ${first * second}, so the constant is ${first * second}.`);
    },
  },
};
