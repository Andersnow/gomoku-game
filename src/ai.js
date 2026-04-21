import { BOARD_SIZE, WIN_COUNT, PLAYER } from './constants.js'

const DIRECTIONS = [
  [0, 1],
  [1, 0],
  [1, 1],
  [1, -1]
]

const PATTERN_SCORES = {
  FIVE: 100000,
  LIVE_FOUR: 10000,
  RUSH_FOUR: 1000,
  LIVE_THREE: 1000,
  SLEEP_THREE: 100,
  LIVE_TWO: 100,
  SLEEP_TWO: 10,
  LIVE_ONE: 1
}

const CENTER_WEIGHT = 7
const POSITION_WEIGHTS = createPositionWeights()

function createPositionWeights() {
  const weights = []
  const center = Math.floor(BOARD_SIZE / 2)
  for (let i = 0; i < BOARD_SIZE; i++) {
    weights[i] = []
    for (let j = 0; j < BOARD_SIZE; j++) {
      const distFromCenter = Math.abs(i - center) + Math.abs(j - center)
      weights[i][j] = Math.max(0, CENTER_WEIGHT - distFromCenter)
    }
  }
  return weights
}

export function evaluateBoard(board, player) {
  let score = 0
  const opponent = player === PLAYER.BLACK ? PLAYER.WHITE : PLAYER.BLACK

  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (board[row][col] === player) {
        score += POSITION_WEIGHTS[row][col]
      } else if (board[row][col] === opponent) {
        score -= POSITION_WEIGHTS[row][col]
      }
    }
  }

  for (const [dx, dy] of DIRECTIONS) {
    score += evaluateDirection(board, player, dx, dy)
    score -= evaluateDirection(board, opponent, dx, dy) * 1.1
  }

  return score
}

function evaluateDirection(board, player, dx, dy) {
  let totalScore = 0
  let row = 0
  while (row < BOARD_SIZE) {
    let col = 0
    while (col < BOARD_SIZE) {
      const pattern = getPattern(board, row, col, dx, dy, player)
      if (pattern.length >= 5) {
        const count = countConsecutive(board, row, col, dx, dy, player)
        if (count >= 5) {
          totalScore += PATTERN_SCORES.FIVE
        } else if (count === 4) {
          const openEnds = countOpenEnds(board, row, col, dx, dy, player, count)
          if (openEnds === 2) {
            totalScore += PATTERN_SCORES.LIVE_FOUR
          } else if (openEnds === 1) {
            totalScore += PATTERN_SCORES.RUSH_FOUR
          }
        } else if (count === 3) {
          const openEnds = countOpenEnds(board, row, col, dx, dy, player, count)
          if (openEnds === 2) {
            totalScore += PATTERN_SCORES.LIVE_THREE
          } else if (openEnds === 1) {
            totalScore += PATTERN_SCORES.SLEEP_THREE
          }
        } else if (count === 2) {
          const openEnds = countOpenEnds(board, row, col, dx, dy, player, count)
          if (openEnds === 2) {
            totalScore += PATTERN_SCORES.LIVE_TWO
          } else if (openEnds === 1) {
            totalScore += PATTERN_SCORES.SLEEP_TWO
          }
        }
      }
      col++
    }
    row++
  }
  return totalScore
}

function getPattern(board, row, col, dx, dy, player) {
  let pattern = ''
  let r = row
  let c = col
  for (let i = 0; i < 6 && r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE; i++) {
    if (board[r][c] === player) {
      pattern += 'o'
    } else if (board[r][c] === null) {
      pattern += '_'
    } else {
      pattern += 'x'
    }
    r += dy
    c += dx
  }
  return pattern
}

function countConsecutive(board, row, col, dx, dy, player) {
  let count = 0
  let r = row
  let c = col
  while (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE && board[r][c] === player) {
    count++
    r += dy
    c += dx
  }
  return count
}

function countOpenEnds(board, row, col, dx, dy, player, count) {
  let openEnds = 0

  let r1 = row - dy
  let c1 = col - dx
  if (r1 >= 0 && r1 < BOARD_SIZE && c1 >= 0 && c1 < BOARD_SIZE && board[r1][c1] === null) {
    openEnds++
  }

  let r2 = row + dy * count
  let c2 = col + dx * count
  if (r2 >= 0 && r2 < BOARD_SIZE && c2 >= 0 && c2 < BOARD_SIZE && board[r2][c2] === null) {
    openEnds++
  }

  return openEnds
}

export function findBestMove(board, player, difficulty = 'medium') {
  const depth = difficulty === 'easy' ? 2 : difficulty === 'medium' ? 3 : 4
  return minimax(board, depth, player, true, -Infinity, Infinity)
}

function minimax(board, depth, player, isMaximizing, alpha, beta) {
  const opponent = player === PLAYER.BLACK ? PLAYER.WHITE : PLAYER.BLACK

  if (hasWinner(board, opponent)) {
    return isMaximizing ? -100000 + depth : 100000 - depth
  }

  if (depth === 0 || isBoardFull(board)) {
    return evaluateBoard(board, player)
  }

  const candidates = getCandidateMoves(board)
  if (candidates.length === 0) {
    return evaluateBoard(board, player)
  }

  let bestMove = candidates[0]
  let bestScore = isMaximizing ? -Infinity : Infinity

  for (const move of candidates) {
    board[move.row][move.col] = isMaximizing ? player : opponent
    const score = minimax(board, depth - 1, player, !isMaximizing, alpha, beta)
    board[move.row][move.col] = null

    if (isMaximizing) {
      if (score > bestScore) {
        bestScore = score
        bestMove = move
      }
      alpha = Math.max(alpha, score)
    } else {
      if (score < bestScore) {
        bestScore = score
        bestMove = move
      }
      beta = Math.min(beta, score)
    }

    if (beta <= alpha) break
  }

  return isMaximizing ? bestScore : bestScore
}

function getCandidateMoves(board) {
  const moves = []
  const visited = new Set()

  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (board[row][col] !== null) {
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const nr = row + dr
            const nc = col + dc
            const key = `${nr},${nc}`
            if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE &&
                board[nr][nc] === null && !visited.has(key)) {
              visited.add(key)
              moves.push({ row: nr, col: nc, score: POSITION_WEIGHTS[nr][nc] })
            }
          }
        }
      }
    }
  }

  if (moves.length === 0) {
    const center = Math.floor(BOARD_SIZE / 2)
    if (board[center][center] === null) {
      moves.push({ row: center, col: center })
    } else {
      moves.push({ row: center - 1, col: center - 1 })
    }
  }

  moves.sort((a, b) => b.score - a.score)
  return moves.slice(0, 15)
}

function hasWinner(board, player) {
  for (const [dx, dy] of DIRECTIONS) {
    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        if (board[row][col] === player) {
          let count = 0
          let r = row
          let c = col
          while (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE && board[r][c] === player) {
            count++
            r += dy
            c += dx
          }
          if (count >= WIN_COUNT) return true
        }
      }
    }
  }
  return false
}

function isBoardFull(board) {
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (board[row][col] === null) return false
    }
  }
  return true
}

export const DIFFICULTY = {
  EASY: 'easy',
  MEDIUM: 'medium',
  HARD: 'hard'
}

export const GAME_MODE = {
  PVP: 'pvp',
  PVE: 'pve'
}
