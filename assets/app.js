"use strict";
{
  const input = document.getElementById("sum"), result = document.getElementById("result"), note = document.getElementById("note"), history = document.getElementById("history");
  const KEYS = ["(", ")", "^", "÷", "7", "8", "9", "×", "4", "5", "6", "−", "1", "2", "3", "+", "0", ".", "⌫", "="];
  const NAMES = { "÷": "divide", "×": "multiply", "−": "minus", "+": "plus", "^": "to the power of", "⌫": "delete", "=": "equals", "(": "open bracket", ")": "close bracket", ".": "point" };

  function show(final) {
    result.classList.remove("bad"); note.textContent = "";
    if (!input.value.trim()) { result.textContent = "0"; return null; }
    try {
      const out = Calc.format(Calc.evaluate(input.value));
      result.textContent = (out.exact ? "" : "≈ ") + out.text;
      if (!out.exact) note.textContent = out.fraction.length <= 60 ? `Exactly ${out.fraction}` : "Rounded to 20 decimal places";
      return out;
    } catch (error) {
      if (!(error instanceof Calc.CalcError)) throw error;
      // While someone is still typing, an unfinished sum is not a mistake.
      if (final) { result.textContent = error.message; result.classList.add("bad"); }
      return null;
    }
  }

  function equals() {
    const out = show(true); if (!out) return;
    const again = document.createElement("button"), item = document.createElement("li"), sum = input.value;
    again.type = "button"; again.textContent = `${sum} ${out.exact ? "=" : "≈"} ${out.text}`;
    again.onclick = () => { input.value = sum; show(true); input.focus(); };
    item.append(again); history.prepend(item);
    while (history.children.length > 8) history.lastChild.remove();
  }

  function press(key) {
    if (key === "=") return equals();
    const { selectionStart: from, selectionEnd: to } = input;
    if (key === "⌫") input.setRangeText("", from === to ? Math.max(0, from - 1) : from, to, "end");
    else input.setRangeText(key, from, to, "end");
    show(false);
  }

  for (const key of KEYS) {
    const button = document.createElement("button");
    button.type = "button"; button.textContent = key; button.onclick = () => press(key);
    if (NAMES[key]) button.setAttribute("aria-label", NAMES[key]);
    if (/[^\d.]/.test(key)) button.className = key === "=" ? "go" : "op";
    document.getElementById("keys").append(button);
  }
  input.oninput = () => show(false);
  document.getElementById("form").onsubmit = event => { event.preventDefault(); equals(); };
  show(false);
}
