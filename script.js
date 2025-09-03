document.addEventListener('DOMContentLoaded', () => {
    const gameBoard = document.querySelector('.game-board');
    const scoreDisplay = document.querySelector('#score');
    const startBtn = document.querySelector('#start-button');
    const width = 10;
    const height = 20;
    let score = 0;
    let timerId = null;
    let currentPosition = 4;
    let currentRotation = 0;

    // Crear la cuadrícula del juego (200 celdas visibles)
    let squares = Array.from({ length: width * height }, () => document.createElement('div'));
    gameBoard.append(...squares);

    // Crear el "suelo" invisible para detener las piezas (10 celdas)
    let floor = Array.from({ length: width }, () => {
        const div = document.createElement('div');
        div.classList.add('taken'); // Marcar como ocupado
        return div;
    });
    gameBoard.append(...floor);
    
    // Unir el tablero y el suelo en un solo array para facilitar la lógica
    squares = Array.from(gameBoard.querySelectorAll('.game-board div'));

    // Definiciones de los Tetrominós (más estandarizadas)
    const lTetromino = [
        [1, width + 1, width * 2 + 1, 2],
        [width, width + 1, width + 2, width * 2 + 2],
        [1, width + 1, width * 2, width * 2 + 1],
        [width, width * 2, width * 2 + 1, width * 2 + 2]
    ];
    const zTetromino = [
        [0, width, width + 1, width * 2 + 1],
        [width + 1, width + 2, width * 2, width * 2 + 1],
        [0, width, width + 1, width * 2 + 1],
        [width + 1, width + 2, width * 2, width * 2 + 1]
    ];
    const tTetromino = [
        [1, width, width + 1, width + 2],
        [1, width + 1, width + 2, width * 2 + 1],
        [width, width + 1, width + 2, width * 2 + 1],
        [1, width, width + 1, width * 2 + 1]
    ];
    const oTetromino = [
        [0, 1, width, width + 1],
        [0, 1, width, width + 1],
        [0, 1, width, width + 1],
        [0, 1, width, width + 1]
    ];
    const iTetromino = [
        [1, width + 1, width * 2 + 1, width * 3 + 1],
        [width, width + 1, width + 2, width + 3],
        [1, width + 1, width * 2 + 1, width * 3 + 1],
        [width, width + 1, width + 2, width + 3]
    ];
    const jTetromino = [
        [0, 1, width + 1, width * 2 + 1],
        [width, width + 1, width + 2, 2],
        [1, width + 1, width * 2 + 1, width*2+2],
        [width, width*2, width*2+1, width*2+2]
    ];
    const sTetromino = [
        [width, width + 1, 1, 2],
        [0, width, width + 1, width * 2 + 1],
        [width, width + 1, 1, 2],
        [0, width, width + 1, width * 2 + 1]
    ];
    
    const theTetrominoes = [lTetromino, zTetromino, tTetromino, oTetromino, iTetromino, jTetromino, sTetromino];
    const colors = ['l-tetromino', 'z-tetromino', 't-tetromino', 'o-tetromino', 'i-tetromino', 'j-tetromino', 's-tetromino'];
    
    let random = Math.floor(Math.random() * theTetrominoes.length);
    let current = theTetrominoes[random][currentRotation];

    // --- Funciones de Dibujo ---
    function draw() {
        current.forEach(index => {
            squares[currentPosition + index].classList.add('tetromino', colors[random]);
        });
    }

    function undraw() {
        current.forEach(index => {
            squares[currentPosition + index].classList.remove('tetromino', colors[random]);
        });
    }

    // --- Funciones de Movimiento y Control ---
    function control(e) {
        if (!timerId) return; // No hacer nada si el juego está pausado
        if (e.keyCode === 37) moveLeft();
        else if (e.keyCode === 38) rotate();
        else if (e.keyCode === 39) moveRight();
        else if (e.keyCode === 40) moveDown();
    }
    document.addEventListener('keydown', control);
    
    function moveDown() {
        undraw();
        currentPosition += width;
        draw();
        freeze();
    }

    // --- Lógica Principal del Juego ---
    function freeze() {
        // Si alguno de los bloques de la pieza va a tocar una celda "taken" en el siguiente movimiento...
        if (current.some(index => squares[currentPosition + index + width].classList.contains('taken'))) {
            // ...entonces congela la pieza en su lugar actual.
            current.forEach(index => squares[currentPosition + index].classList.add('taken'));
            // Y genera una nueva pieza.
            newTetromino();
        }
    }

    function newTetromino() {
        random = Math.floor(Math.random() * theTetrominoes.length);
        currentRotation = 0;
        current = theTetrominoes[random][currentRotation];
        currentPosition = 4;
        addScore(); // Revisar si se completaron líneas antes de dibujar la nueva pieza
        draw();
        gameOver();
    }

    function moveLeft() {
        undraw();
        const isAtLeftEdge = current.some(index => (currentPosition + index) % width === 0);
        if (!isAtLeftEdge) currentPosition -= 1;
        if (current.some(index => squares[currentPosition + index].classList.contains('taken'))) {
            currentPosition += 1;
        }
        draw();
    }

    function moveRight() {
        undraw();
        const isAtRightEdge = current.some(index => (currentPosition + index) % width === width - 1);
        if (!isAtRightEdge) currentPosition += 1;
        if (current.some(index => squares[currentPosition + index].classList.contains('taken'))) {
            currentPosition -= 1;
        }
        draw();
    }

    function rotate() {
        undraw();
        const nextRotation = (currentRotation + 1) % current.length;
        const potentialPiece = theTetrominoes[random][nextRotation];
        
        // Comprobación de colisión al rotar
        const isAtRightEdge = potentialPiece.some(index => (currentPosition + index) % width === width - 1);
        const isAtLeftEdge = potentialPiece.some(index => (currentPosition + index) % width === 0);
        
        // Evita rotaciones que "envuelvan" la pantalla
        if(!(isAtLeftEdge && isAtRightEdge)) {
            currentRotation = nextRotation;
            current = potentialPiece;
        }
        
        draw();
    }

    function addScore() {
        for (let i = 0; i < width * height; i += width) {
            const row = Array.from({ length: width }, (_, k) => i + k);

            if (row.every(index => squares[index].classList.contains('taken'))) {
                score += 10;
                scoreDisplay.textContent = score;

                // Elimina la fila visualmente y del array de celdas
                row.forEach(index => {
                    squares[index].classList.remove('taken', 'tetromino', ...colors);
                });
                const removedRow = squares.splice(i, width);
                squares = removedRow.concat(squares);
                gameBoard.prepend(...removedRow); // Mueve los divs al principio del tablero
            }
        }
    }

    function gameOver() {
        if (current.some(index => squares[currentPosition + index].classList.contains('taken'))) {
            scoreDisplay.textContent = '¡Fin del Juego!';
            clearInterval(timerId);
            timerId = null;
        }
    }

    startBtn.addEventListener('click', () => {
        if (timerId) {
            clearInterval(timerId);
            timerId = null;
        } else {
            draw();
            timerId = setInterval(moveDown, 800); // Un poco más rápido
        }
    });
});