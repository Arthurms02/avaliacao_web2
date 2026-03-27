// --- 1. Relógio da Barra de Tarefas ---
function updateClock() {
    const now = new Date();
    let hours = now.getHours().toString().padStart(2, '0');
    let minutes = now.getMinutes().toString().padStart(2, '0');
    // Formato AM/PM opcional se preferir, mas 24h é comum no Brasil
    document.getElementById('clock').textContent = `${hours}:${minutes}`;
}
setInterval(updateClock, 1000);
updateClock();

// --- 2. Menu Iniciar ---
function toggleStartMenu() {
    const menu = document.getElementById('startMenu');
    const startBtn = document.getElementById('startBtn');
    menu.classList.toggle('hidden');
    startBtn.classList.toggle('active'); // Faz o botão ficar afundado
}

// Fecha o menu iniciar ao clicar fora dele
document.addEventListener('click', function (event) {
    const menu = document.getElementById('startMenu');
    const startBtn = document.getElementById('startBtn');
    if (!menu.classList.contains('hidden') && !menu.contains(event.target) && !startBtn.contains(event.target)) {
        menu.classList.add('hidden');
        startBtn.classList.remove('active');
    }
});

// --- 3. Controle e Foco de Janela ---
let zIndexCounter = 10;

function openWindow(id) {
    const win = document.getElementById(id);
    const tab = document.getElementById('tab-' + id);
    win.classList.remove('hidden');
    tab.classList.remove('hidden');
    focusWindow(id);

    // Inicia o jogo automaticamente se for a janela do game
    if (id === 'mathGameWindow' && gameScore === 0 && !document.getElementById('gameInput')) {
        initGame();
    }
}

function closeWindow(id) {
    document.getElementById(id).classList.add('hidden');
    document.getElementById('tab-' + id).classList.add('hidden');
}

function focusWindow(id) {
    const win = document.getElementById(id);
    zIndexCounter++;
    win.style.zIndex = zIndexCounter;

    // Atualiza visual das abas na barra de tarefas
    document.querySelectorAll('.taskbar-tab').forEach(tab => {
        tab.classList.remove('win98-inset');
        tab.classList.add('win98-outset');
    });
    const activeTab = document.getElementById('tab-' + id);
    if (activeTab && !activeTab.classList.contains('hidden')) {
        activeTab.classList.remove('win98-outset');
        activeTab.classList.add('win98-inset');
    }

    // Atualiza visual das barras de título (ativa/inativa)
    document.querySelectorAll('.window').forEach(w => {
        const header = w.querySelector('.window-header');
        if (header) {
            header.classList.remove('win98-titlebar');
            header.classList.add('win98-titlebar-inactive');
        }
    });
    const activeHeader = win.querySelector('.window-header');
    if (activeHeader) {
        activeHeader.classList.remove('win98-titlebar-inactive');
        activeHeader.classList.add('win98-titlebar');
    }
}

// --- 4. Janelas Arrastáveis (Drag & Drop) ---
dragElement(document.getElementById("portfolioWindow"));
dragElement(document.getElementById("calcWindow"));
dragElement(document.getElementById("converterWindow"));
dragElement(document.getElementById("modernCalcWindow"));
dragElement(document.getElementById("mathGameWindow"));

function dragElement(elmnt) {
    var pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
    if (document.getElementById(elmnt.id + "Header")) {
        document.getElementById(elmnt.id + "Header").onmousedown = dragMouseDown;
    } else {
        elmnt.onmousedown = dragMouseDown;
    }

    function dragMouseDown(e) {
        e = e || window.event;
        e.preventDefault();
        pos3 = e.clientX;
        pos4 = e.clientY;
        document.onmouseup = closeDragElement;
        document.onmousemove = elementDrag;
        focusWindow(elmnt.id); // Traz janela pra frente ao arrastar
    }

    function elementDrag(e) {
        e = e || window.event;
        e.preventDefault();
        pos1 = pos3 - e.clientX;
        pos2 = pos4 - e.clientY;
        pos3 = e.clientX;
        pos4 = e.clientY;
        elmnt.style.top = (elmnt.offsetTop - pos2) + "px";
        elmnt.style.left = (elmnt.offsetLeft - pos1) + "px";
    }

    function closeDragElement() {
        document.onmouseup = null;
        document.onmousemove = null;
    }
}

// --- 5. Lógica da Calculadora ---
const MAX_DIGITS = 12; // Limite de dígitos para não quebrar o layout
let calcValue = '0';
let calcoperador = null;
let calcWaitingForNewValue = false;
let calcStoredValue = null;

function updateCalcDisplay() {
    document.getElementById('calcDisplay').innerText = calcValue;
}

function calcInput(num) {
    if (calcWaitingForNewValue) {
        calcValue = num.toString();
        calcWaitingForNewValue = false;
    } else {
        // Impede múltiplos pontos decimais
        if (num === '.' && calcValue.includes('.')) return;

        // Impede números gigantescos
        if (calcValue.replace('.', '').length >= MAX_DIGITS) return;

        calcValue = calcValue === '0' && num !== '.' ? num.toString() : calcValue + num.toString();
    }
    updateCalcDisplay();
}

function calcOp(op) {
    // Se o usuário clicar em um operador logo após outro (Ex: + e depois -), apenas troca o operador
    if (calcWaitingForNewValue && calcStoredValue !== null) {
        calcoperador = op;
        return;
    }

    if (calcoperador && !calcWaitingForNewValue) {
        calccalcular();
    }
    calcStoredValue = parseFloat(calcValue);
    calcoperador = op;
    calcWaitingForNewValue = true;
}

function calccalcular() {
    // Evita cálculo se a entrada estiver incompleta (Ex: 5 + =)
    if (!calcoperador || calcStoredValue === null || calcWaitingForNewValue) return;

    let current = parseFloat(calcValue);
    let result = 0;

    if (calcoperador === '/' && current === 0) {
        MostrarErroAlert("Não é possível dividir por zero.");
        calcClear();
        return;
    }

    switch (calcoperador) {
        case '+': result = calcStoredValue + current; break;
        case '-': result = calcStoredValue - current; break;
        case '*': result = calcStoredValue * current; break;
        case '/': result = calcStoredValue / current; break;
    }

    // Tratar números fora do limite numérico do JavaScript (Infinity ou NaN)
    if (!isFinite(result) || isNaN(result)) {
        MostrarErroAlert("Resultado fora dos limites matemáticos.");
        calcClear();
        return;
    }

    // Tratar números muito grandes ou com muitas casas decimais
    let resultStr = result.toString();
    if (resultStr.length > MAX_DIGITS) {
        if (Math.abs(result) > 99999999999) {
            resultStr = result.toExponential(5); // Notação científica elegante
        } else {
            resultStr = parseFloat(result.toPrecision(MAX_DIGITS)).toString();
        }
    }

    calcValue = resultStr;
    calcoperador = null;
    calcStoredValue = null;
    calcWaitingForNewValue = true;
    updateCalcDisplay();
}

function calcClear() {
    calcValue = '0';
    calcoperador = null;
    calcStoredValue = null;
    calcWaitingForNewValue = false;
    updateCalcDisplay();
}

// --- 6. Alerta de Erro ---
function MostrarErroAlert(msg) {
    document.getElementById('errorAlertMsg').innerText = msg;
    document.getElementById('errorAlert').classList.remove('hidden');
}

function closeErrorAlert() {
    document.getElementById('errorAlert').classList.add('hidden');
}

// --- 7. Lógica do Conversor de Bases ---
function detectBase() {
    let inputEl = document.getElementById('convInput');

    // Sanitização: remove caracteres nocivos (símbolos ou injeções) mantendo apenas alfanuméricos
    inputEl.value = inputEl.value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();

    let val = inputEl.value;
    let detectionText = document.getElementById('convDetection');
    let fromSelect = document.getElementById('convFrom');

    if (!val) {
        detectionText.innerText = "Aguardando número...";
        return;
    }

    // Usando Expressões Regulares (Regex) para identificar formatos matemáticos
    let isBin = /^[01]+$/.test(val);
    let isOct = /^[0-7]+$/.test(val);
    let isDec = /^[0-9]+$/.test(val);
    let isHex = /^[0-9A-F]+$/.test(val);

    let bases = [];
    if (isBin) bases.push("Binário");
    if (isOct) bases.push("Octal");
    if (isDec) bases.push("Decimal");
    if (isHex) bases.push("Hexadecimal");

    if (bases.length > 0) {
        detectionText.innerText = "Pode ser: " + bases.join(", ");
        // Auto-ajusta a base de origem caso a base atualmente selecionada não suporte o texto digitado
        let currentFrom = parseInt(fromSelect.value);
        if (currentFrom === 2 && !isBin) fromSelect.value = isOct ? "8" : (isDec ? "10" : "16");
        else if (currentFrom === 8 && !isOct) fromSelect.value = isDec ? "10" : "16";
        else if (currentFrom === 10 && !isDec) fromSelect.value = "16";
    } else {
        detectionText.innerText = "Entrada inválida (não é um formato conhecido).";
    }
}

function doConversion() {
    let val = document.getElementById('convInput').value.trim().toUpperCase();
    let fromBase = parseInt(document.getElementById('convFrom').value);
    let toBase = parseInt(document.getElementById('convTo').value);

    if (!val) {
        document.getElementById('convOutput').value = "";
        return;
    }

    // Garante que o usuário não tentou converter algo inválido para a base escolhida
    let isValid = false;
    if (fromBase === 2) isValid = /^[01]+$/.test(val);
    else if (fromBase === 8) isValid = /^[0-7]+$/.test(val);
    else if (fromBase === 10) isValid = /^[0-9]+$/.test(val);
    else if (fromBase === 16) isValid = /^[0-9A-F]+$/.test(val);

    if (!isValid) {
        MostrarErroAlert("O número digitado não corresponde à base de origem (De) selecionada.");
        return;
    }

    // Converte a string da base origem para inteiro decimal (base 10)
    let decimalValue = parseInt(val, fromBase);
    // Converte o decimal para a base destino selecionada
    let result = decimalValue.toString(toBase).toUpperCase();

    document.getElementById('convOutput').value = result;
}

// --- 8. Lógica da Calculadora Moderna ---
let mCalcValue = '0';
let mCalcoperador = null;
let mCalcWaitingForNewValue = false;
let mCalcStoredValue = null;
let mCalcHistory = ''; // Armazena a visualização da conta: "5 + 3 ="

function updateMCalcDisplay() {
    const display = document.getElementById('mCalcDisplay');
    display.innerText = mCalcValue;

    // Ajuste dinâmico do tamanho da fonte para números grandes (estilo smartphone)
    if (mCalcValue.length > 10) {
        display.classList.remove('text-3xl', 'text-2xl');
        display.classList.add('text-xl');
    } else if (mCalcValue.length > 7) {
        display.classList.remove('text-3xl', 'text-xl');
        display.classList.add('text-2xl');
    } else {
        display.classList.remove('text-xl', 'text-2xl');
        display.classList.add('text-3xl');
    }

    document.getElementById('mCalcHistory').innerText = mCalcHistory;
}

function mCalcInput(num) {
    if (mCalcWaitingForNewValue) {
        mCalcValue = num.toString();
        mCalcWaitingForNewValue = false;
    } else {
        if (num === '.' && mCalcValue.includes('.')) return;
        if (mCalcValue.replace('.', '').length >= MAX_DIGITS) return;
        mCalcValue = mCalcValue === '0' && num !== '.' ? num.toString() : mCalcValue + num.toString();
    }
    updateMCalcDisplay();
}

function mCalcOp(op) {
    let symbol = op === '*' ? '×' : (op === '/' ? '÷' : op);

    if (mCalcWaitingForNewValue && mCalcStoredValue !== null) {
        mCalcoperador = op;
        mCalcHistory = mCalcStoredValue + " " + symbol;
        updateMCalcDisplay();
        return;
    }

    if (mCalcoperador && !mCalcWaitingForNewValue) {
        mCalccalcular(true); // Calcula etapa intermediária (ex: 5 + 5 +)
    }

    mCalcStoredValue = parseFloat(mCalcValue);
    mCalcoperador = op;
    mCalcWaitingForNewValue = true;
    mCalcHistory = mCalcValue + " " + symbol;
    updateMCalcDisplay();
}

function mCalccalcular(isIntermediate = false) {
    if (!mCalcoperador || mCalcStoredValue === null || mCalcWaitingForNewValue) return;

    let current = parseFloat(mCalcValue);
    let result = 0;
    let symbol = mCalcoperador === '*' ? '×' : (mCalcoperador === '/' ? '÷' : mCalcoperador);

    if (mCalcoperador === '/' && current === 0) {
        MostrarErroAlert("Não é possível dividir por zero.");
        mCalcClear();
        return;
    }

    switch (mCalcoperador) {
        case '+': result = mCalcStoredValue + current; break;
        case '-': result = mCalcStoredValue - current; break;
        case '*': result = mCalcStoredValue * current; break;
        case '/': result = mCalcStoredValue / current; break;
    }

    if (!isFinite(result) || isNaN(result)) {
        MostrarErroAlert("Resultado fora dos limites matemáticos.");
        mCalcClear();
        return;
    }

    let resultStr = result.toString();
    if (resultStr.length > MAX_DIGITS) {
        if (Math.abs(result) > 99999999999) resultStr = result.toExponential(5);
        else resultStr = parseFloat(result.toPrecision(MAX_DIGITS)).toString();
    }

    if (!isIntermediate) {
        mCalcHistory = `${mCalcStoredValue} ${symbol} ${current} =`;
        mCalcoperador = null;
        mCalcStoredValue = null;
    }

    mCalcValue = resultStr;
    mCalcWaitingForNewValue = true;
    updateMCalcDisplay();
}

function mCalcClear() {
    mCalcValue = '0';
    mCalcoperador = null;
    mCalcStoredValue = null;
    mCalcWaitingForNewValue = false;
    mCalcHistory = '';
    updateMCalcDisplay();
}

// --- 9. Lógica do Jogo de Matemática ---
let gameScore = 0;
let gamePhase = 1;
let gameAnswerValue = '';

function initGame() {
    // Aumenta a dificuldade dos números baseado na pontuação
    let maxNum = gameScore > 10 ? 50 : 20;
    let num1 = Math.floor(Math.random() * maxNum) + 1;
    let num2 = Math.floor(Math.random() * maxNum) + 1;
    let ops = ['+', '-'];
    let op = ops[Math.floor(Math.random() * ops.length)];

    // Previne resultados negativos para facilitar
    if (op === '-' && num1 < num2) {
        let temp = num1; num1 = num2; num2 = temp;
    }

    let result = op === '+' ? num1 + num2 : num1 - num2;

    // Fases do jogo determinam o que será escondido
    // Fase 1: Esconde o resultado (0-3 pts)
    // Fase 2: Esconde a parcela 2 (4-7 pts)
    // Fase 3: Esconde a parcela 1 (8-11 pts)
    // Fase 4: Esconde o operador (12+ pts)
    let hideType = 0;
    if (gameScore >= 4 && gameScore <= 7) { hideType = 1; gamePhase = 2; }
    else if (gameScore >= 8 && gameScore <= 11) { hideType = 2; gamePhase = 3; }
    else if (gameScore >= 12) {
        hideType = 3;
        gamePhase = 4;
        // Deixa aleatório nos níveis mais altos
        if (gameScore > 15) hideType = Math.floor(Math.random() * 4);
    }

    document.getElementById('gamePhaseDisplay').innerText = gamePhase;

    let eqHTML = '';
    let inputField = `<input type="text" id="gameInput" autocomplete="off" class="text-black text-center w-16 px-1 py-1 rounded border-2 border-yellow-400 focus:outline-none focus:border-yellow-600 shadow-inner font-bold" onkeydown="if(event.key === 'Enter') checkGameAnswer()">`;

    if (hideType === 0) {
        eqHTML = `<span>${num1}</span> <span>${op}</span> <span>${num2}</span> <span>=</span> ${inputField}`;
        gameAnswerValue = result.toString();
    } else if (hideType === 1) {
        eqHTML = `<span>${num1}</span> <span>${op}</span> ${inputField} <span>=</span> <span>${result}</span>`;
        gameAnswerValue = num2.toString();
    } else if (hideType === 2) {
        eqHTML = `${inputField} <span>${op}</span> <span>${num2}</span> <span>=</span> <span>${result}</span>`;
        gameAnswerValue = num1.toString();
    } else if (hideType === 3) {
        eqHTML = `<span>${num1}</span> ${inputField} <span>${num2}</span> <span>=</span> <span>${result}</span>`;
        gameAnswerValue = op;
    }

    document.getElementById('gameEquation').innerHTML = eqHTML;

    // Foca o input automaticamente
    setTimeout(() => {
        let inp = document.getElementById('gameInput');
        if (inp) inp.focus();
    }, 100);
}

function checkGameAnswer() {
    let inputEl = document.getElementById('gameInput');
    if (!inputEl) return;

    let input = inputEl.value.trim();
    if (input === gameAnswerValue) {
        gameScore++;
        document.getElementById('gameScoreDisplay').innerText = gameScore;
        initGame();
    } else {
        MostrarErroAlert(`Resposta incorreta! A resposta era ${gameAnswerValue}. A pontuação foi zerada.`);
        gameScore = 0;
        gamePhase = 1;
        document.getElementById('gameScoreDisplay').innerText = gameScore;
        initGame();
    }
}