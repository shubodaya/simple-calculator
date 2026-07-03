const display = document.querySelector("#display");
const keypad = document.querySelector(".keypad");

const state = {
  displayValue: "0",
  storedValue: null,
  pendingOperator: null,
  shouldResetDisplay: false,
};

function formatResult(value) {
  if (!Number.isFinite(value)) {
    return "Error";
  }

  return Number.parseFloat(value.toFixed(10)).toString();
}

function updateDisplay() {
  display.textContent = state.displayValue;
}

function clearCalculator() {
  state.displayValue = "0";
  state.storedValue = null;
  state.pendingOperator = null;
  state.shouldResetDisplay = false;
  updateDisplay();
}

function inputNumber(number) {
  if (state.displayValue === "Error" || state.shouldResetDisplay) {
    state.displayValue = number;
    state.shouldResetDisplay = false;
  } else if (state.displayValue === "0") {
    state.displayValue = number;
  } else {
    state.displayValue += number;
  }

  updateDisplay();
}

function inputDecimal() {
  if (state.displayValue === "Error" || state.shouldResetDisplay) {
    state.displayValue = "0.";
    state.shouldResetDisplay = false;
  } else if (!state.displayValue.includes(".")) {
    state.displayValue += ".";
  }

  updateDisplay();
}

function calculate(firstValue, operator, secondValue) {
  switch (operator) {
    case "+":
      return firstValue + secondValue;
    case "-":
      return firstValue - secondValue;
    case "*":
      return firstValue * secondValue;
    case "/":
      return secondValue === 0 ? Number.NaN : firstValue / secondValue;
    default:
      return secondValue;
  }
}

function chooseOperator(operator) {
  if (state.displayValue === "Error") {
    clearCalculator();
    return;
  }

  const currentValue = Number.parseFloat(state.displayValue);

  if (state.pendingOperator && !state.shouldResetDisplay) {
    const result = calculate(state.storedValue, state.pendingOperator, currentValue);
    state.displayValue = formatResult(result);
    state.storedValue = Number.parseFloat(state.displayValue);
  } else {
    state.storedValue = currentValue;
  }

  state.pendingOperator = operator;
  state.shouldResetDisplay = true;
  updateDisplay();
}

function performEquals() {
  if (!state.pendingOperator || state.displayValue === "Error") {
    return;
  }

  const currentValue = Number.parseFloat(state.displayValue);
  const result = calculate(state.storedValue, state.pendingOperator, currentValue);

  state.displayValue = formatResult(result);
  state.storedValue = null;
  state.pendingOperator = null;
  state.shouldResetDisplay = true;
  updateDisplay();
}

function backspace() {
  if (state.displayValue === "Error" || state.shouldResetDisplay) {
    state.displayValue = "0";
    state.shouldResetDisplay = false;
  } else {
    state.displayValue = state.displayValue.length > 1 ? state.displayValue.slice(0, -1) : "0";
  }

  updateDisplay();
}

keypad.addEventListener("click", (event) => {
  const button = event.target.closest("button");

  if (!button) {
    return;
  }

  if (button.dataset.number) {
    inputNumber(button.dataset.number);
    return;
  }

  if (button.dataset.operator) {
    chooseOperator(button.dataset.operator);
    return;
  }

  if (button.dataset.action === "decimal") {
    inputDecimal();
    return;
  }

  if (button.dataset.action === "clear") {
    clearCalculator();
    return;
  }

  if (button.dataset.action === "equals") {
    performEquals();
  }
});

document.addEventListener("keydown", (event) => {
  if (/^\d$/.test(event.key)) {
    inputNumber(event.key);
    return;
  }

  if (["+", "-", "*", "/"].includes(event.key)) {
    chooseOperator(event.key);
    return;
  }

  if (event.key === ".") {
    inputDecimal();
    return;
  }

  if (event.key === "Enter" || event.key === "=") {
    event.preventDefault();
    performEquals();
    return;
  }

  if (event.key === "Backspace") {
    backspace();
    return;
  }

  if (event.key === "Escape" || event.key === "Delete") {
    clearCalculator();
  }
});

updateDisplay();
