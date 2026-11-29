
const display = document.getElementById("display");
const expression = document.getElementById("expression");
const historyList = document.getElementById("historyList");

let current = "";
let memory = 0;
let angle = "DEG";
let finished = false;
let history = JSON.parse(localStorage.getItem("calcHistory") || "[]");

function updateDisplay() {
    display.value = current || "0";
}

function append(value) {
    if (current === "Error") current = "";

    if (finished && /^[0-9.]/.test(value)) {
        current = "";
        expression.textContent = "";
    }

    finished = false;
    current += value;
    updateDisplay();
}

function factorial(n) {
    if (!Number.isInteger(n) || n < 0 || n > 170) {
        throw new Error("Invalid factorial");
    }

    let result = 1;

    for (let i = 2; i <= n; i++) {
        result *= i;
    }

    return result;
}

function evaluate(input) {
    const source = input.replace(/×/g, "*").replace(/÷/g, "/");
    const pattern = /\d*\.?\d+(?:[eE][+-]?\d+)?|sin|cos|tan|sqrt|log|ln|π|e|[+\-*/^()%!]/g;
    const tokens = source.match(pattern) || [];

    if (tokens.join("") !== source.replace(/\s/g, "")) {
        throw new Error("Invalid expression");
    }

    let pos = 0;

    function take(token) {
        if (tokens[pos] === token) {
            pos++;
            return true;
        }
        return false;
    }

    function expect(token) {
        if (!take(token)) throw new Error("Invalid expression");
    }

    function sum() {
        let n = product();

        while (true) {
            if (take("+")) n += product();
            else if (take("-")) n -= product();
            else return n;
        }
    }

    function product() {
        let n = unary();

        while (true) {
            if (take("*")) n *= unary();
            else if (take("/")) n /= unary();
            else return n;
        }
    }

    function unary() {
        if (take("-")) return -unary();
        if (take("+")) return unary();
        return power();
    }

    function power() {
        let n = postfix();
        if (take("^")) n = Math.pow(n, unary());
        return n;
    }

    function postfix() {
        let n = primary();

        while (true) {
            if (take("!")) n = factorial(n);
            else if (take("%")) n /= 100;
            else return n;
        }
    }

    function primary() {
        if (take("(")) {
            const n = sum();
            expect(")");
            return n;
        }

        const token = tokens[pos++];

        if (token === "π") return Math.PI;
        if (token === "e") return Math.E;

        if (["sin", "cos", "tan", "sqrt", "log", "ln"].includes(token)) {
            expect("(");
            const n = sum();
            expect(")");

            const radians = angle === "DEG"
                ? n * Math.PI / 180
                : n;

            switch (token) {
                case "sin": return Math.sin(radians);
                case "cos": return Math.cos(radians);
                case "tan":
                    if (Math.abs(Math.cos(radians)) < 1e-12) {
                        throw new Error("Undefined");
                    }
                    return Math.tan(radians);
                case "sqrt": return Math.sqrt(n);
                case "log": return Math.log10(n);
                case "ln": return Math.log(n);
            }
        }

        if (token !== undefined && Number.isFinite(Number(token))) {
            return Number(token);
        }

        throw new Error("Invalid input");
    }

    const result = sum();

    if (pos !== tokens.length || !Number.isFinite(result)) {
        throw new Error("Invalid calculation");
    }

    return result;
}

function calculate() {
    if (!current || current === "Error") return;

    try {
        const original = current;
        let result = evaluate(current);

        result = Number(result.toPrecision(12));

        expression.textContent = original + " =";
        current = String(result);

        history.unshift({
            question: original,
            answer: current
        });

        history = history.slice(0, 50);

        saveHistory();
        renderHistory();

        finished = true;
        updateDisplay();

    } catch {
        current = "Error";
        finished = true;
        updateDisplay();
    }
}

function clearDisplay() {
    current = "";
    expression.textContent = "";
    finished = false;
    updateDisplay();
}

function deleteLast() {
    current = current === "Error"
        ? ""
        : current.slice(0, -1);

    finished = false;
    updateDisplay();
}

function handleAction(action) {
    try {
        switch (action) {
            case "clear":
                clearDisplay();
                break;

            case "delete":
                deleteLast();
                break;

            case "calculate":
                calculate();
                break;

            case "sign":
                current = String(-evaluate(current || "0"));
                finished = true;
                break;

            case "reciprocal":
                const value = 1 / evaluate(current || "0");

                if (!Number.isFinite(value)) {
                    throw new Error("Invalid");
                }

                current = String(Number(value.toPrecision(12)));
                finished = true;
                break;

            case "MC":
                memory = 0;
                expression.textContent = "Memory cleared";
                break;

            case "MR":
                current = String(memory);
                finished = true;
                break;

            case "M+":
                memory += evaluate(current || "0");
                expression.textContent = "Memory: " + memory;
                break;

            case "M-":
                memory -= evaluate(current || "0");
                expression.textContent = "Memory: " + memory;
                break;
        }

        updateDisplay();

    } catch {
        current = "Error";
        updateDisplay();
    }
}

document.querySelectorAll("[data-value]").forEach(button => {
    button.addEventListener("click", () => {
        append(button.dataset.value);
    });
});

document.querySelectorAll("[data-action]").forEach(button => {
    button.addEventListener("click", () => {
        handleAction(button.dataset.action);
    });
});

const basicMode = document.getElementById("basicMode");
const scientificMode = document.getElementById("scientificMode");
const scientificPanel = document.getElementById("scientificPanel");

basicMode.classList.add("active");

basicMode.addEventListener("click", () => {
    scientificPanel.hidden = true;
    basicMode.classList.add("active");
    scientificMode.classList.remove("active");
});

scientificMode.addEventListener("click", () => {
    scientificPanel.hidden = false;
    scientificMode.classList.add("active");
    basicMode.classList.remove("active");
});

document.getElementById("angleMode").addEventListener("click", function () {
    angle = angle === "DEG" ? "RAD" : "DEG";
    this.textContent = angle;
});

const themeToggle = document.getElementById("themeToggle");

function applyTheme() {
    const light = localStorage.getItem("calcTheme") === "light";

    document.body.classList.toggle("light", light);
    themeToggle.textContent = light ? "☾ Dark" : "☀ Light";
}

themeToggle.addEventListener("click", () => {
    const light = document.body.classList.contains("light");

    localStorage.setItem("calcTheme", light ? "dark" : "light");
    applyTheme();
});

document.getElementById("copyResult").addEventListener("click", async function () {
    try {
        await navigator.clipboard.writeText(display.value);
        this.textContent = "Copied!";

        setTimeout(() => {
            this.textContent = "Copy Result";
        }, 1200);

    } catch {
        this.textContent = "Copy failed";

        setTimeout(() => {
            this.textContent = "Copy Result";
        }, 1200);
    }
});

function saveHistory() {
    localStorage.setItem("calcHistory", JSON.stringify(history));
}

function renderHistory() {
    historyList.innerHTML = "";

    if (history.length === 0) {
        const message = document.createElement("p");
        message.textContent = "No calculations yet";
        historyList.appendChild(message);
        return;
    }

    history.forEach(item => {
        const div = document.createElement("div");
        div.className = "history-item";

        const question = document.createElement("div");
        question.className = "history-expression";
        question.textContent = item.question + " =";

        const answer = document.createElement("div");
        answer.className = "history-result";
        answer.textContent = item.answer;

        div.append(question, answer);

        div.addEventListener("click", () => {
            current = item.answer;
            expression.textContent = item.question + " =";
            finished = true;
            updateDisplay();
        });

        historyList.appendChild(div);
    });
}

document.getElementById("clearHistory").addEventListener("click", () => {
    history = [];
    saveHistory();
    renderHistory();
});

document.addEventListener("keydown", event => {
    if (event.ctrlKey || event.altKey || event.metaKey) return;

    const key = event.key;

    if (/^[0-9.+\-*/^()%!]$/.test(key)) {
        event.preventDefault();

        append(
            key === "*" ? "×" :
            key === "/" ? "÷" : key
        );

    } else if (key === "Enter" || key === "=") {
        event.preventDefault();
        calculate();

    } else if (key === "Backspace") {
        event.preventDefault();
        deleteLast();

    } else if (key === "Escape") {
        clearDisplay();
    }
});

applyTheme();
renderHistory();
updateDisplay();
