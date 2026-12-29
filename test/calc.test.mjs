import assert from "node:assert/strict";
import { test } from "node:test";
import "../assets/calc.js";
const { evaluate, format, CalcError } = globalThis.Calc;
const calc = text => format(evaluate(text)).text;

test("decimals are exact", () => {
  assert.equal(calc("0.1 + 0.2"), "0.3");
  assert.equal(calc("9007199254740993 + 0"), "9007199254740993");
  assert.equal(calc("1/3*3"), "1");
});
test("precedence and associativity", () => {
  for (const [text, want] of [["2+3*4", "14"], ["(2+3)*4", "20"], ["10-3-2", "5"], ["100/10/2", "5"], ["2^3^2", "512"], ["-2^2", "-4"], ["2^-2", "0.25"], ["2*-3", "-6"], ["--5", "5"], [".5+1.", "1.5"], ["6÷3×2−1", "3"]]) assert.equal(calc(text), want, text);
});
test("endless decimals are rounded and marked", () => {
  assert.deepEqual(format(evaluate("2/3"), 4), { text: "0.6667", exact: false, fraction: "2/3" });
  assert.equal(format(evaluate("-1/3"), 2).text, "-0.33");
  assert.equal(format(evaluate("-1/1000003"), 2).text, "0");
});
test("bad input gives a clear error", () => {
  for (const text of ["", "1/0", "0^-1", "2+", "(1", "1)", "1 2", "*3", "2^0.5", "9^99999999", "alert(1)", "1".repeat(501)]) assert.throws(() => evaluate(text), CalcError, text);
});
test("agrees with JavaScript on 2,000 random whole-number sums", () => {
  let seed = 7; const pick = n => (seed = (seed * 48271) % 2147483647) % n;
  const build = depth => depth === 0 ? String(pick(10)) : `(${build(depth - 1)}${"+-*"[pick(3)]}${build(depth - 1)})`;
  for (let i = 0; i < 2000; i++) { const text = build(3); assert.equal(Number(calc(text)), Function(`return ${text}`)() + 0, text); }
});
