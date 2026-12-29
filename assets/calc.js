"use strict";
/**
 * An exact calculator. Numbers are fractions of two BigInts, so 0.1 + 0.2 is exactly 0.3.
 * Input goes through a tokenizer and a precedence-climbing parser, and never reaches eval().
 */
globalThis.Calc = (() => {
  const MAX_INPUT = 500, MAX_POWER = 1000n, MAX_DIGITS = 5000;
  class CalcError extends Error {}

  const abs = n => (n < 0n ? -n : n);
  const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
  function fraction(num, den = 1n) {
    if (den === 0n) throw new CalcError("Can't divide by zero");
    if (den < 0n) { num = -num; den = -den; }
    const g = gcd(abs(num), den);
    return { num: num / g, den: den / g };
  }

  function power(a, b) {
    if (b.den !== 1n) throw new CalcError("Powers must be whole numbers");
    const n = abs(b.num);
    const digits = Math.max(abs(a.num).toString().length, a.den.toString().length);
    if (n > MAX_POWER || digits * Number(n) > MAX_DIGITS) throw new CalcError("That power is too large");
    return b.num < 0n ? fraction(a.den ** n, a.num ** n) : fraction(a.num ** n, a.den ** n);
  }

  const OPERATORS = {
    "+": { level: 1, run: (a, b) => fraction(a.num * b.den + b.num * a.den, a.den * b.den) },
    "-": { level: 1, run: (a, b) => fraction(a.num * b.den - b.num * a.den, a.den * b.den) },
    "*": { level: 2, run: (a, b) => fraction(a.num * b.num, a.den * b.den) },
    "/": { level: 2, run: (a, b) => fraction(a.num * b.den, a.den * b.num) },
    "^": { level: 4, right: true, run: power },
  };
  const SIGN_LEVEL = 3; // Between * and ^, so -2^2 is -4, as in mathematics.
  const ALIASES = { "×": "*", "÷": "/", "−": "-" };

  function tokenize(text) {
    if (text.length > MAX_INPUT) throw new CalcError("That's too long");
    const tokens = [], pattern = /\s*(?:(\d+\.?\d*|\.\d+)|([-+*/^()×÷−]))/y;
    text = text.trimEnd();
    while (pattern.lastIndex < text.length) {
      const at = pattern.lastIndex, match = pattern.exec(text);
      if (!match) throw new CalcError(`Can't read "${text.slice(at).trim()[0]}"`);
      if (match[1]) {
        const [whole, part = ""] = match[1].split(".");
        tokens.push(fraction(BigInt(whole + part), 10n ** BigInt(part.length)));
      } else tokens.push(ALIASES[match[2]] ?? match[2]);
    }
    return tokens;
  }

  function evaluate(text) {
    const tokens = tokenize(text);
    let at = 0;
    if (!tokens.length) throw new CalcError("Type a sum first");

    function operand() {
      const token = tokens[at++];
      if (token === undefined) throw new CalcError("The sum isn't finished");
      if (typeof token === "object") return token;
      if (token === "-" || token === "+") {
        const value = expression(SIGN_LEVEL);
        return token === "-" ? { num: -value.num, den: value.den } : value;
      }
      if (token === "(") {
        const value = expression(0);
        if (tokens[at++] !== ")") throw new CalcError("A bracket isn't closed");
        return value;
      }
      throw new CalcError(`"${token}" is out of place`);
    }

    function expression(minLevel) {
      let left = operand();
      for (;;) {
        const operator = OPERATORS[tokens[at]];
        if (!operator || operator.level < minLevel) return left;
        at++;
        left = operator.run(left, expression(operator.right ? operator.level : operator.level + 1));
      }
    }

    const value = expression(0);
    if (at < tokens.length) throw new CalcError(typeof tokens[at] === "object" ? "An operator is missing" : `"${tokens[at]}" is out of place`);
    return value;
  }

  /** Gives the full decimal when it ends within `places`, or a rounded one marked inexact. */
  function format({ num, den }, places = 20) {
    const scale = 10n ** BigInt(places), top = abs(num) * scale;
    const exact = top % den === 0n;
    const digits = (exact ? top / den : (2n * top + den) / (2n * den)).toString().padStart(places + 1, "0");
    const part = digits.slice(-places).replace(/0+$/, "");
    const body = digits.slice(0, -places) + (part && "." + part);
    return { text: (num < 0n && body !== "0" ? "-" : "") + body, exact, fraction: `${num}/${den}` };
  }

  return { evaluate, format, CalcError };
})();
