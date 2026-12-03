const MAX_DEGREE = 6;
const MAX_COEFFICIENT = 10n ** 18n;
const INPUT_HELP = 'Enter an expression using the given letter, whole numbers, and +, −, × or powers.';
const LIMIT_HELP = 'Use smaller numbers or powers in your answer.';

function parse(input, variable) {
  if (input.length > 120) throw new Error('Enter a shorter expression.');
  const normalized = input.replaceAll('−', '-').replace(/[×·∗]/g, '*')
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, digits => `^${Array.from(digits, digit => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(digit)).join('')}`);
  const tokens = normalized.match(/\d+|[^\s]/gu) ?? [];
  let index = 0;

  function expression() {
    let node = product();
    while (tokens[index] === '+' || tokens[index] === '-') {
      const kind = tokens[index++];
      node = { kind, left: node, right: product() };
    }
    return node;
  }

  function product() {
    let node = signed();
    while (tokens[index] === '*' || tokens[index] === '(' || tokens[index] === variable) {
      if (tokens[index] === '*') index++;
      node = { kind: '*', left: node, right: signed() };
    }
    return node;
  }

  function signed() {
    const token = tokens[index];
    if (token === '-' || token === '+') {
      index++;
      return { kind: 'sign', negative: token === '-', base: signed() };
    }
    const base = atom();
    if (tokens[index] !== '^') return base;
    index++;
    const grouped = tokens[index] === '(' || tokens[index] === '{';
    const close = grouped ? { '(': ')', '{': '}' }[tokens[index++]] : null;
    const exponent = tokens[index++] ?? '';
    if (!/^\d+$/.test(exponent) || (close && tokens[index++] !== close)) {
      throw new Error('Use a whole-number power such as x².');
    }
    if (Number(exponent) > MAX_DEGREE) throw new Error(LIMIT_HELP);
    return { kind: 'power', base, exponent: Number(exponent) };
  }

  function atom() {
    const token = tokens[index++] ?? '';
    if (token === variable) return { kind: 'variable' };
    if (/^\d+$/.test(token)) {
      if (token.length > 8) throw new Error(LIMIT_HELP);
      return { kind: 'number', value: BigInt(token) };
    }
    if (token === '(') {
      const node = expression();
      if (tokens[index++] !== ')') throw new Error('Close the brackets in your answer.');
      return node;
    }
    throw new Error(INPUT_HELP);
  }

  const node = expression();
  if (index !== tokens.length) throw new Error(INPUT_HELP);
  return node;
}

function addCoefficient(terms, degree, value) {
  const total = (terms.get(degree) ?? 0n) + value;
  if (degree > MAX_DEGREE || total > MAX_COEFFICIENT || total < -MAX_COEFFICIENT) throw new Error(LIMIT_HELP);
  if (total === 0n) terms.delete(degree);
  else terms.set(degree, total);
}

function multiply(left, right) {
  const terms = new Map();
  for (const [leftDegree, leftValue] of left) {
    for (const [rightDegree, rightValue] of right) addCoefficient(terms, leftDegree + rightDegree, leftValue * rightValue);
  }
  return terms;
}

function coefficients(node) {
  switch (node.kind) {
    case 'number': return node.value === 0n ? new Map() : new Map([[0, node.value]]);
    case 'variable': return new Map([[1, 1n]]);
    case 'sign': {
      const terms = coefficients(node.base);
      return node.negative ? new Map([...terms].map(([degree, value]) => [degree, -value])) : terms;
    }
    case 'power': {
      const base = coefficients(node.base);
      let terms = new Map([[0, 1n]]);
      for (let i = 0; i < node.exponent; i++) terms = multiply(terms, base);
      return terms;
    }
    case '*': return multiply(coefficients(node.left), coefficients(node.right));
    default: {
      const left = coefficients(node.left);
      for (const [degree, value] of coefficients(node.right)) {
        addCoefficient(left, degree, node.kind === '-' ? -value : value);
      }
      return left;
    }
  }
}

function unsigned(node) {
  return node.kind === 'sign' ? unsigned(node.base) : node;
}

function variableDegree(node) {
  const term = unsigned(node);
  if (term.kind === 'variable') return 1;
  return term.kind === 'power' && term.base.kind === 'variable' && term.exponent >= 2 ? term.exponent : null;
}

function writtenDegree(node) {
  const term = unsigned(node);
  if (term.kind === 'number') return term.value === 0n ? null : 0;
  if (term.kind !== '*') return variableDegree(term);
  const left = unsigned(term.left);
  const right = unsigned(term.right);
  if (left.kind === 'number' && left.value > 0n) return variableDegree(right);
  if (right.kind === 'number' && right.value > 0n) return variableDegree(left);
  return null;
}

function isCollected(node) {
  const degrees = new Set();
  function distinctTerms(term) {
    if (term.kind === '+' || term.kind === '-') return distinctTerms(term.left) && distinctTerms(term.right);
    const degree = writtenDegree(term);
    if (degree === null || degrees.has(degree)) return false;
    degrees.add(degree);
    return true;
  }
  const term = unsigned(node);
  return (term.kind === 'number' && term.value === 0n) || distinctTerms(node);
}

function gcd(left, right) {
  while (right !== 0n) [left, right] = [right, left % right];
  return left;
}

function hasGreatestCommonFactor(node, target) {
  if (node.kind !== '*' || target.size < 2) return false;
  const degree = Math.min(...target.keys());
  let common = 0n;
  for (const value of target.values()) common = gcd(common, value < 0n ? -value : value);
  function matches(factor, inside) {
    return writtenDegree(factor) === degree && coefficients(factor).get(degree) === common && isCollected(inside);
  }
  return matches(node.left, node.right) || matches(node.right, node.left);
}

export function gradePolynomial(input, expected, { type, variable }) {
  const answer = parse(input, variable);
  const actual = coefficients(answer);
  const target = coefficients(parse(expected, variable));
  const equal = actual.size === target.size && [...target].every(([degree, value]) => actual.get(degree) === value);
  if (!equal) return 'incorrect';
  if (type === 'factored-polynomial') return hasGreatestCommonFactor(answer, target) ? 'correct' : 'needs-factoring';
  if (isCollected(answer)) return 'correct';
  return type === 'expanded-polynomial' ? 'needs-expanding' : 'needs-collecting';
}
