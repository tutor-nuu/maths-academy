export const factorisingSections = [
  {
    title: 'Find common factors', topic: 0, prompt: 'Which numbers divide both 12 and 18 exactly?',
    scenes: { numbers: [['12', 'factors'], [' and '], ['18', 'factors']], common: [['1, 2, 3 and ', 'common'], ['6', 'greatest']] },
    steps: [
      { id: 'factors', label: 'List the factors', scene: 'numbers', focus: [0, 2], tiles: [
        { label: 'Factors of 12', values: ['1', '2', '3', '4', '6', '12'] },
        { label: 'Factors of 18', values: ['1', '2', '3', '6', '9', '18'] },
      ], callout: 'A factor divides a number exactly. For example, 12 ÷ 4 = 3, so 4 is a factor of 12.' },
      { id: 'common', label: 'Find the shared numbers', scene: 'common', focus: [0, 1], callout: '1, 2, 3 and 6 are in both lists. We call them common factors.' },
      { id: 'greatest', label: 'Choose the greatest', scene: 'common', focus: [1], callout: '6 is the largest number in both lists. It is the greatest common factor.', worked: '12 ÷ 6 = 2 and 18 ÷ 6 = 3.' },
    ],
  },
  {
    title: 'Factorise with a common number', topic: 1, prompt: 'Take one factor out of both terms.',
    scenes: {
      expression: [['12x', 'divide'], [' + '], ['18', 'divide']],
      factorised: [['6', 'outside'], ['('], ['2x + 3', 'check'], [')']],
      partial: [['2', 'complete'], ['('], ['6x + 9', 'complete'], [')']],
    },
    steps: [
      { id: 'divide', label: 'Divide both terms', scene: 'expression', focus: [0, 2], callout: '6 divides both terms. Divide each term by 6 to find what stays inside the bracket.', worked: '12x ÷ 6 = 2x. 18 ÷ 6 = 3.' },
      { id: 'outside', label: 'Write the factor outside', scene: 'factorised', focus: [0], callout: 'Put 6 outside the bracket. Put 2x and 3 inside.', worked: '12x + 18 = 6(2x + 3).' },
      { id: 'check', label: 'Expand to check', scene: 'factorised', focus: [0, 2], callout: 'Multiply both terms inside by 6. You get the expression you started with.', worked: '6 × 2x + 6 × 3 = 12x + 18.' },
      { id: 'complete', label: 'Check the factor is greatest', scene: 'partial', focus: [0, 2], callout: 'Taking out 2 gives the right value. Both terms inside still share 3, so take out 2 × 3 instead.', worked: '2(6x + 9) = 6(2x + 3).' },
    ],
  },
  {
    title: 'Factorise with a shared letter', topic: 2, prompt: 'What number and letter do both terms share?',
    scenes: { expression: [['4x²', 'shared'], [' + '], ['8x', 'shared']], factorised: [['4x', 'outside'], ['('], ['x + 2', 'inside'], [')']] },
    steps: [
      { id: 'shared', label: 'Find the shared factor', scene: 'expression', focus: [0, 2], callout: '4 divides both coefficients. Both terms also contain at least one x. Together they share 4x.' },
      { id: 'outside', label: 'Write 4x outside', scene: 'factorised', focus: [0], callout: 'Write 4x once outside the bracket.', worked: '4x × x makes 4x². 4x × 2 makes 8x.' },
      { id: 'inside', label: 'Read what stays inside', scene: 'factorised', focus: [2], callout: 'The leftover terms are x and 2. Keep their signs when you write the bracket.', worked: '4x² + 8x = 4x(x + 2). If the second term is −8x, the bracket is x − 2.' },
    ],
  },
];

const instruction = 'Factorise fully using a common factor with a positive coefficient';

export const factorisingQuestionFamilies = {
  0: {
    'common-divisor': ({ a, b, choose }) =>
      choose(`Which number divides both ${a * b} and ${a * (b + 1)} exactly?`, String(a),
        [String(a * b), String(a * (b + 1))], 'Test whether each choice divides both numbers exactly.',
        `Dividing the two numbers by ${a} gives ${b} and ${b + 1}. So ${a} is a common factor.`),
    'greatest-divisor': ({ a, b, q }) =>
      q(`Find the greatest common factor of ${a * b} and ${a * (b + 1)}.`, a,
        'Look for the largest number that divides both exactly.',
        `Both are multiples of ${a}. They are consecutive multiples, and their difference is ${a}. The greatest common factor is ${a}.`),
  },
  1: {
    'factor-sum': ({ a, b, letter, factored }) =>
      factored(`${instruction}: ${a * b}${letter} + ${a * (b + 1)}.`, `${a}(${b}${letter} + ${b + 1})`,
        'Find the greatest common factor of both numbers, then divide both terms by it.',
        `Both terms share ${a}. Taking out ${a} leaves ${b}${letter} and ${b + 1}, so the answer is ${a}(${b}${letter} + ${b + 1}).`),
    'factor-difference': ({ a, b, letter, factored }) =>
      factored(`${instruction}: ${a * (b + 1)}${letter} − ${a * b}.`, `${a}(${b + 1}${letter} − ${b})`,
        'Find the greatest common factor. Keep the minus sign when dividing the second term.',
        `Both terms share ${a}. Taking out ${a} leaves ${b + 1}${letter} and −${b}, giving ${a}(${b + 1}${letter} − ${b}).`),
    'choose-greatest-factor': ({ a, b, letter, choose }) => {
      const factor = 2 * a;
      return choose(`Which takes out the greatest common factor of ${factor * b}${letter} + ${factor * (b + 1)}?`,
        `${factor}(${b}${letter} + ${b + 1})`, [`${a}(${2 * b}${letter} + ${2 * (b + 1)})`, `${factor}(${b}${letter} − ${b + 1})`],
        'Look for the largest factor outside and check that expanding gives the original.',
        `${factor} is the greatest common factor. Taking out only ${a} leaves both numbers inside divisible by 2.`);
    },
    'check-by-expanding': ({ a, b, letter, expanded }) =>
      expanded(`Expand to check the factors: ${a}(${b}${letter} + ${b + 1}).`, `${a * b}${letter} + ${a * (b + 1)}`,
        `Multiply ${a} by each term inside the bracket.`, `The products are ${a * b}${letter} and ${a * (b + 1)}. Add them to check the factorisation.`),
  },
  2: {
    'factor-letter': ({ a, b, letter, factored }) =>
      factored(`${instruction}: ${a * b}${letter}² + ${a * (b + 1)}${letter}.`, `${a}${letter}(${b}${letter} + ${b + 1})`,
        `Look for a common number and a common ${letter}.`,
        `Both terms share ${a}${letter}. Divide by it to get ${b}${letter} and ${b + 1}. The answer is ${a}${letter}(${b}${letter} + ${b + 1}).`),
    'factor-letter-difference': ({ a, b, letter, factored }) =>
      factored(`${instruction}: ${a * (b + 1)}${letter}² − ${a * b}${letter}.`, `${a}${letter}(${b + 1}${letter} − ${b})`,
        `Find what both terms share, and keep the minus sign with the second term.`,
        `Take out ${a}${letter}. The leftover terms are ${b + 1}${letter} and −${b}, giving ${a}${letter}(${b + 1}${letter} − ${b}).`),
    'factor-letter-only': ({ b, letter, factored }) =>
      factored(`${instruction}: ${b}${letter}² + ${b + 1}${letter}.`, `${letter}(${b}${letter} + ${b + 1})`,
        `The two numbers have no common factor larger than 1. Look at the letters.`,
        `Both terms share ${letter}. Taking it out gives ${letter}(${b}${letter} + ${b + 1}).`),
    'shared-letter': ({ b, letter, choose }) =>
      choose(`Which is a factor of both ${b}${letter}² and ${b + 1}${letter}?`, letter, [`${letter}²`, `${b}${letter}`],
        'Check what divides each term, including the one with only one copy of the letter.',
        `Both terms have at least one copy of ${letter}. Only the first has two copies, so their common letter factor is ${letter}.`),
  },
};
