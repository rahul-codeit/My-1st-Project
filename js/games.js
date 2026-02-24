/* ============================================
   GAME ARCADE — ALL 4 GAMES
   Snake, Tic Tac Toe, Memory Match, Typing
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
    initGameTabs();
    initSnakeGame();
    initTicTacToe();
    initMemoryMatch();
    initTypingTest();
});

/* ========== GAME TABS ========== */
function initGameTabs() {
    const tabs = document.querySelectorAll('.game-tab');
    const containers = document.querySelectorAll('.game-container');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            const game = tab.getAttribute('data-game');
            containers.forEach(c => c.classList.add('hidden'));
            const target = document.getElementById('game-' + game);
            if (target) {
                target.classList.remove('hidden');
                target.style.animation = 'none';
                target.offsetHeight; // reflow
                target.style.animation = 'fadeInUp 0.4s ease';
            }
        });
    });
}

/* =============================================
   1. SNAKE GAME
   ============================================= */
function initSnakeGame() {
    const canvas = document.getElementById('snakeCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const scoreEl = document.getElementById('snakeScore');
    const startBtn = document.getElementById('snakeStart');

    const GRID = 20;
    const CELL = canvas.width / GRID;
    let snake, direction, food, score, gameLoop, running;

    function reset() {
        snake = [{ x: 10, y: 10 }];
        direction = { x: 1, y: 0 };
        score = 0;
        scoreEl.textContent = '0';
        spawnFood();
        running = false;
        if (gameLoop) clearInterval(gameLoop);
        draw();
    }

    function spawnFood() {
        food = {
            x: Math.floor(Math.random() * GRID),
            y: Math.floor(Math.random() * GRID)
        };
        // Make sure food doesn't spawn on snake
        for (const seg of snake) {
            if (seg.x === food.x && seg.y === food.y) {
                spawnFood();
                return;
            }
        }
    }

    function draw() {
        // Background
        ctx.fillStyle = '#0d0d1a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Grid lines (subtle)
        ctx.strokeStyle = 'rgba(255,255,255,0.02)';
        ctx.lineWidth = 0.5;
        for (let i = 0; i <= GRID; i++) {
            ctx.beginPath();
            ctx.moveTo(i * CELL, 0);
            ctx.lineTo(i * CELL, canvas.height);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(0, i * CELL);
            ctx.lineTo(canvas.width, i * CELL);
            ctx.stroke();
        }

        // Food
        ctx.fillStyle = '#f472b6';
        ctx.shadowColor = '#f472b6';
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.arc(food.x * CELL + CELL / 2, food.y * CELL + CELL / 2, CELL / 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Snake
        snake.forEach((seg, i) => {
            const gradient = ctx.createLinearGradient(seg.x * CELL, seg.y * CELL, seg.x * CELL + CELL, seg.y * CELL + CELL);
            if (i === 0) {
                gradient.addColorStop(0, '#00f0ff');
                gradient.addColorStop(1, '#7c3aed');
                ctx.shadowColor = '#00f0ff';
                ctx.shadowBlur = 10;
            } else {
                const alpha = 1 - (i / snake.length) * 0.5;
                gradient.addColorStop(0, `rgba(0,240,255,${alpha})`);
                gradient.addColorStop(1, `rgba(124,58,237,${alpha})`);
                ctx.shadowBlur = 0;
            }
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.roundRect(seg.x * CELL + 1, seg.y * CELL + 1, CELL - 2, CELL - 2, 4);
            ctx.fill();
        });
        ctx.shadowBlur = 0;
    }

    function update() {
        const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };

        // Wall collision — wrap around
        if (head.x < 0) head.x = GRID - 1;
        if (head.x >= GRID) head.x = 0;
        if (head.y < 0) head.y = GRID - 1;
        if (head.y >= GRID) head.y = 0;

        // Self collision
        for (const seg of snake) {
            if (seg.x === head.x && seg.y === head.y) {
                running = false;
                clearInterval(gameLoop);
                startBtn.textContent = 'Play Again';
                return;
            }
        }

        snake.unshift(head);

        if (head.x === food.x && head.y === food.y) {
            score++;
            scoreEl.textContent = score;
            spawnFood();
        } else {
            snake.pop();
        }

        draw();
    }

    function setDirection(x, y) {
        // Prevent 180° turn
        if (direction.x === -x && direction.y === -y) return;
        if (direction.x === x && direction.y === y) return;
        direction = { x, y };
    }

    // Keyboard
    document.addEventListener('keydown', (e) => {
        switch (e.key) {
            case 'ArrowUp': case 'w': case 'W': e.preventDefault(); setDirection(0, -1); break;
            case 'ArrowDown': case 's': case 'S': e.preventDefault(); setDirection(0, 1); break;
            case 'ArrowLeft': case 'a': case 'A': e.preventDefault(); setDirection(-1, 0); break;
            case 'ArrowRight': case 'd': case 'D': e.preventDefault(); setDirection(1, 0); break;
        }
    });

    // Mobile controls
    document.querySelectorAll('.ctrl-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const dir = btn.getAttribute('data-dir');
            switch (dir) {
                case 'up': setDirection(0, -1); break;
                case 'down': setDirection(0, 1); break;
                case 'left': setDirection(-1, 0); break;
                case 'right': setDirection(1, 0); break;
            }
        });
    });

    startBtn.addEventListener('click', () => {
        reset();
        running = true;
        startBtn.textContent = 'Restart';
        gameLoop = setInterval(update, 120);
    });

    reset();
}

/* =============================================
   2. TIC TAC TOE (vs AI with Minimax)
   ============================================= */
function initTicTacToe() {
    const board = document.getElementById('tttBoard');
    if (!board) return;
    const cells = board.querySelectorAll('.ttt-cell');
    const statusEl = document.getElementById('tttStatus');
    const resetBtn = document.getElementById('tttReset');
    const playerScoreEl = document.getElementById('tttPlayerScore');
    const aiScoreEl = document.getElementById('tttAiScore');

    let boardState, isPlayerTurn, gameOver, playerScore = 0, aiScore = 0;

    function reset() {
        boardState = Array(9).fill(null);
        isPlayerTurn = true;
        gameOver = false;
        statusEl.textContent = 'Your turn (X)';
        cells.forEach(c => {
            c.textContent = '';
            c.className = 'ttt-cell';
        });
    }

    function checkWinner(b) {
        const wins = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8],
            [0, 3, 6], [1, 4, 7], [2, 5, 8],
            [0, 4, 8], [2, 4, 6]
        ];
        for (const [a, bIdx, c] of wins) {
            if (b[a] && b[a] === b[bIdx] && b[a] === b[c]) {
                return { winner: b[a], line: [a, bIdx, c] };
            }
        }
        if (b.every(cell => cell !== null)) return { winner: 'draw', line: [] };
        return null;
    }

    function minimax(b, isMax, depth) {
        const result = checkWinner(b);
        if (result) {
            if (result.winner === 'O') return 10 - depth;
            if (result.winner === 'X') return depth - 10;
            return 0;
        }

        if (isMax) {
            let best = -Infinity;
            for (let i = 0; i < 9; i++) {
                if (!b[i]) {
                    b[i] = 'O';
                    best = Math.max(best, minimax(b, false, depth + 1));
                    b[i] = null;
                }
            }
            return best;
        } else {
            let best = Infinity;
            for (let i = 0; i < 9; i++) {
                if (!b[i]) {
                    b[i] = 'X';
                    best = Math.min(best, minimax(b, true, depth + 1));
                    b[i] = null;
                }
            }
            return best;
        }
    }

    function aiMove() {
        let bestScore = -Infinity;
        let bestMove = -1;
        for (let i = 0; i < 9; i++) {
            if (!boardState[i]) {
                boardState[i] = 'O';
                const score = minimax(boardState, false, 0);
                boardState[i] = null;
                if (score > bestScore) {
                    bestScore = score;
                    bestMove = i;
                }
            }
        }
        if (bestMove !== -1) {
            boardState[bestMove] = 'O';
            cells[bestMove].textContent = 'O';
            cells[bestMove].classList.add('o');
        }
    }

    function handleResult() {
        const result = checkWinner(boardState);
        if (result) {
            gameOver = true;
            if (result.winner === 'X') {
                statusEl.textContent = '🎉 You win!';
                playerScore++;
                playerScoreEl.textContent = playerScore;
            } else if (result.winner === 'O') {
                statusEl.textContent = '🤖 AI wins!';
                aiScore++;
                aiScoreEl.textContent = aiScore;
            } else {
                statusEl.textContent = "🤝 It's a draw!";
            }
            result.line.forEach(i => cells[i].classList.add('win'));
            return true;
        }
        return false;
    }

    cells.forEach(cell => {
        cell.addEventListener('click', () => {
            const idx = parseInt(cell.getAttribute('data-index'));
            if (boardState[idx] || !isPlayerTurn || gameOver) return;

            boardState[idx] = 'X';
            cell.textContent = 'X';
            cell.classList.add('x');

            if (handleResult()) return;

            isPlayerTurn = false;
            statusEl.textContent = 'AI thinking...';

            setTimeout(() => {
                aiMove();
                if (handleResult()) return;
                isPlayerTurn = true;
                statusEl.textContent = 'Your turn (X)';
            }, 400);
        });
    });

    resetBtn.addEventListener('click', reset);
    reset();
}

/* =============================================
   3. MEMORY MATCH
   ============================================= */
function initMemoryMatch() {
    const boardEl = document.getElementById('memoryBoard');
    if (!boardEl) return;
    const movesEl = document.getElementById('memoryMoves');
    const pairsEl = document.getElementById('memoryPairs');
    const resetBtn = document.getElementById('memoryReset');

    const emojis = ['🐍', '🧠', '📊', '🤖', '💻', '🎯', '🔬', '📈'];
    let cards, flipped, matched, moves, locked;

    function shuffle(arr) {
        const a = [...arr];
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    }

    function createBoard() {
        boardEl.innerHTML = '';
        cards = shuffle([...emojis, ...emojis]);
        flipped = [];
        matched = 0;
        moves = 0;
        locked = false;
        movesEl.textContent = '0';
        pairsEl.textContent = '0';

        cards.forEach((emoji, i) => {
            const card = document.createElement('div');
            card.className = 'memory-card';
            card.innerHTML = `
                <div class="memory-card-inner">
                    <div class="memory-card-front"></div>
                    <div class="memory-card-back">${emoji}</div>
                </div>
            `;
            card.addEventListener('click', () => flipCard(card, i, emoji));
            boardEl.appendChild(card);
        });
    }

    function flipCard(card, index, emoji) {
        if (locked || card.classList.contains('flipped') || card.classList.contains('matched')) return;

        card.classList.add('flipped');
        flipped.push({ card, index, emoji });

        if (flipped.length === 2) {
            moves++;
            movesEl.textContent = moves;
            locked = true;

            const [a, b] = flipped;
            if (a.emoji === b.emoji) {
                a.card.classList.add('matched');
                b.card.classList.add('matched');
                matched++;
                pairsEl.textContent = matched;
                flipped = [];
                locked = false;

                if (matched === emojis.length) {
                    setTimeout(() => {
                        alert(`🎉 You won in ${moves} moves!`);
                    }, 500);
                }
            } else {
                setTimeout(() => {
                    a.card.classList.remove('flipped');
                    b.card.classList.remove('flipped');
                    flipped = [];
                    locked = false;
                }, 800);
            }
        }
    }

    resetBtn.addEventListener('click', createBoard);
    createBoard();
}

/* =============================================
   4. TYPING SPEED TEST
   ============================================= */
function initTypingTest() {
    const displayEl = document.getElementById('typingDisplay');
    const inputEl = document.getElementById('typingInput');
    if (!displayEl || !inputEl) return;
    const timerEl = document.getElementById('typingTimer');
    const wpmEl = document.getElementById('typingWpm');
    const accuracyEl = document.getElementById('typingAccuracy');
    const startBtn = document.getElementById('typingStart');

    const sentences = [
        "Data science is the study of data to extract meaningful insights for business.",
        "Machine learning algorithms learn from data and improve over time without being explicitly programmed.",
        "Python is the most popular programming language for data science and artificial intelligence.",
        "A neural network is a series of algorithms that seeks to recognize patterns in data.",
        "Feature engineering is the process of using domain knowledge to create new features from raw data.",
        "Pandas is a powerful Python library used for data manipulation and analysis.",
        "Visualization helps us understand trends patterns and outliers in large datasets quickly.",
        "The goal of clustering is to group similar data points together without predefined labels.",
        "Natural language processing enables computers to understand and generate human language.",
        "Cross validation is a technique used to evaluate the performance of machine learning models."
    ];

    let currentText, timer, timeLeft, totalChars, correctChars, running;

    function getRandomText() {
        // Pick 2-3 sentences
        const shuffled = [...sentences].sort(() => Math.random() - 0.5);
        return shuffled.slice(0, 2 + Math.floor(Math.random() * 2)).join(' ');
    }

    function renderDisplay(typed) {
        const chars = currentText.split('');
        let html = '';
        chars.forEach((char, i) => {
            if (i < typed.length) {
                if (typed[i] === char) {
                    html += `<span class="correct">${char}</span>`;
                } else {
                    html += `<span class="incorrect">${char}</span>`;
                }
            } else if (i === typed.length) {
                html += `<span class="current">${char}</span>`;
            } else {
                html += char;
            }
        });
        displayEl.innerHTML = html;
    }

    function start() {
        currentText = getRandomText();
        renderDisplay('');
        inputEl.value = '';
        inputEl.disabled = false;
        inputEl.focus();
        timeLeft = 60;
        totalChars = 0;
        correctChars = 0;
        running = true;
        timerEl.textContent = '60';
        wpmEl.textContent = '0';
        accuracyEl.textContent = '100';
        startBtn.textContent = 'Restart';

        if (timer) clearInterval(timer);
        timer = setInterval(() => {
            timeLeft--;
            timerEl.textContent = timeLeft;
            // Calculate WPM
            const elapsed = 60 - timeLeft;
            if (elapsed > 0) {
                const wpm = Math.round((correctChars / 5) / (elapsed / 60));
                wpmEl.textContent = wpm;
            }
            if (timeLeft <= 0) {
                clearInterval(timer);
                running = false;
                inputEl.disabled = true;
                startBtn.textContent = 'Try Again';
            }
        }, 1000);
    }

    inputEl.addEventListener('input', () => {
        if (!running) return;
        const typed = inputEl.value;
        totalChars = typed.length;
        correctChars = 0;

        for (let i = 0; i < typed.length && i < currentText.length; i++) {
            if (typed[i] === currentText[i]) correctChars++;
        }

        const accuracy = totalChars > 0 ? Math.round((correctChars / totalChars) * 100) : 100;
        accuracyEl.textContent = accuracy;

        renderDisplay(typed);

        // If typed entire text, end early
        if (typed.length >= currentText.length) {
            clearInterval(timer);
            running = false;
            inputEl.disabled = true;
            const elapsed = 60 - timeLeft;
            const wpm = elapsed > 0 ? Math.round((correctChars / 5) / (elapsed / 60)) : 0;
            wpmEl.textContent = wpm;
            startBtn.textContent = 'Try Again';
        }
    });

    startBtn.addEventListener('click', start);

    // Initial display
    currentText = getRandomText();
    renderDisplay('');
}
