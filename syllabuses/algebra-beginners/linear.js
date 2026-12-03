export const linearSections = [
  {
    title: 'Solve one-step equations', topic: 0, prompt: 'Keep both sides equal.',
    steps: [
      { label: 'Read the balance', parts: ['x + 3', ' = ', '8'], focus: [0, 2], tiles: [
        { label: 'Left side', values: ['x', '+3'] }, { label: 'Right side', values: ['8'] },
      ], callout: 'The sides have the same value. We want x on its own.' },
      { label: 'Undo addition', parts: ['x + 3', ' − 3', ' = ', '8', ' − 3'], focus: [1, 4], callout: 'Subtract 3 from both sides. Taking the same amount away keeps the sides equal.', worked: 'x = 5.' },
      { label: 'Undo multiplication', parts: ['4x', ' = ', '20'], focus: [0], callout: '4x means 4 times x. Divide both sides by 4 to leave x on its own.', worked: '4x ÷ 4 = 20 ÷ 4, so x = 5.' },
      { label: 'Undo division', parts: ['x ÷ 3', ' = ', '4'], focus: [0], callout: 'Multiply both sides by 3. This undoes dividing x by 3.', worked: 'x = 4 × 3 = 12.' },
    ],
  },
  {
    title: 'Solve two-step equations', topic: 1, prompt: 'Two equal packs and 3 loose cards make 11 cards.',
    steps: [
      { label: 'Draw the groups', parts: ['2x', ' + 3', ' = 11'], focus: [0, 1], strip: { parts: ['x cards', 'x cards', '3 loose'], total: '11 cards total' }, callout: 'Let x be the number of cards in one pack. Two packs give 2x, and the loose cards add 3.' },
      { label: 'Take away the loose cards', parts: ['2x + 3', ' − 3', ' = ', '11 − 3'], focus: [1, 3], callout: 'Subtract 3 from both sides. The two packs have 8 cards altogether.', worked: '2x = 8.' },
      { label: 'Share equally', parts: ['2x ÷ 2', ' = ', '8 ÷ 2'], focus: [0, 2], callout: 'Divide both sides by 2. Each pack has 4 cards.', worked: 'x = 4. Check: 2 × 4 + 3 = 11.' },
    ],
  },
  {
    title: 'Solve equations with brackets', topic: 2, prompt: 'Expand the bracket, then solve.',
    steps: [
      { label: 'Expand', parts: ['2', '(x + 3)', ' = 14'], focus: [0, 1], callout: 'The 2 multiplies both terms inside the bracket.', worked: '2(x + 3) = 2x + 6, so 2x + 6 = 14.' },
      { label: 'Undo addition', parts: ['2x + 6 − 6', ' = ', '14 − 6'], focus: [0, 2], callout: 'Subtract 6 from both sides.', worked: '2x = 8.' },
      { label: 'Divide and check', parts: ['2x ÷ 2', ' = ', '8 ÷ 2'], focus: [0, 2], callout: 'Divide both sides by 2. Put the result back into the original equation to check.', worked: 'x = 4. Check: 2(4 + 3) = 14.' },
    ],
  },
  {
    title: 'Solve with the variable on both sides', topic: 3, prompt: 'Which x terms can you remove from both sides?',
    steps: [
      { label: 'Spot the x terms', parts: ['5x', ' + 2 = ', '3x', ' + 10'], focus: [0, 2], callout: 'Both sides contain x terms. There are at least three copies of x on each side.' },
      { label: 'Remove the same x terms', parts: ['5x + 2 − 3x', ' = ', '3x + 10 − 3x'], focus: [0, 2], callout: 'Subtract 3x from both sides. The 3x terms on the right cancel.', worked: '2x + 2 = 10.' },
      { label: 'Solve and check', parts: ['2x + 2', ' = 10'], focus: [0], callout: 'Subtract 2 from both sides, then divide by 2. Check both sides of the original equation.', worked: '2x = 8, so x = 4. Both 5 × 4 + 2 and 3 × 4 + 10 equal 22.' },
    ],
  },
  {
    title: 'Review ordinary fractions', topic: 4, prompt: 'Each strip is one whole split into equal parts.',
    steps: [
      { label: 'Same amount', parts: ['1/2', ' = ', '2/4'], focus: [0, 2], fractionStrips: [[1, 2], [2, 4]], callout: 'One half and two quarters cover the same amount. Multiply the top and bottom of 1/2 by 2.' },
      { label: 'Add or subtract', parts: ['1/2', ' + ', '1/4'], focus: [0, 2], fractionStrips: [[2, 4], [1, 4], [3, 4]], callout: 'Use parts of the same size. Rename 1/2 as 2/4, then add or subtract the tops.', worked: '2/4 + 1/4 = 3/4. For subtraction, 2/4 − 1/4 = 1/4.' },
      { label: 'Multiply fractions', parts: ['1/2', ' × ', '1/3'], focus: [0, 2], fractionStrips: [[1, 3], [1, 6]], callout: 'Half of one third is one sixth. Multiply the tops and multiply the bottoms.', worked: '1/2 × 1/3 = 1/6.' },
      { label: 'Divide fractions', parts: ['½', ' ÷ ', '¼'], focus: [0, 2], fractionStrips: [[2, 4], [1, 4]], callout: 'How many quarters fit in one half? Two. To calculate it, multiply by the reciprocal of 1/4, which is 4.', worked: '½ ÷ ¼ = ½ × 4 = 2.' },
    ],
  },
];

function fraction(top, bottom) {
  let left = top;
  let right = bottom;
  while (right) [left, right] = [right, left % right];
  return bottom === left ? String(top / left) : `${top / left}/${bottom / left}`;
}

export const linearQuestionFamilies = {
  0: {
    'linear-add': ({ a, b, letter, q }) => q(`Find ${letter}: ${letter} + ${a} = ${a + b}.`, b,
      `Undo adding ${a}.`, `Subtract ${a} from both sides. That leaves ${letter} = ${b}.`),
    'linear-subtract': ({ a, b, letter, q }) => q(`Find ${letter}: ${letter} − ${a} = ${b}.`, a + b,
      `Undo subtracting ${a}.`, `Add ${a} to both sides. That leaves ${letter} = ${a + b}.`),
    'linear-multiply': ({ a, b, letter, q }) => q(`Find ${letter}: ${a}${letter} = ${a * b}.`, b,
      `Undo multiplying by ${a}.`, `Divide both sides by ${a}. That leaves ${letter} = ${b}.`),
    'linear-divide': ({ a, b, letter, q }) => q(`Find ${letter}: ${letter} ÷ ${a} = ${b}.`, a * b,
      `Undo dividing by ${a}.`, `Multiply both sides by ${a}. That leaves ${letter} = ${a * b}.`),
  },
  1: {
    'linear-two-add': ({ a, b, c, letter, q }) => q(`Find ${letter}: ${a}${letter} + ${b} = ${a * c + b}.`, c,
      `Subtract ${b} from both sides first.`, `Subtract ${b} from both sides to get ${a}${letter} = ${a * c}. Divide by ${a} to get ${letter} = ${c}.`),
    'linear-two-subtract': ({ a, b, c, letter, q }) => q(`Find ${letter}: ${a}${letter} − ${b} = ${a * (c + b) - b}.`, c + b,
      `Add ${b} to both sides first.`, `Add ${b} to both sides to get ${a}${letter} = ${a * (c + b)}. Divide by ${a} to get ${letter} = ${c + b}.`),
    'linear-packs': ({ a, b, c, q }) => q(`${a} identical packs and ${b} loose cards make ${a * c + b} cards. How many cards are in one pack?`, c,
      `Take away the ${b} loose cards. Then share the rest equally among ${a} packs.`,
      `Let x be the cards in one pack. ${a}x + ${b} = ${a * c + b}. Subtract ${b} to get ${a}x = ${a * c}, then divide by ${a}. One pack has ${c} cards.`),
  },
  2: {
    'linear-bracket-add': ({ a, b, c, letter, q }) => q(`Find ${letter}: ${a}(${letter} + ${b}) = ${a * (b + c)}.`, c,
      `Expand the bracket by multiplying both terms by ${a}.`,
      `${a}${letter} + ${a * b} = ${a * (b + c)}. Subtract ${a * b} to get ${a}${letter} = ${a * c}, then divide by ${a}. ${letter} = ${c}.`),
    'linear-bracket-subtract': ({ a, b, c, letter, q }) => q(`Find ${letter}: ${a}(${letter} − ${b}) = ${a * c}.`, b + c,
      `Expand the bracket. Keep the minus sign with ${b}.`,
      `${a}${letter} − ${a * b} = ${a * c}. Add ${a * b} to get ${a}${letter} = ${a * (b + c)}, then divide by ${a}. ${letter} = ${b + c}.`),
  },
  3: {
    'linear-both-positive': ({ a, b, c, letter, q }) => q(`Find ${letter}: ${a + b}${letter} + ${c} = ${b}${letter} + ${a * b + c}.`, b,
      `Subtract ${b}${letter} from both sides first.`,
      `Subtract ${b}${letter} from both sides to get ${a}${letter} + ${c} = ${a * b + c}. Subtract ${c}, then divide by ${a}. ${letter} = ${b}.`),
    'linear-both-negative': ({ a, b, c, letter, q }) => q(`Find ${letter}: ${a + b}${letter} + ${a * c + b} = ${b}${letter} + ${b}.`, -c,
      `Subtract ${b}${letter} from both sides first.`,
      `Subtract ${b}${letter}, then subtract ${a * c + b} from both sides. That gives ${a}${letter} = −${a * c}. Divide by ${a} to get ${letter} = −${c}.`),
  },
  4: {
    'fraction-equivalent': ({ a, b, q }) => q(`Complete the equivalent fraction: 1/${a} = ?/${a * b}. What goes in the top?`, b,
      `The bottom was multiplied by ${b}. Do the same to the top.`, `1 × ${b} = ${b}, so 1/${a} = ${b}/${a * b}.`),
    'fraction-denominator': ({ a, b, q }) => q(`Find the smallest common denominator for 1/${a} and 1/${a * b}.`, a * b,
      `Check whether ${a * b} is a multiple of both denominators.`, `The larger denominator, ${a * b}, is already a multiple of ${a}.`),
    'fraction-add': ({ a, b, q }) => q(`Calculate 1/${a} + 1/${a * b}.`, fraction(b + 1, a * b),
      `Rename 1/${a} as ${b}/${a * b} first.`, `Add ${b}/${a * b} and 1/${a * b}. That gives ${fraction(b + 1, a * b)}.`),
    'fraction-subtract': ({ a, b, q }) => q(`Calculate 1/${a} − 1/${a * b}.`, fraction(b - 1, a * b),
      'Use the same denominator before you subtract.', `Rename 1/${a} as ${b}/${a * b}. Subtract 1/${a * b} to get ${fraction(b - 1, a * b)}.`),
    'fraction-multiply': ({ a, b, q }) => q(`Calculate (1/${a}) × (${b}/${b + 1}).`, fraction(b, a * (b + 1)),
      'Multiply the tops. Then multiply the bottoms.', `The new top is ${b} and the new bottom is ${a * (b + 1)}. The answer is ${fraction(b, a * (b + 1))}.`),
    'fraction-divide': ({ a, b, q }) => q(`Calculate (1/${a}) ÷ (1/${b}).`, fraction(b, a),
      `Multiply by ${b}, the reciprocal of 1/${b}.`, `1/${a} × ${b} = ${fraction(b, a)}.`),
  },
};
