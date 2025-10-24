// Get elements
const displayEl = document.getElementById("calc-display");  // display area
const keysEl = document.getElementById("calc-buttons");      // buttons container
const historyEl = document.getElementById("calc-history");   // history list

// Calculator state
let state = { current: "0", previous: null, operator: null, overwrite: false, history: [] };

// Update display
const updateDisplay = () => (displayEl.textContent = state.current);

// Render calculation history
const renderHistory = () => (historyEl.innerHTML = state.history.map(i => `<li>${i}</li>`).join(""));

// Listen for button clicks
keysEl.addEventListener("click", e => {
    const btn = e.target.closest("button");
    if (!btn) return;
    handleClick(btn, e);
});

// Handle button actions
function handleClick(btn, e) {
    const { type, value } = btn.dataset;
    if (type === "digit") inputDigit(value);
    if (type === "operator") { e.stopPropagation(); chooseOperator(value); }
    if (type === "decimal") inputDecimal();
    if (type === "equals") evaluate();
    if (type === "command") handleCommand(value);
}

// Input a digit
function inputDigit(digit) {
    state.current = state.overwrite ? digit : (state.current === "0" ? digit : state.current + digit);
    state.overwrite = false;
    updateDisplay();
}

// Input a decimal point
function inputDecimal() {
    if (state.overwrite) state.current = "0.";
    else if (!state.current.includes(".")) state.current += ".";
    state.overwrite = false;
    updateDisplay();
}

// Choose operator
function chooseOperator(op) {
    if (state.previous && state.operator && !state.overwrite) evaluate();
    Object.assign(state, { operator: op, previous: state.current, overwrite: true });
}

// Evaluate result
function evaluate() {
    if (!state.previous || !state.operator) return;

    const prev = +state.previous;
    const curr = +state.current;
    const ops = { "+": prev + curr, "-": prev - curr, "*": prev * curr, "/": curr ? prev / curr : "Error" };
    let result = ops[state.operator];

    if (result === "Error") {
        state = { ...state, current: "Error", previous: null, operator: null };
    } else {
        state.current = formatNumber(result);
        state.history = [`${state.previous} ${state.operator} ${curr} = ${state.current}`, ...state.history].slice(0, 5);
        renderHistory();
        Object.assign(state, { previous: null, operator: null });
    }
    state.overwrite = true;
    updateDisplay();
}

// Handle commands: AC, CE, ±, %
function handleCommand(cmd) {
    if (cmd === "AC") state = { current: "0", previous: null, operator: null, overwrite: false, history: [] };
    if (cmd === "CE") state.current = "0";
    if (cmd === "±" && state.current !== "0") state.current = (-parseFloat(state.current)).toString();
    if (cmd === "%") state.current = (parseFloat(state.current) / 100).toString();
    renderHistory();
    updateDisplay();
}

// Keyboard support
document.addEventListener("keydown", e => {
    if (!isNaN(e.key)) inputDigit(e.key);
    else if (e.key === ".") inputDecimal();
    else if (["+", "-", "*", "/"].includes(e.key)) chooseOperator(e.key);
    else if (e.key === "Enter") evaluate();
    else if (e.key === "Backspace") handleCommand("CE");
    else if (e.key === "Escape") handleCommand("AC");
});

// Format numbers neatly
const formatNumber = n => {
    let num = +n;
    if (isNaN(num)) return "Error";
    return (Math.abs(num) > 1e12 || Math.abs(num) < 1e-12)
        ? num.toExponential(5)
        : parseFloat(num.toFixed(10)).toString().slice(0, 12);
};
