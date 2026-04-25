const DEFAULT_CALCULATORS = [
    {
        id: "percent", name: "Percentage", description: "Calculate X% of a value",
        inputs: [{ label: "Value", variable: "value" }, { label: "Percent (%)", variable: "percent" }],
        formula: "value * percent / 100", resultLabel: "Result", prefix: "", suffix: ""
    },
    {
        id: "profit_loss", name: "Profit / Loss", description: "How much you gain or lose from buy to sell price",
        inputs: [{ label: "Buy Price", variable: "buy" }, { label: "Sell Price", variable: "sell" }, { label: "Quantity", variable: "qty" }],
        formula: "(sell - buy) * qty", resultLabel: "Profit / Loss", prefix: "$", suffix: ""
    },
    {
        id: "roi", name: "ROI %", description: "Return on investment as a percentage",
        inputs: [{ label: "Invested", variable: "invested" }, { label: "Returned", variable: "returned" }],
        formula: "((returned - invested) / invested) * 100", resultLabel: "ROI", prefix: "", suffix: "%"
    },
    {
        id: "markup", name: "Markup Price", description: "Add a markup percentage to a base price",
        inputs: [{ label: "Base Price", variable: "base" }, { label: "Markup (%)", variable: "markup" }],
        formula: "base * (1 + markup / 100)", resultLabel: "Final Price", prefix: "$", suffix: ""
    },
    {
        id: "break_even", name: "Break-Even Units", description: "How many units to sell to cover fixed costs",
        inputs: [{ label: "Fixed Costs", variable: "fixed" }, { label: "Price per Unit", variable: "price" }, { label: "Cost per Unit", variable: "cost" }],
        formula: "fixed / (price - cost)", resultLabel: "Units", prefix: "", suffix: ""
    },
    {
        id: "discount", name: "Discount", description: "Final price after applying a discount",
        inputs: [{ label: "Original Price", variable: "original" }, { label: "Discount (%)", variable: "discount" }],
        formula: "original * (1 - discount / 100)", resultLabel: "Discounted Price", prefix: "$", suffix: ""
    }
];

let calculators = [];
// Store last result per calculator id for multi-step references
const calcResults = {};
// History per calculator id (last 8 entries)
const calcHistory = {};

// ── Persistence ──
function loadCalculators() {
    const saved = localStorage.getItem("fastcalc_calculators");
    if (saved) {
        calculators = JSON.parse(saved);
        // Ensure prefix/suffix fields exist on legacy data
        calculators.forEach(c => { c.prefix = c.prefix || ""; c.suffix = c.suffix || ""; });
    } else {
        calculators = structuredClone(DEFAULT_CALCULATORS);
        saveCalculators();
    }
}

function saveCalculators() {
    localStorage.setItem("fastcalc_calculators", JSON.stringify(calculators));
}

// ── Evaluation ──
function normalizeFormula(formula) {
    let f = formula;
    // Allow ^ as power operator: a^b  →  Math.pow(a,b)
    // Handle simple cases: number/var ^ number/var
    f = f.replace(/(\([^()]+\)|[\w.]+)\s*\^\s*(\([^()]+\)|[\w.]+)/g, "Math.pow($1,$2)");
    // Allow √(x) or √x  →  Math.sqrt(x)
    f = f.replace(/√\(([^)]+)\)/g, "Math.sqrt($1)");
    f = f.replace(/√([\w.]+)/g, "Math.sqrt($1)");
    return f;
}

function evaluate(formula, values) {
    try {
        // Inject results from other calculators via $CalcName syntax
        let processed = normalizeFormula(formula);
        processed = processed.replace(/\$([A-Za-z_][\w\s]*?)(?=[\s\)\+\-\*\/\,%]|$)/g, (_, name) => {
            const key = name.trim();
            return calcResults[key] != null ? calcResults[key] : "NaN";
        });
        const vars = Object.keys(values);
        const vals = Object.values(values);
        const fn = new Function(...vars, `"use strict"; return (${processed});`);
        const result = fn(...vals);
        if (typeof result !== "number" || !isFinite(result)) return null;
        return result;
    } catch {
        return null;
    }
}

function formatResult(num, prefix, suffix) {
    if (num === null) return "\u2014";
    prefix = prefix || "";
    suffix = suffix || "";
    let formatted;
    const abs = Math.abs(num);
    if (abs >= 1e9) formatted = num.toExponential(2);
    else if (Number.isInteger(num)) formatted = num.toLocaleString();
    else formatted = parseFloat(num.toFixed(6)).toLocaleString(undefined, { maximumFractionDigits: 6 });
    return prefix + formatted + suffix;
}

// ── Reverse solve (bisection) ──
function solveFor(formula, values, targetVar, targetResult) {
    let lo = -1e12, hi = 1e12;
    // Narrow bounds
    const test = (v) => { const vals = { ...values, [targetVar]: v }; return evaluate(formula, vals); };
    // Find direction
    const fLo = test(lo), fHi = test(hi);
    if (fLo === null || fHi === null) return null;
    const ascending = fHi > fLo;
    for (let i = 0; i < 100; i++) {
        const mid = (lo + hi) / 2;
        const fMid = test(mid);
        if (fMid === null) return null;
        if (Math.abs(fMid - targetResult) < 1e-9) return mid;
        if ((fMid < targetResult) === ascending) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
}

// ── Sparkline ──
function drawSparkline(canvas, calc, values, varyVar) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width = canvas.offsetWidth * 2;
    const h = canvas.height = canvas.offsetHeight * 2;
    ctx.clearRect(0, 0, w, h);

    const baseVal = values[varyVar];
    if (isNaN(baseVal) || baseVal === 0) return;

    const steps = 60;
    const points = [];
    for (let i = 0; i <= steps; i++) {
        const frac = i / steps;
        const v = baseVal * (0.5 + frac); // vary from 50% to 150%
        const testVals = { ...values, [varyVar]: v };
        const r = evaluate(calc.formula, testVals);
        if (r !== null) points.push({ x: frac, y: r });
    }
    if (points.length < 2) return;

    const minY = Math.min(...points.map(p => p.y));
    const maxY = Math.max(...points.map(p => p.y));
    const rangeY = maxY - minY || 1;

    const pad = 4;
    ctx.beginPath();
    ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim();
    ctx.lineWidth = 2;
    points.forEach((p, i) => {
        const x = pad + p.x * (w - pad * 2);
        const y = h - pad - ((p.y - minY) / rangeY) * (h - pad * 2);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Mark current value
    const curX = pad + 0.5 * (w - pad * 2);
    const curResult = evaluate(calc.formula, values);
    if (curResult !== null) {
        const curY = h - pad - ((curResult - minY) / rangeY) * (h - pad * 2);
        ctx.beginPath();
        ctx.arc(curX, curY, 4, 0, Math.PI * 2);
        ctx.fillStyle = ctx.strokeStyle;
        ctx.fill();
    }
}

// ── Rendering ──
function renderCards() {
    const grid = document.getElementById("grid");
    grid.innerHTML = "";
    calculators.forEach((calc, index) => renderCard(calc, index, grid));
}

function renderCard(calc, index, container) {
    const card = document.createElement("div");
    card.className = "card";
    card.draggable = true;
    card.dataset.index = index;

    // Drag events
    card.addEventListener("dragstart", (e) => {
        card.classList.add("dragging");
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", index);
    });
    card.addEventListener("dragend", () => card.classList.remove("dragging"));
    card.addEventListener("dragover", (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        card.classList.add("drag-over");
    });
    card.addEventListener("dragleave", () => card.classList.remove("drag-over"));
    card.addEventListener("drop", (e) => {
        e.preventDefault();
        card.classList.remove("drag-over");
        const fromIndex = parseInt(e.dataTransfer.getData("text/plain"));
        const toIndex = parseInt(card.dataset.index);
        if (fromIndex !== toIndex) {
            const [moved] = calculators.splice(fromIndex, 1);
            calculators.splice(toIndex, 0, moved);
            saveCalculators();
            renderCards();
        }
    });

    // Header
    const header = document.createElement("div");
    header.className = "card-header";
    header.innerHTML = `
        <div class="card-drag-handle" title="Drag to reorder">&#9776;</div>
        <h2>${esc(calc.name)}</h2>
        <div class="card-actions">
            <button class="share-vals" title="Share with values">&#128279;</button>
            <button class="duplicate" title="Duplicate for comparison">&#9112;</button>
            <button class="edit" title="Edit">&#9998;</button>
            <button class="delete" title="Delete">&times;</button>
        </div>
    `;
    header.querySelector(".share-vals").onclick = () => shareWithValues(calc, card);
    header.querySelector(".duplicate").onclick = () => duplicateCalc(index);
    header.querySelector(".edit").onclick = () => openModal(index);
    header.querySelector(".delete").onclick = () => {
        calculators.splice(index, 1);
        saveCalculators();
        renderCards();
    };
    card.appendChild(header);

    if (calc.description) {
        const desc = document.createElement("div");
        desc.className = "card-description";
        desc.textContent = calc.description;
        card.appendChild(desc);
    }

    const formulaEl = document.createElement("div");
    formulaEl.className = "card-formula";
    formulaEl.textContent = prettifyFormula(calc.formula);
    card.appendChild(formulaEl);

    // Result
    const resultDiv = document.createElement("div");
    resultDiv.className = "result";
    resultDiv.innerHTML = `
        <div class="result-label">${esc(calc.resultLabel || "Result")}</div>
        <div class="result-row">
            <span class="result-value">\u2014</span>
            <button class="copy-btn" title="Copy result">&#128203;</button>
        </div>
    `;
    const resultValue = resultDiv.querySelector(".result-value");
    const copyBtn = resultDiv.querySelector(".copy-btn");
    copyBtn.onclick = () => {
        const text = resultValue.textContent;
        if (text !== "\u2014") {
            navigator.clipboard.writeText(text).then(() => showToast("Copied!")).catch(() => {});
        }
    };

    // Recalculate
    let lastResult = null;
    let historyTimer = null;

    const recalc = () => {
        const values = {};
        let allFilled = true;
        calc.inputs.forEach(inp => {
            const el = card.querySelector(`[data-var="${inp.variable}"]`);
            const v = parseFloat(el.value);
            if (isNaN(v) || el.value === "") allFilled = false;
            values[inp.variable] = v;
        });
        if (!allFilled) {
            resultValue.textContent = "\u2014";
            lastResult = null;
            return;
        }
        const result = evaluate(calc.formula, values);
        lastResult = result;
        resultValue.textContent = formatResult(result, calc.prefix, calc.suffix);
        // Store for multi-step — immediate
        calcResults[calc.name] = result;

        // Debounce history + sparkline — only record after user stops typing
        clearTimeout(historyTimer);
        historyTimer = setTimeout(() => {
            if (result !== null) {
                if (!calcHistory[calc.id]) calcHistory[calc.id] = [];
                const entry = { values: { ...values }, result, time: Date.now() };
                const hist = calcHistory[calc.id];
                if (hist.length === 0 || hist[hist.length - 1].result !== result) {
                    hist.push(entry);
                    if (hist.length > 8) hist.shift();
                    renderHistory(calc, historyList);
                }
            }
            if (sparkSelect.value) drawSparkline(sparkCanvas, calc, values, sparkSelect.value);
        }, 600);
    };

    // Inputs
    const inputEls = [];
    calc.inputs.forEach((inp, i) => {
        const group = document.createElement("div");
        group.className = "input-group";
        group.innerHTML = `<label>${esc(inp.label)}</label>`;
        const input = document.createElement("input");
        input.type = "number";
        input.setAttribute("data-var", inp.variable);
        input.placeholder = "0";
        input.addEventListener("input", recalc);
        // Keyboard: Enter moves to next input or next card
        input.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                e.preventDefault();
                if (i < calc.inputs.length - 1) {
                    inputEls[i + 1].focus();
                } else {
                    // Focus first input of next card
                    const nextCard = card.nextElementSibling;
                    if (nextCard) {
                        const nextInput = nextCard.querySelector(".input-group input");
                        if (nextInput) nextInput.focus();
                    }
                }
            }
        });
        inputEls.push(input);
        group.appendChild(input);
        card.appendChild(group);
    });

    card.appendChild(resultDiv);

    // Reverse calculation
    const reverseDiv = document.createElement("div");
    reverseDiv.className = "reverse-section";
    reverseDiv.innerHTML = `
        <button class="reverse-toggle">Reverse solve</button>
        <div class="reverse-panel" style="display:none">
            <div class="reverse-row">
                <label>Target result:</label>
                <input type="number" class="reverse-target" placeholder="desired result">
            </div>
            <div class="reverse-row">
                <label>Solve for:</label>
                <select class="reverse-var">${calc.inputs.map(inp =>
                    `<option value="${esc(inp.variable)}">${esc(inp.label)}</option>`
                ).join("")}</select>
            </div>
            <div class="reverse-result"></div>
        </div>
    `;
    const reverseToggle = reverseDiv.querySelector(".reverse-toggle");
    const reversePanel = reverseDiv.querySelector(".reverse-panel");
    const reverseTarget = reverseDiv.querySelector(".reverse-target");
    const reverseVarSelect = reverseDiv.querySelector(".reverse-var");
    const reverseResult = reverseDiv.querySelector(".reverse-result");
    reverseToggle.onclick = () => {
        const visible = reversePanel.style.display !== "none";
        reversePanel.style.display = visible ? "none" : "flex";
        reverseToggle.classList.toggle("active", !visible);
    };
    const doReverse = () => {
        const target = parseFloat(reverseTarget.value);
        if (isNaN(target)) { reverseResult.textContent = ""; return; }
        const values = {};
        calc.inputs.forEach(inp => {
            const el = card.querySelector(`[data-var="${inp.variable}"]`);
            values[inp.variable] = parseFloat(el.value) || 0;
        });
        const solveVar = reverseVarSelect.value;
        const answer = solveFor(calc.formula, values, solveVar, target);
        if (answer !== null) {
            reverseResult.textContent = `${reverseVarSelect.options[reverseVarSelect.selectedIndex].text} = ${formatResult(answer, "", "")}`;
        } else {
            reverseResult.textContent = "Could not solve";
        }
    };
    reverseTarget.addEventListener("input", doReverse);
    reverseVarSelect.addEventListener("change", doReverse);
    card.appendChild(reverseDiv);

    // Sparkline
    const sparkDiv = document.createElement("div");
    sparkDiv.className = "sparkline-section";
    const sparkSelect = document.createElement("select");
    sparkSelect.className = "spark-var-select";
    sparkSelect.innerHTML = `<option value="">Sensitivity chart...</option>` +
        calc.inputs.map(inp => `<option value="${esc(inp.variable)}">${esc(inp.label)}</option>`).join("");
    const sparkCanvas = document.createElement("canvas");
    sparkCanvas.className = "sparkline-canvas";
    sparkSelect.addEventListener("change", () => {
        sparkCanvas.style.display = sparkSelect.value ? "block" : "none";
        if (sparkSelect.value) {
            const values = {};
            calc.inputs.forEach(inp => {
                const el = card.querySelector(`[data-var="${inp.variable}"]`);
                values[inp.variable] = parseFloat(el.value) || 0;
            });
            drawSparkline(sparkCanvas, calc, values, sparkSelect.value);
        }
    });
    sparkDiv.appendChild(sparkSelect);
    sparkDiv.appendChild(sparkCanvas);
    card.appendChild(sparkDiv);

    // History
    const historyDiv = document.createElement("div");
    historyDiv.className = "history-section";
    const historyList = document.createElement("div");
    historyList.className = "history-list";
    historyDiv.appendChild(historyList);
    renderHistory(calc, historyList);
    card.appendChild(historyDiv);

    container.appendChild(card);
}

function renderHistory(calc, container) {
    const hist = calcHistory[calc.id];
    if (!hist || hist.length === 0) {
        container.innerHTML = "";
        return;
    }
    container.innerHTML = `<div class="history-title">History</div>` +
        hist.slice().reverse().map(entry => {
            const inputStr = Object.entries(entry.values).map(([k, v]) => `${k}=${v}`).join(", ");
            return `<div class="history-entry"><span class="history-inputs">${esc(inputStr)}</span><span class="history-val">${formatResult(entry.result, calc.prefix, calc.suffix)}</span></div>`;
        }).join("");
}

function duplicateCalc(index) {
    const orig = calculators[index];
    const copy = {
        ...structuredClone(orig),
        id: "dup_" + Date.now(),
        name: orig.name + " (copy)"
    };
    calculators.splice(index + 1, 0, copy);
    saveCalculators();
    renderCards();
    showToast(`Duplicated "${orig.name}"`);
}

// ── Formula prettifier ──
function replaceMathFunc(formula, funcName, replacer) {
    let result = "";
    let i = 0;
    while (i < formula.length) {
        const idx = formula.indexOf(funcName + "(", i);
        if (idx === -1) { result += formula.slice(i); break; }
        result += formula.slice(i, idx);
        const start = idx + funcName.length + 1;
        let depth = 1, j = start;
        while (j < formula.length && depth > 0) {
            if (formula[j] === "(") depth++;
            else if (formula[j] === ")") depth--;
            j++;
        }
        result += replacer(formula.slice(start, j - 1));
        i = j;
    }
    return result;
}

function splitArgs(str) {
    const args = [];
    let depth = 0, cur = "";
    for (const ch of str) {
        if (ch === "(") { depth++; cur += ch; }
        else if (ch === ")") { depth--; cur += ch; }
        else if (ch === "," && depth === 0) { args.push(cur.trim()); cur = ""; }
        else cur += ch;
    }
    if (cur.trim()) args.push(cur.trim());
    return args;
}

function prettifyFormula(formula) {
    let f = formula;
    f = replaceMathFunc(f, "Math.pow",   args => { const [b, e] = splitArgs(args); return `(${b})^(${e})`; });
    f = replaceMathFunc(f, "Math.sqrt",  args => `√(${args})`);
    f = replaceMathFunc(f, "Math.abs",   args => `|${args}|`);
    f = replaceMathFunc(f, "Math.log10", args => `log(${args})`);
    f = replaceMathFunc(f, "Math.log2",  args => `log₂(${args})`);
    f = replaceMathFunc(f, "Math.log",   args => `ln(${args})`);
    f = replaceMathFunc(f, "Math.round", args => `round(${args})`);
    f = replaceMathFunc(f, "Math.floor", args => `floor(${args})`);
    f = replaceMathFunc(f, "Math.ceil",  args => `ceil(${args})`);
    f = replaceMathFunc(f, "Math.min",   args => `min(${args})`);
    f = replaceMathFunc(f, "Math.max",   args => `max(${args})`);
    return f;
}

function esc(str) {
    const d = document.createElement("div");
    d.textContent = str;
    return d.innerHTML;
}

// ── Modal ──
let editingIndex = -1;

function openModal(index) {
    editingIndex = index;
    const modal = document.getElementById("modal");
    const calc = index >= 0 ? calculators[index] : null;

    document.getElementById("modal-title").textContent = calc ? "Edit Calculator" : "New Calculator";
    document.getElementById("calc-name").value = calc?.name || "";
    document.getElementById("calc-desc").value = calc?.description || "";
    document.getElementById("calc-formula").value = calc?.formula || "";
    document.getElementById("calc-result-label").value = calc?.resultLabel || "Result";
    document.getElementById("calc-prefix").value = calc?.prefix || "";
    document.getElementById("calc-suffix").value = calc?.suffix || "";

    const list = document.getElementById("inputs-list");
    list.innerHTML = "";
    const inputs = calc?.inputs || [{ label: "", variable: "" }];
    inputs.forEach(inp => addInputRow(inp.label, inp.variable));

    modal.classList.add("active");
}

function closeModal() {
    document.getElementById("modal").classList.remove("active");
    editingIndex = -1;
}

function addInputRow(label = "", variable = "") {
    const list = document.getElementById("inputs-list");
    const row = document.createElement("div");
    row.className = "input-row";
    row.innerHTML = `
        <input type="text" placeholder="Label (e.g. Price)" value="${esc(label)}" class="inp-label">
        <input type="text" placeholder="Variable (e.g. price)" value="${esc(variable)}" class="inp-var">
        <button type="button" title="Remove">&times;</button>
    `;
    row.querySelector("button").onclick = () => row.remove();
    const labelInput = row.querySelector(".inp-label");
    const varInput = row.querySelector(".inp-var");
    labelInput.addEventListener("input", () => {
        if (!varInput.dataset.manual) {
            varInput.value = labelInput.value.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
        }
    });
    varInput.addEventListener("input", () => { varInput.dataset.manual = "1"; });
    list.appendChild(row);
}

function saveModal() {
    const name = document.getElementById("calc-name").value.trim();
    const description = document.getElementById("calc-desc").value.trim();
    const formula = document.getElementById("calc-formula").value.trim();
    const resultLabel = document.getElementById("calc-result-label").value.trim() || "Result";
    const prefix = document.getElementById("calc-prefix").value;
    const suffix = document.getElementById("calc-suffix").value;

    if (!name || !formula) return;

    const rows = document.querySelectorAll("#inputs-list .input-row");
    const inputs = [];
    for (const row of rows) {
        const label = row.querySelector(".inp-label").value.trim();
        const variable = row.querySelector(".inp-var").value.trim();
        if (label && variable) inputs.push({ label, variable });
    }
    if (inputs.length === 0) return;

    const calc = {
        id: editingIndex >= 0 ? calculators[editingIndex].id : "custom_" + Date.now(),
        name, description, inputs, formula, resultLabel, prefix, suffix
    };

    if (editingIndex >= 0) calculators[editingIndex] = calc;
    else calculators.push(calc);

    saveCalculators();
    closeModal();
    renderCards();
}

// ── Sharing ──
function shareWithValues(calc, card) {
    const data = {
        name: calc.name, description: calc.description, inputs: calc.inputs,
        formula: calc.formula, resultLabel: calc.resultLabel, prefix: calc.prefix, suffix: calc.suffix
    };
    // Collect current input values
    const vals = {};
    calc.inputs.forEach(inp => {
        const el = card.querySelector(`[data-var="${inp.variable}"]`);
        if (el && el.value !== "") vals[inp.variable] = parseFloat(el.value);
    });
    if (Object.keys(vals).length > 0) data.values = vals;

    const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(data))));
    const url = location.origin + location.pathname + "#calc=" + encoded;
    navigator.clipboard.writeText(url).then(() => {
        showToast("Link with values copied");
    }).catch(() => { prompt("Copy this link:", url); });
}

function loadFromURL() {
    const hash = location.hash;
    if (hash.startsWith("#calc=")) {
        try {
            const encoded = hash.slice(6);
            const json = decodeURIComponent(escape(atob(encoded)));
            const data = JSON.parse(json);
            if (!data.name || !data.formula || !data.inputs) return;

            let targetIndex = calculators.findIndex(c => c.name === data.name && c.formula === data.formula);
            if (targetIndex === -1) {
                calculators.push({ id: "shared_" + Date.now(), ...data });
                saveCalculators();
                targetIndex = calculators.length - 1;
                showToast(`Added "${data.name}" from shared link`);
            }
            renderCards();
            // Pre-fill values if provided
            if (data.values) {
                const cards = document.querySelectorAll(".card");
                const card = cards[targetIndex];
                if (card) {
                    for (const [varName, val] of Object.entries(data.values)) {
                        const input = card.querySelector(`[data-var="${varName}"]`);
                        if (input) { input.value = val; input.dispatchEvent(new Event("input")); }
                    }
                }
            }
            history.replaceState(null, "", location.pathname);
        } catch { showToast("Invalid share link"); }
    } else if (hash.startsWith("#set=")) {
        try {
            const encoded = hash.slice(5);
            const json = decodeURIComponent(escape(atob(encoded)));
            const data = JSON.parse(json);
            if (!Array.isArray(data) || data.length === 0) return;
            calculators = data;
            calculators.forEach(c => { c.prefix = c.prefix || ""; c.suffix = c.suffix || ""; });
            saveCalculators();
            renderCards();
            showToast(`Loaded ${data.length} calculators from link`);
            history.replaceState(null, "", location.pathname);
        } catch { showToast("Invalid share link"); }
    }
}

function saveAsLink() {
    const data = calculators.map(c => ({
        name: c.name, description: c.description, inputs: c.inputs,
        formula: c.formula, resultLabel: c.resultLabel, prefix: c.prefix, suffix: c.suffix
    }));
    const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(data))));
    const url = location.origin + location.pathname + "#set=" + encoded;
    navigator.clipboard.writeText(url).then(() => {
        showToast("Bookmarkable link copied");
    }).catch(() => { prompt("Copy this link:", url); });
}

function exportCalculators() {
    const json = JSON.stringify(calculators, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "fast-calculations.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Exported " + calculators.length + " calculators");
}

function importCalculators(file) {
    const reader = new FileReader();
    reader.onload = () => {
        try {
            const data = JSON.parse(reader.result);
            if (!Array.isArray(data)) throw new Error("not an array");
            let added = 0;
            for (const calc of data) {
                if (!calc.name || !calc.formula || !calc.inputs) continue;
                const exists = calculators.some(c => c.name === calc.name && c.formula === calc.formula);
                if (exists) continue;
                calculators.push({ ...calc, id: calc.id || "import_" + Date.now() + "_" + added, prefix: calc.prefix || "", suffix: calc.suffix || "" });
                added++;
            }
            saveCalculators();
            renderCards();
            showToast(`Imported ${added} new calculator${added !== 1 ? "s" : ""}`);
        } catch { showToast("Invalid JSON file"); }
    };
    reader.readAsText(file);
}

function showToast(msg) {
    const toast = document.getElementById("toast");
    toast.textContent = msg;
    toast.classList.add("active");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove("active"), 2500);
}

// ── Theme system ──
const THEME_PRESETS = {
    dark: {
        "--bg-page": "#0f1117", "--bg-card": "#161922", "--bg-input": "#0d1117",
        "--border": "#2d3140", "--text-primary": "#e1e4e8", "--text-secondary": "#8b949e",
        "--text-muted": "#6e7681", "--text-heading": "#c9d1d9", "--accent": "#58a6ff",
        "--accent-green": "#238636", "--accent-green-hover": "#2ea043", "--accent-red": "#f85149",
        "--formula-color": "#7ee787", "--result-color": "#58a6ff"
    },
    light: {
        "--bg-page": "#f0f2f5", "--bg-card": "#ffffff", "--bg-input": "#f6f8fa",
        "--border": "#d0d7de", "--text-primary": "#1f2328", "--text-secondary": "#656d76",
        "--text-muted": "#8b949e", "--text-heading": "#1f2328", "--accent": "#0969da",
        "--accent-green": "#1a7f37", "--accent-green-hover": "#218841", "--accent-red": "#cf222e",
        "--formula-color": "#116329", "--result-color": "#0969da"
    },
    midnight: {
        "--bg-page": "#0a0e1a", "--bg-card": "#111827", "--bg-input": "#0a0e1a",
        "--border": "#1e293b", "--text-primary": "#e2e8f0", "--text-secondary": "#94a3b8",
        "--text-muted": "#64748b", "--text-heading": "#f1f5f9", "--accent": "#818cf8",
        "--accent-green": "#059669", "--accent-green-hover": "#10b981", "--accent-red": "#f43f5e",
        "--formula-color": "#a78bfa", "--result-color": "#818cf8"
    },
    solarized: {
        "--bg-page": "#fdf6e3", "--bg-card": "#eee8d5", "--bg-input": "#fdf6e3",
        "--border": "#d3c6a6", "--text-primary": "#586e75", "--text-secondary": "#93a1a1",
        "--text-muted": "#93a1a1", "--text-heading": "#073642", "--accent": "#268bd2",
        "--accent-green": "#859900", "--accent-green-hover": "#98a916", "--accent-red": "#dc322f",
        "--formula-color": "#2aa198", "--result-color": "#268bd2"
    },
    nord: {
        "--bg-page": "#2e3440", "--bg-card": "#3b4252", "--bg-input": "#2e3440",
        "--border": "#4c566a", "--text-primary": "#eceff4", "--text-secondary": "#d8dee9",
        "--text-muted": "#a5adba", "--text-heading": "#e5e9f0", "--accent": "#88c0d0",
        "--accent-green": "#a3be8c", "--accent-green-hover": "#b4d09c", "--accent-red": "#bf616a",
        "--formula-color": "#a3be8c", "--result-color": "#88c0d0"
    }
};

let currentPreset = "dark";

function loadTheme() {
    const saved = localStorage.getItem("fastcalc_theme");
    if (saved) {
        const theme = JSON.parse(saved);
        currentPreset = theme.preset || "dark";
        applyThemeColors(theme.colors || THEME_PRESETS[currentPreset]);
    }
}

function saveTheme(preset, colors) {
    localStorage.setItem("fastcalc_theme", JSON.stringify({ preset, colors }));
}

function applyThemeColors(colors) {
    const root = document.documentElement;
    for (const [prop, value] of Object.entries(colors)) root.style.setProperty(prop, value);
    root.removeAttribute("data-theme");
}

function getCurrentColors() {
    const style = getComputedStyle(document.documentElement);
    const colors = {};
    for (const prop of Object.keys(THEME_PRESETS.dark)) colors[prop] = style.getPropertyValue(prop).trim();
    return colors;
}

function syncColorPickers() {
    const colors = getCurrentColors();
    document.querySelectorAll("#theme-modal input[type='color']").forEach(input => {
        const varName = input.dataset.var;
        if (colors[varName]) input.value = colors[varName];
    });
}

function syncPresetButtons() {
    document.querySelectorAll(".theme-preset-btn").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.preset === currentPreset);
    });
}

function openThemeModal() {
    document.getElementById("theme-modal").classList.add("active");
    syncColorPickers();
    syncPresetButtons();
}

function closeThemeModal() {
    document.getElementById("theme-modal").classList.remove("active");
}

function initThemeModal() {
    document.getElementById("theme-btn").onclick = openThemeModal;
    document.getElementById("theme-close").onclick = closeThemeModal;
    document.getElementById("theme-modal").addEventListener("click", (e) => {
        if (e.target === e.currentTarget) closeThemeModal();
    });
    document.querySelectorAll(".theme-preset-btn").forEach(btn => {
        btn.onclick = () => {
            const preset = btn.dataset.preset;
            if (preset === "custom") { currentPreset = "custom"; syncPresetButtons(); return; }
            currentPreset = preset;
            const colors = { ...THEME_PRESETS[preset] };
            applyThemeColors(colors);
            saveTheme(preset, colors);
            syncColorPickers();
            syncPresetButtons();
        };
    });
    document.querySelectorAll("#theme-modal input[type='color']").forEach(input => {
        input.addEventListener("input", () => {
            document.documentElement.style.setProperty(input.dataset.var, input.value);
            currentPreset = "custom";
            syncPresetButtons();
            saveTheme("custom", getCurrentColors());
        });
    });
    document.getElementById("theme-reset").onclick = () => {
        currentPreset = "dark";
        applyThemeColors(THEME_PRESETS.dark);
        saveTheme("dark", THEME_PRESETS.dark);
        syncColorPickers();
        syncPresetButtons();
    };
}

// ── Templates modal ──
function openTemplatesModal() {
    document.getElementById("templates-modal").classList.add("active");
    document.getElementById("templates-search").value = "";
    renderTemplates("");
}

function closeTemplatesModal() {
    document.getElementById("templates-modal").classList.remove("active");
}

function renderTemplates(filter) {
    const container = document.getElementById("templates-content");
    container.innerHTML = "";
    const query = filter.toLowerCase();
    let totalShown = 0;

    for (const cat of TEMPLATES) {
        const filtered = cat.items.filter(t =>
            !query || t.name.toLowerCase().includes(query) ||
            t.description.toLowerCase().includes(query) ||
            cat.category.toLowerCase().includes(query)
        );
        if (filtered.length === 0) continue;
        totalShown += filtered.length;

        const section = document.createElement("div");
        section.className = "template-category";
        section.innerHTML = `<h3>${esc(cat.category)}</h3>`;

        for (const tmpl of filtered) {
            const alreadyAdded = calculators.some(c => c.name === tmpl.name && c.formula === tmpl.formula);
            const item = document.createElement("div");
            item.className = "template-item";
            item.innerHTML = `<div class="template-info"><div class="template-name">${esc(tmpl.name)}</div><div class="template-desc">${esc(tmpl.description)}</div></div>`;
            const btn = document.createElement("button");
            btn.className = "template-add-btn";
            if (alreadyAdded) { btn.textContent = "Added"; btn.disabled = true; }
            else {
                btn.textContent = "+ Add";
                btn.onclick = () => {
                    calculators.push({ id: "tmpl_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6), ...tmpl, prefix: tmpl.prefix || "", suffix: tmpl.suffix || "" });
                    saveCalculators();
                    renderCards();
                    btn.textContent = "Added";
                    btn.disabled = true;
                    showToast(`Added "${tmpl.name}"`);
                };
            }
            item.appendChild(btn);
            section.appendChild(item);
        }
        container.appendChild(section);
    }

    if (totalShown === 0) container.innerHTML = '<div class="templates-empty">No templates match your search</div>';
}

// ── Keyboard shortcuts ──
function initKeyboardShortcuts() {
    document.addEventListener("keydown", (e) => {
        // Escape closes any open modal
        if (e.key === "Escape") {
            document.querySelectorAll(".modal-overlay.active").forEach(m => m.classList.remove("active"));
            editingIndex = -1;
        }
        // Don't trigger shortcuts when typing in an input
        if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.tagName === "SELECT") return;
        if (e.key === "n" || e.key === "N") { openModal(-1); e.preventDefault(); }
        if (e.key === "t" || e.key === "T") { openTemplatesModal(); e.preventDefault(); }
    });
}

// ── PWA Registration ──
function registerSW() {
    if ("serviceWorker" in navigator) {
        navigator.serviceWorker.register("sw.js").catch(() => {});
    }
}

// ── Init ──
document.addEventListener("DOMContentLoaded", () => {
    loadTheme();
    loadCalculators();
    renderCards();
    loadFromURL();

    document.getElementById("add-btn").onclick = () => openModal(-1);
    document.getElementById("modal-cancel").onclick = closeModal;
    document.getElementById("modal-save").onclick = saveModal;
    document.getElementById("add-input").onclick = () => addInputRow();
    document.getElementById("export-btn").onclick = exportCalculators;
    document.getElementById("import-btn").onclick = () => document.getElementById("import-file").click();
    document.getElementById("import-file").onchange = (e) => {
        if (e.target.files[0]) importCalculators(e.target.files[0]);
        e.target.value = "";
    };
    document.getElementById("save-link-btn").onclick = saveAsLink;

    initThemeModal();
    initKeyboardShortcuts();

    document.getElementById("templates-btn").onclick = openTemplatesModal;
    document.getElementById("templates-close").onclick = closeTemplatesModal;
    document.getElementById("templates-search").addEventListener("input", (e) => renderTemplates(e.target.value));
    document.getElementById("templates-modal").addEventListener("click", (e) => {
        if (e.target === e.currentTarget) closeTemplatesModal();
    });
    document.getElementById("modal").addEventListener("click", (e) => {
        if (e.target === e.currentTarget) closeModal();
    });

    window.addEventListener("hashchange", loadFromURL);
    registerSW();
});
