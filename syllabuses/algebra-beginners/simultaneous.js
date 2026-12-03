export const simultaneousSections = [
  {
    title: 'Read two clues and check a pair', topic: 0,
    prompt: 'Two numbers add to 9. The first is 3 more than the second.',
    exampleTable: {
      caption: 'Compare two possible pairs.', headings: ['x', 'y', 'x + y', 'x − y'], rows: [[6, 3, 9, 3], [5, 4, 9, 1]],
    },
    steps: [
      { label: 'Write the two clues', parts: ['x + y = 9', ' and ', 'x − y = 3'], focus: [0, 2], callout: 'Let x be the first number and y be the second. Both clues use the same two numbers.' },
      { label: 'Check the sum', parts: ['x = 6', ', ', 'y = 3'], focus: [0, 2], callout: 'Put 6 and 3 into the first equation. Their sum is 9.', worked: '6 + 3 = 9. The first clue works.' },
      { label: 'Check the difference', parts: ['6 − 3', ' = 3'], focus: [0], callout: 'Use the same values in the second equation. The pair 5 and 4 also adds to 9, but their difference is 1.', worked: '6 − 3 = 3. The pair x = 6, y = 3 fits both clues.' },
    ],
  },
  {
    title: 'Substitute for one variable', topic: 1,
    prompt: 'Use the clue where a letter is already on its own.',
    steps: [
      { label: 'Find what y equals', parts: ['y = x + 2'], focus: [0], callout: 'The first clue tells you what y stands for. You can put x + 2 in place of y.' },
      { label: 'Replace y', parts: ['x + ', '(x + 2)', ' = 12'], focus: [1], callout: 'The second clue is x + y = 12. Replacing y leaves an equation with only x.', worked: '2x + 2 = 12. Subtract 2 and divide by 2 to get x = 5.' },
      { label: 'Find y and check', parts: ['y = ', '5 + 2'], focus: [1], callout: 'Use x = 5 in the first clue to find y. Then check the original pair.', worked: 'y = 7. Check: 7 = 5 + 2 and 5 + 7 = 12.' },
    ],
  },
  {
    title: 'Eliminate one variable', topic: 2,
    prompt: 'Look for terms that will cancel.',
    steps: [
      { label: 'Spot opposite terms', parts: ['x + y = 9', ' and ', 'x − y = 3'], focus: [0, 2], callout: 'One equation has +y and the other has −y. Adding the equations will cancel those terms.' },
      { label: 'Add both equations', parts: ['(x + y) + (x − y)', ' = ', '9 + 3'], focus: [0, 2], callout: 'Add the left sides and add the right sides. The y terms make zero.', worked: '2x = 12, so x = 6.' },
      { label: 'Find the other value', parts: ['6 + y = 9'], focus: [0], callout: 'Put x = 6 into the first equation. Then check both originals.', worked: 'y = 3. Check: 6 + 3 = 9 and 6 − 3 = 3.' },
      { label: 'Subtract matching terms', parts: ['2x + y = 15', ' and ', 'x + y = 9'], focus: [0, 2], callout: 'Here both equations have +y. Subtract the second equation from the first to cancel y.', worked: '2x − x = 15 − 9, so x = 6. Then y = 3.' },
      { label: 'Stretch: match the terms', parts: ['x + y = 9', ' and ', '3x + 2y = 24'], focus: [0], callout: 'Double every term of the first equation. It becomes 2x + 2y = 18. Now the 2y terms match.', worked: 'Subtract 2x + 2y = 18 from 3x + 2y = 24 to get x = 6. Then y = 3.' },
    ],
  },
];

export const simultaneousQuestionFamilies = {
  0: {
    'pair-sum': ({ a, b, q }) => q(`Check the sum.\nx = ${a}, y = ${b}.\nWhat is x + y?`, a + b,
      'Replace x and y with the given numbers, then add them.', `x + y becomes ${a} + ${b}, which is ${a + b}.`),
    'pair-check': ({ a, b, pick, q }) => {
      const x = a + b;
      const y = a;
      const [candidateX, candidateY] = [[x, y], [x + 1, y - 1], [x + 1, y + 1], [x + 1, y]][pick(0, 3)];
      const sum = x + y;
      const difference = x - y;
      const candidateSum = candidateX + candidateY;
      const candidateDifference = candidateX - candidateY;
      const matches = Number(candidateSum === sum) + Number(candidateDifference === difference);
      return q(`How many equations does the pair satisfy?\nx + y = ${sum}\nx − y = ${difference}\nTry x = ${candidateX}, y = ${candidateY}. Enter 0, 1, or 2.`, matches,
        'Use the given pair in each equation and count how many work.',
        `The pair gives a sum of ${candidateSum} and a difference of ${candidateDifference}. Compare those with ${sum} and ${difference}. The pair works in ${matches} of the 2 equations.`);
    },
  },
  1: {
    'substitute-y': ({ a, b, pair }) => pair(`Solve by substitution.\ny = x + ${b}\nx + y = ${2 * a + b}`, a, a + b,
      `Replace y with x + ${b} in the second equation.`,
      `Substitute to get 2x + ${b} = ${2 * a + b}, so x = ${a}. Then y = ${a + b}. Check both original equations with this pair.`),
    'substitute-x': ({ a, b, pair }) => pair(`Solve by substitution.\nx = y − ${b}\nx + y = ${2 * a + b}`, a, a + b,
      `Replace x with y − ${b} in the second equation.`,
      `Substitute to get 2y − ${b} = ${2 * a + b}. Add ${b} to both sides and divide by 2, so y = ${a + b}. Then x = ${a}.`),
    'substitute-coefficient': ({ a, b, pair }) => pair(`Solve by substitution.\ny = 2x + ${b}\nx + y = ${3 * a + b}`, a, 2 * a + b,
      `Replace y with 2x + ${b}, then collect the x terms.`,
      `Substitute to get 3x + ${b} = ${3 * a + b}, so x = ${a}. Now y = 2 × ${a} + ${b} = ${2 * a + b}.`),
    'substitute-story': ({ a, b, pair }) => pair(`Find the number of books of each type.\nThere are ${2 * a + b} books in total. There are ${b} more adventure books than science books.\nUse x for science books and y for adventure books.`, a, a + b,
      `The total gives x + y = ${2 * a + b}. The difference gives y = x + ${b}.`,
      `Replace y with x + ${b} to get 2x + ${b} = ${2 * a + b}. There are ${a} science books and ${a + b} adventure books.`),
  },
  2: {
    'eliminate-add': ({ a, b, pair }) => pair(`Solve by elimination.\nx + y = ${2 * a + b}\nx − y = ${b}`, a + b, a,
      'Add the equations to cancel +y and −y.',
      `Adding both sides gives 2x = ${2 * (a + b)}, so x = ${a + b}. The first equation then gives y = ${a}.`),
    'eliminate-subtract': ({ a, b, pair }) => pair(`Solve by elimination.\nx + y = ${2 * a + b}\n2x + y = ${3 * a + b}`, a, a + b,
      'Subtract the first equation from the second to cancel the y terms.',
      `The subtraction gives x = ${a}. Substitute into the first equation to get y = ${a + b}.`),
    'eliminate-negative': ({ a, b, pair }) => {
      const total = String(b - a).replace('-', '−');
      return pair(`Solve by elimination.\nx + y = ${total}\nx − y = −${a + b}`, -a, b,
        'Add the equations. Keep the sign on each number.',
        `Adding both sides gives 2x = −${2 * a}, so x = −${a}. The first equation then gives y = ${b}.`);
    },
    'eliminate-matching-y': ({ a, b, pair }) => pair(`Solve by elimination.\nx + 2y = ${3 * a + 2 * b}\n3x + 2y = ${5 * a + 2 * b}`, a, a + b,
      'Subtract the first equation from the second. The 2y terms cancel.',
      `Subtract to get 2x = ${2 * a}, so x = ${a}. Then the first equation gives 2y = ${2 * (a + b)}, so y = ${a + b}.`),
  },
};
