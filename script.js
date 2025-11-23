// Representação das peças
const PIECES = {
    WHITE_KING: '♔',
    WHITE_QUEEN: '♕',
    WHITE_ROOK: '♖',
    WHITE_BISHOP: '♗',
    WHITE_KNIGHT: '♘',
    WHITE_PAWN: '♙',
    BLACK_KING: '♚',
    BLACK_QUEEN: '♛',
    BLACK_ROOK: '♜',
    BLACK_BISHOP: '♝',
    BLACK_KNIGHT: '♞',
    BLACK_PAWN: '♟'
};

// Estado do jogo
let board = Array(8).fill(null).map(() => Array(8).fill(null));
let currentTurn = 'white';
let selectedCell = null;
let possibleMoves = [];
let lastPawnDoubleMove = null; // Para en passant: {row, col, turn}
let pieceMovedFlags = {
    whiteKing: false,
    whiteRookKingside: false,
    whiteRookQueenside: false,
    blackKing: false,
    blackRookKingside: false,
    blackRookQueenside: false
};

// Calcular e fixar tamanho do tabuleiro
function calculateBoardSize() {
    const container = document.querySelector('.container');
    const header = document.querySelector('header');
    const gameInfo = document.querySelector('.game-info');
    const statusMessage = document.querySelector('.status-message');
    const chessBoard = document.getElementById('chess-board');
    
    if (!container || !chessBoard) return;
    
    // Obter dimensões da viewport
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    
    // Obter alturas dos elementos
    const containerRect = container.getBoundingClientRect();
    const headerHeight = header ? header.offsetHeight : 0;
    const gameInfoHeight = gameInfo ? gameInfo.offsetHeight : 0;
    const statusHeight = statusMessage ? statusMessage.offsetHeight : 0;
    
    // Calcular espaços
    const containerPadding = parseInt(window.getComputedStyle(container).paddingTop) * 2 || 20;
    const margins = 30; // margens entre elementos
    
    // Espaço disponível (largura e altura)
    const availableWidth = viewportWidth - containerPadding - 20; // padding + margem extra
    const availableHeight = viewportHeight - headerHeight - gameInfoHeight - statusHeight - containerPadding - margins;
    
    // Calcular tamanho máximo mantendo proporção quadrada
    // Usar o menor valor para garantir que caiba em ambas as dimensões
    const maxSizeByWidth = availableWidth;
    const maxSizeByHeight = availableHeight;
    const maxSize = Math.min(maxSizeByWidth, maxSizeByHeight, 560);
    
    // Garantir tamanho mínimo para mobile
    const minSize = 280;
    const boardSize = Math.max(maxSize, minSize);
    
    // Aplicar tamanho fixo ao tabuleiro (sempre quadrado)
    chessBoard.style.width = boardSize + 'px';
    chessBoard.style.height = boardSize + 'px';
    chessBoard.style.minWidth = boardSize + 'px';
    chessBoard.style.minHeight = boardSize + 'px';
    chessBoard.style.maxWidth = boardSize + 'px';
    chessBoard.style.maxHeight = boardSize + 'px';
    
    // Calcular tamanho da fonte baseado no tamanho do tabuleiro
    const cellSize = boardSize / 8;
    const fontSize = Math.min(cellSize * 0.7, 50); // 70% do tamanho da célula, máximo 50px
    
    // Aplicar tamanho da fonte às células
    const cells = chessBoard.querySelectorAll('.cell');
    cells.forEach(cell => {
        cell.style.fontSize = fontSize + 'px';
    });
}

// Inicializar o tabuleiro
function initializeBoard() {
    const chessBoard = document.getElementById('chess-board');
    chessBoard.innerHTML = '';
    
    const letters = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
    
    // Criar células do tabuleiro
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.classList.add((row + col) % 2 === 0 ? 'light' : 'dark');
            cell.dataset.row = row;
            cell.dataset.col = col;
            cell.dataset.coord = (row === 7 ? letters[col] : '') + (col === 0 ? (8 - row) : '');
            
            cell.addEventListener('click', () => handleCellClick(row, col));
            
            chessBoard.appendChild(cell);
        }
    }
    
    // Calcular e fixar tamanho do tabuleiro
    calculateBoardSize();
    
    // Posicionar peças
    setupPieces();
    updateDisplay();
}

// Configurar peças no tabuleiro
function setupPieces() {
    board = Array(8).fill(null).map(() => Array(8).fill(null));
    
    // Resetar flags de movimento
    pieceMovedFlags = {
        whiteKing: false,
        whiteRookKingside: false,
        whiteRookQueenside: false,
        blackKing: false,
        blackRookKingside: false,
        blackRookQueenside: false
    };
    lastPawnDoubleMove = null;
    
    // Peças pretas (linha 0)
    board[0][0] = { type: 'rook', color: 'black', symbol: PIECES.BLACK_ROOK };
    board[0][1] = { type: 'knight', color: 'black', symbol: PIECES.BLACK_KNIGHT };
    board[0][2] = { type: 'bishop', color: 'black', symbol: PIECES.BLACK_BISHOP };
    board[0][3] = { type: 'queen', color: 'black', symbol: PIECES.BLACK_QUEEN };
    board[0][4] = { type: 'king', color: 'black', symbol: PIECES.BLACK_KING };
    board[0][5] = { type: 'bishop', color: 'black', symbol: PIECES.BLACK_BISHOP };
    board[0][6] = { type: 'knight', color: 'black', symbol: PIECES.BLACK_KNIGHT };
    board[0][7] = { type: 'rook', color: 'black', symbol: PIECES.BLACK_ROOK };
    
    // Peões pretos (linha 1)
    for (let col = 0; col < 8; col++) {
        board[1][col] = { type: 'pawn', color: 'black', symbol: PIECES.BLACK_PAWN };
    }
    
    // Peões brancos (linha 6)
    for (let col = 0; col < 8; col++) {
        board[6][col] = { type: 'pawn', color: 'white', symbol: PIECES.WHITE_PAWN };
    }
    
    // Peças brancas (linha 7)
    board[7][0] = { type: 'rook', color: 'white', symbol: PIECES.WHITE_ROOK };
    board[7][1] = { type: 'knight', color: 'white', symbol: PIECES.WHITE_KNIGHT };
    board[7][2] = { type: 'bishop', color: 'white', symbol: PIECES.WHITE_BISHOP };
    board[7][3] = { type: 'queen', color: 'white', symbol: PIECES.WHITE_QUEEN };
    board[7][4] = { type: 'king', color: 'white', symbol: PIECES.WHITE_KING };
    board[7][5] = { type: 'bishop', color: 'white', symbol: PIECES.WHITE_BISHOP };
    board[7][6] = { type: 'knight', color: 'white', symbol: PIECES.WHITE_KNIGHT };
    board[7][7] = { type: 'rook', color: 'white', symbol: PIECES.WHITE_ROOK };
}

// Atualizar exibição do tabuleiro
function updateDisplay() {
    const chessBoard = document.getElementById('chess-board');
    const cells = chessBoard.querySelectorAll('.cell');
    const boardSize = parseInt(chessBoard.style.width) || 560;
    const cellSize = boardSize / 8;
    const fontSize = Math.min(cellSize * 0.7, 50);
    
    cells.forEach(cell => {
        const row = parseInt(cell.dataset.row);
        const col = parseInt(cell.dataset.col);
        const piece = board[row][col];
        
        // Manter tamanho da fonte fixo
        cell.style.fontSize = fontSize + 'px';
        
        cell.innerHTML = piece ? `<span class="piece">${piece.symbol}</span>` : '';
        
        // Limpar classes de seleção
        cell.classList.remove('selected', 'possible-move', 'possible-capture', 'check');
    });
    
    // Mostrar células selecionadas e movimentos possíveis
    if (selectedCell) {
        const cell = document.querySelector(`.cell[data-row="${selectedCell.row}"][data-col="${selectedCell.col}"]`);
        if (cell) {
            cell.classList.add('selected');
        }
        
        possibleMoves.forEach(move => {
            const moveCell = document.querySelector(`.cell[data-row="${move.row}"][data-col="${move.col}"]`);
            if (moveCell) {
                // En passant é sempre uma captura, mesmo que a casa destino esteja vazia
                if (move.isEnPassant || board[move.row][move.col]) {
                    moveCell.classList.add('possible-capture');
                } else {
                    moveCell.classList.add('possible-move');
                }
            }
        });
    }
    
    // Atualizar indicador de turno
    document.getElementById('current-turn').textContent = currentTurn === 'white' ? 'Brancas' : 'Pretas';
}

// Manipular clique na célula
function handleCellClick(row, col) {
    const piece = board[row][col];
    
    // Se uma célula já está selecionada
    if (selectedCell) {
        // Tentar mover a peça
        const canMove = possibleMoves.some(move => move.row === row && move.col === col);
        
        if (canMove) {
            movePiece(selectedCell.row, selectedCell.col, row, col);
            selectedCell = null;
            possibleMoves = [];
        } else if (piece && piece.color === currentTurn) {
            // Selecionar nova peça
            selectedCell = { row, col };
            possibleMoves = getPossibleMoves(row, col);
        } else {
            // Desselecionar
            selectedCell = null;
            possibleMoves = [];
        }
    } else if (piece && piece.color === currentTurn) {
        // Selecionar peça
        selectedCell = { row, col };
        possibleMoves = getPossibleMoves(row, col);
    }
    
    updateDisplay();
    showStatus('');
}

// Mover peça
function movePiece(fromRow, fromCol, toRow, toCol) {
    const piece = board[fromRow][fromCol];
    
    // Verificar se é um roque
    if (piece.type === 'king' && Math.abs(toCol - fromCol) === 2) {
        performCastling(fromRow, fromCol, toRow, toCol);
        return;
    }
    
    // Verificar se é en passant ANTES de mover a peça
    let wasEnPassant = false;
    if (piece.type === 'pawn' && 
        toCol !== fromCol && 
        !board[toRow][toCol] && 
        lastPawnDoubleMove && 
        lastPawnDoubleMove.color !== piece.color &&
        toCol === lastPawnDoubleMove.col) {
        
        // Validar posições para en passant
        // Brancas na linha 3 capturam peão preto que está na linha 3, movendo para linha 2
        // Pretas na linha 4 capturam peão branco que está na linha 4, movendo para linha 5
        const isValidEnPassant = 
            (piece.color === 'white' && fromRow === 3 && toRow === 2 && lastPawnDoubleMove.row === 3) ||
            (piece.color === 'black' && fromRow === 4 && toRow === 5 && lastPawnDoubleMove.row === 4);
        
        if (isValidEnPassant) {
            // En passant: remover peão capturado que está na casa do lastPawnDoubleMove
            board[lastPawnDoubleMove.row][lastPawnDoubleMove.col] = null;
            wasEnPassant = true;
            showStatus('Captura en passant!', 'success');
            setTimeout(() => showStatus(''), 2000);
        }
    }
    
    // Mover a peça
    board[toRow][toCol] = piece;
    board[fromRow][fromCol] = null;
    
    // Rastrear movimentos para roque
    if (piece.type === 'king') {
        if (piece.color === 'white') {
            pieceMovedFlags.whiteKing = true;
        } else {
            pieceMovedFlags.blackKing = true;
        }
    }
    
    if (piece.type === 'rook') {
        if (piece.color === 'white') {
            if (fromRow === 7 && fromCol === 0) pieceMovedFlags.whiteRookQueenside = true;
            if (fromRow === 7 && fromCol === 7) pieceMovedFlags.whiteRookKingside = true;
        } else {
            if (fromRow === 0 && fromCol === 0) pieceMovedFlags.blackRookQueenside = true;
            if (fromRow === 0 && fromCol === 7) pieceMovedFlags.blackRookKingside = true;
        }
    }
    
    // Rastrear movimento duplo do peão para en passant
    if (piece.type === 'pawn' && Math.abs(toRow - fromRow) === 2) {
        // Movimento duplo: criar oportunidade de en passant para o adversário
        lastPawnDoubleMove = { 
            row: toRow,       // Linha onde o peão está agora
            col: toCol,       // Coluna onde o peão está agora
            color: piece.color // Cor do peão que fez o movimento duplo
        };
    } else if (!wasEnPassant) {
        // Qualquer movimento que não seja movimento duplo ou en passant limpa a oportunidade
        lastPawnDoubleMove = null;
    }
    
    // Limpar en passant após usar
    if (wasEnPassant) {
        lastPawnDoubleMove = null;
    }
    
    // Trocar turno
    currentTurn = currentTurn === 'white' ? 'black' : 'white';
    
    // Verificar xeque
    if (isInCheck(currentTurn)) {
        showStatus(`${currentTurn === 'white' ? 'Brancas' : 'Pretas'} estão em xeque!`, 'error');
    }
}

// Validar se roque é permitido (verificação de segurança)
function isValidCastling(color, isKingside) {
    const kingRow = color === 'white' ? 7 : 0;
    const kingCol = 4;
    
    // O rei não pode estar em xeque
    if (isInCheck(color)) return false;
    
    // Verificar se as casas não estão sob ataque
    if (isKingside) {
        // Roque pequeno: verificar casas f1/f8 e g1/g8
        if (isSquareAttacked(kingRow, 5, color) || isSquareAttacked(kingRow, 6, color)) {
            return false;
        }
    } else {
        // Roque grande: verificar casas c1/c8, d1/d8
        if (isSquareAttacked(kingRow, 2, color) || isSquareAttacked(kingRow, 3, color)) {
            return false;
        }
    }
    
    return true;
}

// Executar roque
function performCastling(kingRow, kingCol, toRow, toCol) {
    const piece = board[kingRow][kingCol];
    const isKingside = toCol > kingCol;
    
    // Mover rei
    board[toRow][toCol] = piece;
    board[kingRow][kingCol] = null;
    
    // Mover torre
    if (isKingside) {
        // Roque pequeno (kingside)
        board[kingRow][5] = board[kingRow][7];
        board[kingRow][7] = null;
    } else {
        // Roque grande (queenside)
        board[kingRow][3] = board[kingRow][0];
        board[kingRow][0] = null;
    }
    
    // Marcar que rei e torre se moveram
    if (piece.color === 'white') {
        pieceMovedFlags.whiteKing = true;
        pieceMovedFlags.whiteRookKingside = true;
        pieceMovedFlags.whiteRookQueenside = true;
    } else {
        pieceMovedFlags.blackKing = true;
        pieceMovedFlags.blackRookKingside = true;
        pieceMovedFlags.blackRookQueenside = true;
    }
    
    showStatus(`Roque ${isKingside ? 'pequeno' : 'grande'}!`, 'success');
    setTimeout(() => showStatus(''), 2000);
    
    // Trocar turno
    currentTurn = currentTurn === 'white' ? 'black' : 'white';
    
    // Verificar xeque
    if (isInCheck(currentTurn)) {
        showStatus(`${currentTurn === 'white' ? 'Brancas' : 'Pretas'} estão em xeque!`, 'error');
    }
}

// Obter movimentos possíveis para uma peça
function getPossibleMoves(row, col) {
    const piece = board[row][col];
    if (!piece) return [];
    
    const moves = [];
    
    switch (piece.type) {
        case 'pawn':
            moves.push(...getPawnMoves(row, col, piece.color));
            break;
        case 'rook':
            moves.push(...getRookMoves(row, col, piece.color));
            break;
        case 'knight':
            moves.push(...getKnightMoves(row, col, piece.color));
            break;
        case 'bishop':
            moves.push(...getBishopMoves(row, col, piece.color));
            break;
        case 'queen':
            moves.push(...getQueenMoves(row, col, piece.color));
            break;
        case 'king':
            moves.push(...getKingMoves(row, col, piece.color));
            break;
    }
    
    // Filtrar movimentos que colocariam o rei em xeque
    return moves.filter(move => {
        // Para roque, usar validação especial
        if (move.isCastling) {
            return isValidCastling(piece.color, move.kingside);
        }
        
        // Para en passant, validar que não deixa o rei em xeque
        if (move.isEnPassant) {
            const testBoard = JSON.parse(JSON.stringify(board));
            testBoard[move.row][move.col] = testBoard[row][col];
            testBoard[row][col] = null;
            // Remover peão capturado em en passant (na linha original do peão capturado)
            if (move.capturedPawnRow !== undefined && move.capturedPawnCol !== undefined) {
                testBoard[move.capturedPawnRow][move.capturedPawnCol] = null;
            } else {
                // Fallback: calcular posição do peão capturado
                const capturedPawnRow = piece.color === 'white' ? move.row + 1 : move.row - 1;
                testBoard[capturedPawnRow][move.col] = null;
            }
            return !wouldBeInCheck(testBoard, piece.color, move.row, move.col);
        }
        
        // Movimentos normais
        const testBoard = JSON.parse(JSON.stringify(board));
        testBoard[move.row][move.col] = testBoard[row][col];
        testBoard[row][col] = null;
        return !wouldBeInCheck(testBoard, piece.color, move.row, move.col);
    });
}

// Movimentos do peão
function getPawnMoves(row, col, color) {
    const moves = [];
    const direction = color === 'white' ? -1 : 1;
    const startRow = color === 'white' ? 6 : 1;
    
    // Movimento para frente
    if (row + direction >= 0 && row + direction < 8 && !board[row + direction][col]) {
        moves.push({ row: row + direction, col });
        
        // Movimento duplo do início
        if (row === startRow && !board[row + 2 * direction][col]) {
            moves.push({ row: row + 2 * direction, col });
        }
    }
    
    // Captura diagonal
    for (const dCol of [-1, 1]) {
        const newCol = col + dCol;
        if (newCol >= 0 && newCol < 8 && row + direction >= 0 && row + direction < 8) {
            const target = board[row + direction][newCol];
            if (target && target.color !== color) {
                moves.push({ row: row + direction, col: newCol });
            }
        }
    }
    
    // Captura en passant
    // En passant só está disponível imediatamente após um peão adversário avançar duas casas
    if (lastPawnDoubleMove && 
        lastPawnDoubleMove.color !== color &&  // Peão adversário
        lastPawnDoubleMove.row === (color === 'white' ? 3 : 4) &&  // Peão adversário está na linha correta
        row === (color === 'white' ? 3 : 4)) {  // Nosso peão está na linha correta
        
        // Verificar se os peões estão em colunas adjacentes
        if (Math.abs(lastPawnDoubleMove.col - col) === 1) {
            // A captura en passant move o peão para a casa diagonal (uma casa à frente e na coluna do peão capturado)
            const captureRow = row + direction;
            const captureCol = lastPawnDoubleMove.col;
            
            // Garantir que a casa de destino está dentro do tabuleiro
            if (captureRow >= 0 && captureRow < 8 && captureCol >= 0 && captureCol < 8) {
                moves.push({ 
                    row: captureRow, 
                    col: captureCol,
                    isEnPassant: true,
                    capturedPawnRow: lastPawnDoubleMove.row,
                    capturedPawnCol: lastPawnDoubleMove.col
                });
            }
        }
    }
    
    return moves;
}

// Movimentos da torre
function getRookMoves(row, col, color) {
    const moves = [];
    const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    
    for (const [dRow, dCol] of directions) {
        for (let i = 1; i < 8; i++) {
            const newRow = row + dRow * i;
            const newCol = col + dCol * i;
            
            if (newRow < 0 || newRow >= 8 || newCol < 0 || newCol >= 8) break;
            
            if (!board[newRow][newCol]) {
                moves.push({ row: newRow, col: newCol });
            } else {
                if (board[newRow][newCol].color !== color) {
                    moves.push({ row: newRow, col: newCol });
                }
                break;
            }
        }
    }
    
    return moves;
}

// Movimentos do cavalo
function getKnightMoves(row, col, color) {
    const moves = [];
    const knightMoves = [
        [-2, -1], [-2, 1], [-1, -2], [-1, 2],
        [1, -2], [1, 2], [2, -1], [2, 1]
    ];
    
    for (const [dRow, dCol] of knightMoves) {
        const newRow = row + dRow;
        const newCol = col + dCol;
        
        if (newRow >= 0 && newRow < 8 && newCol >= 0 && newCol < 8) {
            if (!board[newRow][newCol] || board[newRow][newCol].color !== color) {
                moves.push({ row: newRow, col: newCol });
            }
        }
    }
    
    return moves;
}

// Movimentos do bispo
function getBishopMoves(row, col, color) {
    const moves = [];
    const directions = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
    
    for (const [dRow, dCol] of directions) {
        for (let i = 1; i < 8; i++) {
            const newRow = row + dRow * i;
            const newCol = col + dCol * i;
            
            if (newRow < 0 || newRow >= 8 || newCol < 0 || newCol >= 8) break;
            
            if (!board[newRow][newCol]) {
                moves.push({ row: newRow, col: newCol });
            } else {
                if (board[newRow][newCol].color !== color) {
                    moves.push({ row: newRow, col: newCol });
                }
                break;
            }
        }
    }
    
    return moves;
}

// Movimentos da rainha
function getQueenMoves(row, col, color) {
    return [...getRookMoves(row, col, color), ...getBishopMoves(row, col, color)];
}

// Movimentos do rei
function getKingMoves(row, col, color) {
    const moves = [];
    const directions = [
        [-1, -1], [-1, 0], [-1, 1],
        [0, -1], [0, 1],
        [1, -1], [1, 0], [1, 1]
    ];
    
    for (const [dRow, dCol] of directions) {
        const newRow = row + dRow;
        const newCol = col + dCol;
        
        if (newRow >= 0 && newRow < 8 && newCol >= 0 && newCol < 8) {
            if (!board[newRow][newCol] || board[newRow][newCol].color !== color) {
                moves.push({ row: newRow, col: newCol });
            }
        }
    }
    
    // Adicionar movimentos de roque
    moves.push(...getCastlingMoves(row, col, color));
    
    return moves;
}

// Obter movimentos de roque possíveis
function getCastlingMoves(kingRow, kingCol, color) {
    const moves = [];
    
    const kingRowExpected = color === 'white' ? 7 : 0;
    if (kingRow !== kingRowExpected || kingCol !== 4) return moves; // Rei não está na posição inicial
    
    // Verificar se rei e torres se moveram
    const kingMoved = color === 'white' ? pieceMovedFlags.whiteKing : pieceMovedFlags.blackKing;
    const rookKingsideMoved = color === 'white' ? pieceMovedFlags.whiteRookKingside : pieceMovedFlags.blackRookKingside;
    const rookQueensideMoved = color === 'white' ? pieceMovedFlags.whiteRookQueenside : pieceMovedFlags.blackRookQueenside;
    
    if (kingMoved) return moves; // Rei já se moveu
    
    // Roque pequeno (kingside)
    if (!rookKingsideMoved) {
        const rook = board[kingRow][7];
        if (rook && rook.type === 'rook' && rook.color === color) {
            // Verificar se as casas entre rei e torre estão vazias
            if (!board[kingRow][5] && !board[kingRow][6]) {
                // Validar se é seguro fazer roque
                if (isValidCastling(color, true)) {
                    moves.push({ row: kingRow, col: 6, isCastling: true, kingside: true });
                }
            }
        }
    }
    
    // Roque grande (queenside)
    if (!rookQueensideMoved) {
        const rook = board[kingRow][0];
        if (rook && rook.type === 'rook' && rook.color === color) {
            // Verificar se as casas entre rei e torre estão vazias
            if (!board[kingRow][1] && !board[kingRow][2] && !board[kingRow][3]) {
                // Validar se é seguro fazer roque
                if (isValidCastling(color, false)) {
                    moves.push({ row: kingRow, col: 2, isCastling: true, kingside: false });
                }
            }
        }
    }
    
    return moves;
}

// Verificar se o rei está em xeque
function isInCheck(color) {
    const kingPos = findKing(color);
    if (!kingPos) return false;
    
    return isSquareAttacked(kingPos.row, kingPos.col, color);
}

// Verificar se um movimento colocaria o rei em xeque
function wouldBeInCheck(testBoard, color, newRow, newCol) {
    // Encontrar a posição do rei após o movimento
    let kingPos = findKing(color);
    
    // Se o movimento é do próprio rei, usar a nova posição
    const piece = testBoard[newRow] && testBoard[newRow][newCol];
    if (piece && piece.type === 'king' && piece.color === color) {
        kingPos = { row: newRow, col: newCol };
    }
    
    if (!kingPos) return false;
    
    // Verificar se a nova posição do rei está sob ataque
    return isSquareAttackedInBoard(testBoard, kingPos.row, kingPos.col, color);
}

// Encontrar posição do rei
function findKing(color) {
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            if (board[row][col] && board[row][col].type === 'king' && board[row][col].color === color) {
                return { row, col };
            }
        }
    }
    return null;
}

// Verificar se uma casa está sob ataque
function isSquareAttacked(row, col, color) {
    return isSquareAttackedInBoard(board, row, col, color);
}

// Verificar se uma casa está sob ataque em um tabuleiro específico
function isSquareAttackedInBoard(testBoard, row, col, color) {
    const opponentColor = color === 'white' ? 'black' : 'white';
    
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const piece = testBoard[r][c];
            if (piece && piece.color === opponentColor) {
                const moves = getMovesForPiece(testBoard, r, c, piece);
                if (moves.some(move => move.row === row && move.col === col)) {
                    return true;
                }
            }
        }
    }
    
    return false;
}

// Obter movimentos de uma peça em um tabuleiro específico
function getMovesForPiece(testBoard, row, col, piece) {
    switch (piece.type) {
        case 'pawn':
            return getPawnMovesInBoard(testBoard, row, col, piece.color);
        case 'rook':
            return getRookMovesInBoard(testBoard, row, col, piece.color);
        case 'knight':
            return getKnightMovesInBoard(testBoard, row, col, piece.color);
        case 'bishop':
            return getBishopMovesInBoard(testBoard, row, col, piece.color);
        case 'queen':
            return [...getRookMovesInBoard(testBoard, row, col, piece.color), 
                   ...getBishopMovesInBoard(testBoard, row, col, piece.color)];
        case 'king':
            return getKingMovesInBoard(testBoard, row, col, piece.color);
        default:
            return [];
    }
}

// Versões das funções de movimento que trabalham com um tabuleiro específico
function getPawnMovesInBoard(testBoard, row, col, color) {
    const moves = [];
    const direction = color === 'white' ? -1 : 1;
    
    // Captura diagonal
    for (const dCol of [-1, 1]) {
        const newCol = col + dCol;
        if (newCol >= 0 && newCol < 8 && row + direction >= 0 && row + direction < 8) {
            const target = testBoard[row + direction][newCol];
            if (target && target.color !== color) {
                moves.push({ row: row + direction, col: newCol });
            }
        }
    }
    
    return moves;
}

function getRookMovesInBoard(testBoard, row, col, color) {
    const moves = [];
    const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    
    for (const [dRow, dCol] of directions) {
        for (let i = 1; i < 8; i++) {
            const newRow = row + dRow * i;
            const newCol = col + dCol * i;
            
            if (newRow < 0 || newRow >= 8 || newCol < 0 || newCol >= 8) break;
            
            if (!testBoard[newRow][newCol]) {
                moves.push({ row: newRow, col: newCol });
            } else {
                if (testBoard[newRow][newCol].color !== color) {
                    moves.push({ row: newRow, col: newCol });
                }
                break;
            }
        }
    }
    
    return moves;
}

function getKnightMovesInBoard(testBoard, row, col, color) {
    const moves = [];
    const knightMoves = [
        [-2, -1], [-2, 1], [-1, -2], [-1, 2],
        [1, -2], [1, 2], [2, -1], [2, 1]
    ];
    
    for (const [dRow, dCol] of knightMoves) {
        const newRow = row + dRow;
        const newCol = col + dCol;
        
        if (newRow >= 0 && newRow < 8 && newCol >= 0 && newCol < 8) {
            if (!testBoard[newRow][newCol] || testBoard[newRow][newCol].color !== color) {
                moves.push({ row: newRow, col: newCol });
            }
        }
    }
    
    return moves;
}

function getBishopMovesInBoard(testBoard, row, col, color) {
    const moves = [];
    const directions = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
    
    for (const [dRow, dCol] of directions) {
        for (let i = 1; i < 8; i++) {
            const newRow = row + dRow * i;
            const newCol = col + dCol * i;
            
            if (newRow < 0 || newRow >= 8 || newCol < 0 || newCol >= 8) break;
            
            if (!testBoard[newRow][newCol]) {
                moves.push({ row: newRow, col: newCol });
            } else {
                if (testBoard[newRow][newCol].color !== color) {
                    moves.push({ row: newRow, col: newCol });
                }
                break;
            }
        }
    }
    
    return moves;
}

function getKingMovesInBoard(testBoard, row, col, color) {
    const moves = [];
    const directions = [
        [-1, -1], [-1, 0], [-1, 1],
        [0, -1], [0, 1],
        [1, -1], [1, 0], [1, 1]
    ];
    
    for (const [dRow, dCol] of directions) {
        const newRow = row + dRow;
        const newCol = col + dCol;
        
        if (newRow >= 0 && newRow < 8 && newCol >= 0 && newCol < 8) {
            if (!testBoard[newRow][newCol] || testBoard[newRow][newCol].color !== color) {
                moves.push({ row: newRow, col: newCol });
            }
        }
    }
    
    return moves;
}

// Mostrar mensagem de status
function showStatus(message, type = '') {
    const statusEl = document.getElementById('status-message');
    statusEl.textContent = message;
    statusEl.className = 'status-message ' + type;
}

// Reiniciar jogo
function resetGame() {
    currentTurn = 'white';
    selectedCell = null;
    possibleMoves = [];
    lastPawnDoubleMove = null;
    pieceMovedFlags = {
        whiteKing: false,
        whiteRookKingside: false,
        whiteRookQueenside: false,
        blackKing: false,
        blackRookKingside: false,
        blackRookQueenside: false
    };
    setupPieces();
    calculateBoardSize(); // Recalcular tamanho ao reiniciar
    updateDisplay();
    showStatus('Novo jogo iniciado!', 'success');
    setTimeout(() => showStatus(''), 2000);
}

// Event listeners
document.getElementById('reset-btn').addEventListener('click', resetGame);

// Recalcular tamanho do tabuleiro ao redimensionar a janela
let resizeTimeout;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
        calculateBoardSize();
        updateDisplay(); // Atualizar tamanho das fontes também
    }, 100);
});

// Inicializar o jogo quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
    initializeBoard();
    showStatus('Jogo iniciado! Brancas começam.', 'success');
    setTimeout(() => showStatus(''), 3000);
    
    // Recalcular após renderização completa
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            calculateBoardSize();
            updateDisplay();
        });
    });
});

