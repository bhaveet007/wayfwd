# Exact calculator

A browser calculator that gets `0.1 + 0.2` right. Most show `0.30000000000000004`.

This started in 2019 as an interview exercise, a page of buttons that passed its input to `eval()`. This version has its own parser and exact arithmetic.

## How it works

1. **Tokenizer:** splits the text into numbers and operators, and rejects anything else.
2. **Parser:** precedence climbing. `2^3^2` is 512 and `-2^2` is -4, as in mathematics.
3. **Arithmetic:** every number is a fraction of two `BigInt`s, so nothing is rounded while calculating.
4. **Display:** results that never end are rounded to 20 places, marked `≈`, and shown with their exact fraction.

Input length and powers are capped, so `9^99999999` gives an error instead of freezing the tab.

## Run

Open `index.html`. There is no build step and there are no dependencies.

```
node --test "test/*.test.mjs"
```

The tests include 2,000 generated sums compared with JavaScript's own integer results.

## Limits

Powers must be whole numbers. There are no roots, trigonometry or percentages, because most of those results aren't exact fractions.
