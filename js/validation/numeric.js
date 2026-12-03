function rational(n, d = 1n) {
  if (d === 0n) throw new Error('Division by zero is undefined.');
  let a = n < 0n ? -n : n;
  let b = d < 0n ? -d : d;
  while (b !== 0n) [a, b] = [b, a % b];
  const sign = d < 0n ? -1n : 1n;
  return [sign * n / a, sign * d / a];
}

const operators = {
  '+': ([n, d], [m, e]) => rational(n * e + m * d, d * e),
  '-': ([n, d], [m, e]) => rational(n * e - m * d, d * e),
  '*': ([n, d], [m, e]) => rational(n * m, d * e),
  '/': ([n, d], [m, e]) => rational(n * e, d * m),
};

export function parseNumber(input) {
  if (input.length > 160) throw new Error('Enter a shorter answer.');
  const tokens = input.replaceAll('−', '-').replaceAll('×', '*').replaceAll('÷', '/')
    .match(/(?:\d+(?:\.\d*)?|\.\d+)|\s+|./gu)?.filter(token => !/^\s+$/u.test(token)) ?? [];
  let index = 0;

  function expression(next, allowed) {
    let result = next();
    while (allowed.includes(tokens[index])) {
      const operator = tokens[index++];
      result = operators[operator](result, next());
    }
    return result;
  }

  const sum = () => expression(product, ['+', '-']);
  const product = () => expression(atom, ['*', '/']);

  function atom() {
    const token = tokens[index++];
    if (token === '+') return atom();
    if (token === '-') {
      const [n, d] = atom();
      return [-n, d];
    }
    if (token === '(') {
      const result = sum();
      if (tokens[index++] !== ')') throw new Error('Close the brackets in your answer.');
      return result;
    }
    if (!token || !/^(?:\d+\.?\d*|\.\d+)$/u.test(token)) {
      throw new Error('Enter a number or a calculation using +, −, × or ÷.');
    }
    const [whole, decimals = ''] = token.split('.');
    return rational(BigInt(whole + decimals), 10n ** BigInt(decimals.length));
  }

  const result = sum();
  if (index !== tokens.length) throw new Error('Check for an extra symbol or a missing operation.');
  return result;
}

export function checkNumber(input, expected) {
  const [actualN, actualD] = parseNumber(input);
  const [expectedN, expectedD] = parseNumber(String(expected));
  return actualN === expectedN && actualD === expectedD;
}
