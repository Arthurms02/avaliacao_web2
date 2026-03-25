let entradaAtual = '0'; // texto atualmente exibido no visor (entrada atual)
let valorAnterior = ''; // armazena o valor anterior quando um operador é selecionado
let operador = null; // operador selecionado ('+', '-', '*', '/') ou null quando nenhum
let sobrescreverDisplay = false; // flag que indica se o próximo número deve sobrescrever o display

const display = document.getElementById('display'); // elemento DOM do visor principal
const historico = document.getElementById('history'); // elemento DOM que mostra a operação anterior

function updateDisplay() { // atualiza o conteúdo do visor e do histórico
    display.innerText = entradaAtual.replace('.', ','); // exibe vírgula em vez de ponto
    if (operador && valorAnterior) {
        const opSymbol = operador === '*' ? '×' : (operador === '/' ? '÷' : operador); // símbolo visual do operador
        historico.innerText = `${valorAnterior.replace('.', ',')} ${opSymbol}`; // mostra 'valor operador'
    } else {
        historico.innerText = ''; // limpa histórico quando não há operação
    }
}

function appendNumber(number) { // adiciona um dígito (ou ponto) à entrada atual
    if (entradaAtual === '0' || sobrescreverDisplay) {
        entradaAtual = number === '.' ? '0.' : number; // inicia com '0.' se usuário pressionar '.'
        sobrescreverDisplay = false; // já usamos o reset, próxima digitação concatena
    } else {
        if (number === '.' && entradaAtual.includes('.')) return; // evita múltiplos pontos
        entradaAtual += number; // concatena dígito
    }
    updateDisplay(); // atualiza o visor após alteração
}

function setoperador(op) { // define o operador atual e prepara para próxima entrada
    if (operador !== null && !sobrescreverDisplay) calculate(); // calcula se já havia um operador pendente
    valorAnterior = entradaAtual; // salva o valor atual como anterior
    operador = op; // seta o operador
    sobrescreverDisplay = true; // próxima digitação vai sobrescrever o display
    updateDisplay(); // atualiza o histórico/visor
}

function clearAll() { // limpa toda a calculadora
    entradaAtual = '0';
    valorAnterior = '';
    operador = null;
    sobrescreverDisplay = false;
    updateDisplay();
}

function deleteLast() { // deleta último caractere ou cancela operação em andamento
    if (sobrescreverDisplay && operador !== null) {
        entradaAtual = valorAnterior; // se estivermos no estado pós-operador com reset, restaura anterior
        valorAnterior = '';
        operador = null;
        sobrescreverDisplay = false;
    } else {
        if (entradaAtual === 'Erro' || sobrescreverDisplay) clearAll(); // limpa em caso de erro ou flag
        else entradaAtual = entradaAtual.length > 1 ? entradaAtual.slice(0, -1) : '0'; // remove último caractere
    }
    updateDisplay();
}

function calculate() { // realiza o cálculo com valorAnterior, operador e entradaAtual
    if (operador === null || sobrescreverDisplay) return; // nada a calcular
    let result; // variável para resultado
    const prev = parseFloat(valorAnterior); // converte anterior para número
    const current = parseFloat(entradaAtual); // converte atual para número
    if (isNaN(prev) || isNaN(current)) return; // valida números

    switch (operador) { // executa operação conforme operador
        case '+': result = prev + current; break;
        case '-': result = prev - current; break;
        case '*': result = prev * current; break;
        case '/':
            if (current === 0) { showError("Impossível dividir por zero!"); return; } // evita divisão por zero
            result = prev / current;
            break;
        default: return;
    }
    entradaAtual = parseFloat(result.toFixed(8)).toString(); // limita precisão e converte para string
    operador = null; // reseta operador após cálculo
    valorAnterior = '';
    sobrescreverDisplay = true; // próxima digitação sobrescreve o resultado
    updateDisplay();
}

function showError(msg) { // mostra erro temporário no visor
    entradaAtual = `${msg}`;
    updateDisplay();
    setTimeout(clearAll, 1500); // limpa após 1.5s
}

// ------------------------------
// LÓGICA DO MINI-GAME
// ------------------------------
let gameState = {
    answer: '', // resposta correta esperada (string)
    score: 0, // pontuação do jogador
    currentMode: 'calc' // modo atual: 'calc' (calculadora) ou 'game' (mini-jogo)
};

const gameInput = document.getElementById('game-input'); // campo de entrada do mini-jogo

// REFORÇO DE SEGURANÇA: Filtro de entrada em tempo real
gameInput.addEventListener('input', (e) => {
    // Remove qualquer caractere que não seja número, + ou -
    const sanitized = e.target.value.replace(/[^0-9+\\-]/g, '');
    if (e.target.value !== sanitized) {
        e.target.value = sanitized; // atualiza valor do input com versão sanitizada
    }
});

function switchMode(mode) { // alterna entre calculadora e mini-jogo
    const secCalc = document.getElementById('section-calc');
    const secGame = document.getElementById('section-game');
    const btnCalc = document.getElementById('btn-mode-calc');
    const btnGame = document.getElementById('btn-mode-game');
    const footerText = document.getElementById('footer-text');
    const mainTitle = document.getElementById('main-title');

    if (mode === 'game') {
        secCalc.classList.add('hidden'); // esconde seção da calculadora
        secGame.classList.remove('hidden'); // mostra seção do jogo
        btnGame.className = "flex-1 py-2 rounded-xl text-sm font-semibold transition-all bg-white dark:bg-slate-600 shadow-sm text-blue-600 dark:text-white"; // estilo botão ativo
        btnCalc.className = "flex-1 py-2 rounded-xl text-sm font-semibold transition-all text-gray-600 dark:text-gray-300 hover:bg-white/50 dark:hover:bg-slate-600/50"; // estilo botão inativo
        footerText.innerText = "Dica: Digite o valor que falta e clique em Verificar!";
        mainTitle.innerText = "Desafio Mate";
        newGameChallenge(); // inicia novo desafio
    } else {
        secGame.classList.add('hidden'); // esconde jogo
        secCalc.classList.remove('hidden'); // mostra calculadora
        btnCalc.className = "flex-1 py-2 rounded-xl text-sm font-semibold transition-all bg-white dark:bg-slate-600 shadow-sm text-blue-600 dark:text-white";
        btnGame.className = "flex-1 py-2 rounded-xl text-sm font-semibold transition-all text-gray-600 dark:text-gray-300 hover:bg-white/50 dark:hover:bg-slate-600/50";
        footerText.innerText = "Dica: Use o teclado numérico para operações rápidas.";
        mainTitle.innerText = "Calculando";
    }
    gameState.currentMode = mode; // atualiza estado do modo
}

function newGameChallenge() { // cria um novo desafio aleatório
    const q1 = Math.floor(Math.random() * 50) + 1; // primeiro número aleatório 1..50
    const q2 = Math.floor(Math.random() * 50) + 1; // segundo número aleatório 1..50
    const op = Math.random() > 0.5 ? '+' : '-'; // escolhe + ou -
    const res = op === '+' ? q1 + q2 : q1 - q2; // resultado da operação

    const hideIndex = Math.floor(Math.random() * 4); // qual parte será escondida (0..3)

    const el1 = document.getElementById('game-q-1');
    const elOp = document.getElementById('game-q-op');
    const el2 = document.getElementById('game-q-2');
    const elRes = document.getElementById('game-q-res');
    const hint = document.getElementById('operador-hint');
    const input = document.getElementById('game-input');

    el1.innerText = q1; // mostra q1
    elOp.innerText = op === '+' ? '+' : '−'; // mostra operador (com traço correto)
    el2.innerText = q2; // mostra q2
    elRes.innerText = res; // mostra resultado
    el1.classList.remove('text-blue-500'); // remove destaque anterior
    elOp.classList.remove('text-blue-500');
    el2.classList.remove('text-blue-500');
    elRes.classList.remove('text-blue-500');
    hint.classList.add('hidden'); // esconde dica por padrão
    input.value = ''; // limpa input do jogador
    input.focus(); // foca o campo para digitar

    switch (hideIndex) { // esconde uma das partes e define a resposta esperada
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
            hint.classList.remove('hidden'); // mostra dica sobre operador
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
    feedback.style.opacity = '0'; // esconde feedback até resposta
}

// REFORÇO DE SEGURANÇA: Função de Sanitização
function sanitizeValue(val) {
    // Remove qualquer tag HTML que possa ter passado
    const div = document.createElement('div');
    div.textContent = val; // assegura que texto não seja interpretado como HTML
    return div.innerHTML.trim(); // retorna versão segura e sem espaços extras
}

function checkGameAnswer() { // verifica se a resposta do jogador está correta
    const rawValue = document.getElementById('game-input').value; // valor cru do input
    const input = sanitizeValue(rawValue); // sanitiza entrada

    const feedback = document.getElementById('game-feedback');
    const scoreEl = document.getElementById('game-score');

    if (input === gameState.answer) { // acerto
        feedback.innerText = "Correto! 🎉";
        feedback.className = "mt-4 h-6 text-sm font-semibold text-green-500 animate-feedback";
        feedback.style.opacity = '1';
        gameState.score += 10; // incrementa pontuação
        scoreEl.innerText = gameState.score; // atualiza mostrador de pontos
        setTimeout(newGameChallenge, 1200); // próximo desafio após curto delay
    } else { // erro
        feedback.innerText = "Tente novamente! ❌";
        feedback.className = "mt-4 h-6 text-sm font-semibold text-red-500 animate-feedback";
        feedback.style.opacity = '1';
        document.getElementById('game-input').classList.add('border-red-400'); // destaca campo
        setTimeout(() => {
            document.getElementById('game-input').classList.remove('border-red-400'); // remove destaque
        }, 500);
    }
}

// ------------------------------
// SUPORTE AO TECLADO E TEMA
// ------------------------------
window.addEventListener('keydown', (e) => { // atalho de teclado global
    if (gameState.currentMode === 'calc') {
        if (e.key >= 0 && e.key <= 9) appendNumber(e.key); // números
        if (e.key === '.' || e.key === ',') appendNumber('.'); // ponto/virgula
        if (e.key === '+') setoperador('+');
        if (e.key === '-') setoperador('-');
        if (e.key === '*' || e.key === 'x') setoperador('*');
        if (e.key === '/') setoperador('/');
        if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); calculate(); } // executa cálculo
        if (e.key === 'Backspace') deleteLast(); // deletar
        if (e.key === 'Escape') clearAll(); // limpar
    } else {
        if (e.key === 'Enter') checkGameAnswer(); // confirma resposta no jogo
    }
});

const themeToggle = document.getElementById('theme-toggle'); // botão de alternância de tema
const htmlElement = document.documentElement; // elemento <html>

if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    htmlElement.classList.add('dark'); // ativa tema escuro se armazenado ou preferido pelo OS
} else {
    htmlElement.classList.remove('dark');
}

themeToggle.addEventListener('click', () => { // alterna tema quando o botão é clicado
    if (htmlElement.classList.contains('dark')) {
        htmlElement.classList.remove('dark');
        localStorage.theme = 'light'; // salva preferência
    } else {
        htmlElement.classList.add('dark');
        localStorage.theme = 'dark';
    }
});