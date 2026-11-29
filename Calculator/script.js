

const result = document.getElementById("result");
const history = document.getElementById("history");

let expression = "";
let finished = false;

function updateDisplay() {
    result.value = expression
        .replace(/\*/g, "×")
        .replace(/\//g, "÷") || "0";
}

function appendValue(value) {
    const isOperator = "+-*/".includes(value);

    if (finished) {
        if (!isOperator) {
            expression = "";
            history.textContent = "";
        }
        finished = false;
    }

    if (isOperator) {
        if (!expression) {
            if (value === "-") expression = "-";
            updateDisplay();
            return;
        }

        if (/[+\-*/]$/.test(expression)) {
            if (expression === "-") return;
            expression = expression.slice(0, -1);
        }
    }

    if (value === ".") {
        const lastNumber = expression.split(/[+\-*/]/).pop();

        if (lastNumber.includes(".")) return;

        if (!lastNumber) expression += "0";
    }

    expression += value;
    updateDisplay();
}

function clearDisplay() {
    expression = "";
    history.textContent = "";
    finished = false;
    updateDisplay();
}

function deleteLast() {
    expression = expression.slice(0, -1);
    finished = false;
    updateDisplay();
}

function percentage() {
    try {
        const answer = evaluateExpression(expression) / 100;

        if (!Number.isFinite(answer)) throw new Error();

        history.textContent = result.value + " %";
        expression = String(Number(answer.toPrecision(12)));
        finished = true;
        updateDisplay();
    } catch {
        showError();
    }
}

function evaluateExpression(text) {
    if (!text || !/^[0-9eE+\-*/.]+$/.test(text)) {
        throw new Error();
    }

    const tokens = text.match(
        /(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?|[+\-*/]/gi
    );

    if (!tokens || tokens.join("") !== text) {
        throw new Error();
    }

    let i = 0;

    function number() {
        let sign = 1;

        if (tokens[i] === "-") {
            sign = -1;
            i++;
        }

        const token = tokens[i++];

        if (!token || !/^[\d.]/.test(token)) {
            throw new Error();
        }

        return sign * Number(token);
    }

    function term() {
        let value = number();

        while (tokens[i] === "*" || tokens[i] === "/") {
            const operator = tokens[i++];
            const next = number();

            value = operator === "*"
                ? value * next
                : value / next;
        }

        return value;
    }

    let value = term();

    while (tokens[i] === "+" || tokens[i] === "-") {
        const operator = tokens[i++];
        const next = term();

        value = operator === "+"
            ? value + next
            : value - next;
    }

    if (i !== tokens.length || !Number.isFinite(value)) {
        throw new Error();
    }

    return value;
}

function calculate() {
    if (!expression) return;

    try {
        const answer = evaluateExpression(expression);

        history.textContent = result.value + " =";
        expression = String(Number(answer.toPrecision(12)));
        finished = true;
        updateDisplay();
    } catch {
        showError();
    }
}

function showError() {
    result.value = "Error";
    expression = "";
    finished = true;
}

document.addEventListener("keydown", function(event) {
    const key = event.key;

    if (/^[0-9.+\-*/]$/.test(key)) {
        appendValue(key);
    } else if (key === "Enter" || key === "=") {
        calculate();
    } else if (key === "Backspace") {
        deleteLast();
    } else if (key === "Escape") {
        clearDisplay();
    } else if (key === "%") {
        percentage();
    } else {
        return;
    }

    event.preventDefault();
});
