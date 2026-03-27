/* Calculadora e mini-jogo: lógica, atalhos e tema */

let entradaAtual = '0';
let valorAnterior = '';
let operador = null;
let sobrescreverDisplay = false;

const display = document.getElementById('display');
const historico = document.getElementById('history');

function AtualizarDisplay() {
    display.innerText = entradaAtual.replace('.', ',');
    if (operador && valorAnterior) {
        const opSymbol = operador === '*' ? '×' : (operador === '/' ? '÷' : operador);
        historico.innerText = `${valorAnterior.replace('.', ',')} ${opSymbol}`;
    } else {
        historico.innerText = '';
    }
}

function AdicionarNumero(number) {
    if (entradaAtual === '0' || sobrescreverDisplay) {
        entradaAtual = number === '.' ? '0.' : number;
        sobrescreverDisplay = false;
    } else {
        if (number === '.' && entradaAtual.includes('.')) return;
        entradaAtual += number;
    }
    AtualizarDisplay();
}

function setOperador(op) {
    if (operador !== null && !sobrescreverDisplay) calcular();
    valorAnterior = entradaAtual;
    operador = op;
    sobrescreverDisplay = true;
    AtualizarDisplay();
}

function LimparCalculadora() {
    entradaAtual = '0';
    valorAnterior = '';
    operador = null;
    sobrescreverDisplay = false;
    AtualizarDisplay();
}

function ApagarUltimo() {
    if (sobrescreverDisplay && operador !== null) {
        entradaAtual = valorAnterior;
        valorAnterior = '';
        operador = null;
        sobrescreverDisplay = false;
    } else {
        if (entradaAtual === 'Erro' || sobrescreverDisplay) LimparCalculadora();
        else entradaAtual = entradaAtual.length > 1 ? entradaAtual.slice(0, -1) : '0';
    }
    AtualizarDisplay();
}

function calcular() {
    if (operador === null || sobrescreverDisplay) return;
    let result;
    const prev = parseFloat(valorAnterior);
    const current = parseFloat(entradaAtual);
    if (isNaN(prev) || isNaN(current)) return;

    switch (operador) {
        case '+': result = prev + current; break;
        case '-': result = prev - current; break;
        case '*': result = prev * current; break;
        case '/':
            if (current === 0) { MostrarErro("Impossível dividir por zero!"); return; }
            result = prev / current;
            break;
        default: return;
    }
    entradaAtual = parseFloat(result.toFixed(8)).toString();
    operador = null;
    valorAnterior = '';
    sobrescreverDisplay = true;
    AtualizarDisplay();
}

function MostrarErro(msg) {
    entradaAtual = `${msg}`;
    AtualizarDisplay();
    setTimeout(LimparCalculadora, 1500);
}

// ------------------------------
// LÓGICA DO MINI-GAME
// ------------------------------
let gameState = { answer: '', score: 0, currentMode: 'calc' };

const gameInput = document.getElementById('game-input');

gameInput.addEventListener('input', (e) => {
    const sanitized = e.target.value.replace(/[^0-9+\-]/g, '');
    if (e.target.value !== sanitized) e.target.value = sanitized;
});

function AlternarModo(mode) {
    const secCalc = document.getElementById('section-calc');
    const secGame = document.getElementById('section-game');
    const btnCalc = document.getElementById('btn-mode-calc');
    const btnGame = document.getElementById('btn-mode-game');
    const footerText = document.getElementById('footer-text');
    const mainTitle = document.getElementById('main-title');

    if (mode === 'game') {
        secCalc.classList.add('hidden');
        secGame.classList.remove('hidden');
        btnGame.className = "flex-1 py-2 rounded-xl text-sm font-semibold transition-all bg-white dark:bg-slate-600 shadow-sm text-blue-600 dark:text-white";
        btnCalc.className = "flex-1 py-2 rounded-xl text-sm font-semibold transition-all text-gray-600 dark:text-gray-300 hover:bg-white/50 dark:hover:bg-slate-600/50";
        footerText.innerText = "Dica: Digite o valor que falta e clique em Verificar!";
        mainTitle.innerText = "Desafio Mate";
        criarNovoDesafio();
    } else {
        secGame.classList.add('hidden');
        secCalc.classList.remove('hidden');
        btnCalc.className = "flex-1 py-2 rounded-xl text-sm font-semibold transition-all bg-white dark:bg-slate-600 shadow-sm text-blue-600 dark:text-white";
        btnGame.className = "flex-1 py-2 rounded-xl text-sm font-semibold transition-all text-gray-600 dark:text-gray-300 hover:bg-white/50 dark:hover:bg-slate-600/50";
        footerText.innerText = "Dica: Use o teclado numérico para operações rápidas.";
        mainTitle.innerText = "Calculando";
    }
    gameState.currentMode = mode;
}

function criarNovoDesafio() {
    const q1 = Math.floor(Math.random() * 50) + 1;
    const q2 = Math.floor(Math.random() * 50) + 1;
    const op = Math.random() > 0.5 ? '+' : '-';
    const res = op === '+' ? q1 + q2 : q1 - q2;
    const hideIndex = Math.floor(Math.random() * 4);

    const el1 = document.getElementById('game-q-1');
    const elOp = document.getElementById('game-q-op');
    const el2 = document.getElementById('game-q-2');
    const elRes = document.getElementById('game-q-res');
    const hint = document.getElementById('operador-hint');
    const input = document.getElementById('game-input');

    el1.innerText = q1;
    elOp.innerText = op === '+' ? '+' : '−';
    el2.innerText = q2;
    elRes.innerText = res;
    el1.classList.remove('text-blue-500');
    elOp.classList.remove('text-blue-500');
    el2.classList.remove('text-blue-500');
    elRes.classList.remove('text-blue-500');
    hint.classList.add('hidden');
    input.value = '';
    input.focus();

    switch (hideIndex) {
        case 0:
            el1.innerText = 'X';
            el1.classList.add('text-blue-500');
            gameState.answer = q1.toString();
            input.placeholder = "Qual o valor de X?";
            break;
        case 1:
            elOp.innerText = '?';
            elOp.classList.add('text-blue-500');
            gameState.answer = op;
            input.placeholder = "Qual o sinal? (+ ou -)";
            hint.classList.remove('hidden');
            break;
        case 2:
            el2.innerText = 'X';
            el2.classList.add('text-blue-500');
            gameState.answer = q2.toString();
            input.placeholder = "Qual o valor de X?";
            break;
        case 3:
            elRes.innerText = '?';
            elRes.classList.add('text-blue-500');
            gameState.answer = res.toString();
            input.placeholder = "Qual o resultado?";
            break;
    }

    const feedback = document.getElementById('game-feedback');
    feedback.style.opacity = '0';
}

function filtrarInputs(val) {
    const div = document.createElement('div');
    div.textContent = val;
    return div.innerHTML.trim();
}

function checkGameAnswer() {
    const rawValue = document.getElementById('game-input').value;
    const input = filtrarInputs(rawValue);
    const feedback = document.getElementById('game-feedback');
    const scoreEl = document.getElementById('game-score');

    if (input === gameState.answer) {
        feedback.innerText = "Correto! 🎉";
        feedback.className = "mt-4 h-6 text-sm font-semibold text-green-500 animate-feedback";
        feedback.style.opacity = '1';
        gameState.score += 10;
        scoreEl.innerText = gameState.score;
        setTimeout(criarNovoDesafio, 1200);
    } else {
        feedback.innerText = "Tente novamente! ❌";
        feedback.className = "mt-4 h-6 text-sm font-semibold text-red-500 animate-feedback";
        feedback.style.opacity = '1';
        document.getElementById('game-input').classList.add('border-red-400');
        setTimeout(() => {
            document.getElementById('game-input').classList.remove('border-red-400');
        }, 500);
    }
}

// ------------------------------
// SUPORTE AO TECLADO E TEMA
// ------------------------------
window.addEventListener('keydown', (e) => {
    if (gameState.currentMode === 'calc') {
        if (e.key >= 0 && e.key <= 9) AdicionarNumero(e.key);
        if (e.key === '.' || e.key === ',') AdicionarNumero('.');
        if (e.key === '+') setOperador('+');
        if (e.key === '-') setOperador('-');
        if (e.key === '*' || e.key === 'x') setOperador('*');
        if (e.key === '/') setOperador('/');
        if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); calcular(); }
        if (e.key === 'Backspace') ApagarUltimo();
        if (e.key === 'Escape') LimparCalculadora();
    } else {
        if (e.key === 'Enter') checkGameAnswer();
    }
});


const themeToggle = document.getElementById('theme-toggle');
const htmlElement = document.documentElement;

if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    htmlElement.classList.add('dark');
} else {
    htmlElement.classList.remove('dark');
}

themeToggle.addEventListener('click', () => {
    if (htmlElement.classList.contains('dark')) {
        htmlElement.classList.remove('dark');
        localStorage.theme = 'light';
    } else {
        htmlElement.classList.add('dark');
        localStorage.theme = 'dark';
    }
});