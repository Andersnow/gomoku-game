<template>
  <div class="game-container">
    <h1 class="title">五子棋</h1>

    <div class="mode-selector">
      <label>
        <input type="radio" v-model="gameMode" value="pvp" :disabled="gameStarted" />
        <span>双人对战</span>
      </label>
      <label>
        <input type="radio" v-model="gameMode" value="pve" :disabled="gameStarted" />
        <span>人机对战</span>
      </label>
      <select v-if="gameMode === 'pve'" v-model="difficulty" :disabled="gameStarted">
        <option value="easy">简单</option>
        <option value="medium">中等</option>
        <option value="hard">困难</option>
      </select>
    </div>

    <div class="status">
      <span :class="['player-indicator', currentPlayer]"></span>
      <span>{{ statusText }}</span>
    </div>

    <Board
      :board="board"
      :disabled="!!winner || isDraw || isAIThinking"
      @place-piece="handlePlacePiece"
    />

    <button v-if="winner || isDraw" class="restart-btn" @click="restartGame">
      重新开始
    </button>

    <div v-if="isAIThinking" class="ai-thinking">
      AI 思考中...
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import Board from './Board.vue'
import { BOARD_SIZE, PLAYER } from '../constants.js'
import { findBestMove, GAME_MODE, DIFFICULTY } from '../ai.js'

const board = ref(createEmptyBoard())
const currentPlayer = ref(PLAYER.BLACK)
const winner = ref(null)
const gameMode = ref(GAME_MODE.PVP)
const difficulty = ref(DIFFICULTY.MEDIUM)
const gameStarted = ref(false)
const isAIThinking = ref(false)

function createEmptyBoard() {
  return Array.from({ length: BOARD_SIZE }, () =>
    Array(BOARD_SIZE).fill(null)
  )
}

const statusText = computed(() => {
  if (winner.value) {
    return winner.value === PLAYER.BLACK ? '黑棋获胜!' : '白棋获胜!'
  }
  if (isDraw.value) {
    return '平局!'
  }
  if (isAIThinking.value) {
    return 'AI 思考中...'
  }
  return currentPlayer.value === PLAYER.BLACK ? '黑棋回合' : '白棋回合'
})

const isDraw = computed(() => {
  if (winner.value) return false
  return board.value.flat().every(cell => cell !== null)
})

const isAITurn = computed(() => {
  return gameMode.value === GAME_MODE.PVE &&
         currentPlayer.value === PLAYER.WHITE &&
         !winner.value &&
         !isDraw.value
})

watch(isAITurn, async (shouldAIPlay) => {
  if (shouldAIPlay) {
    await nextTick()
    makeAIMove()
  }
})

function handlePlacePiece({ row, col }) {
  if (board.value[row][col] || winner.value || isAIThinking.value) return
  if (gameMode.value === GAME_MODE.PVE && currentPlayer.value === PLAYER.WHITE) return

  gameStarted.value = true
  placePiece(row, col)
}

function placePiece(row, col) {
  board.value[row][col] = currentPlayer.value

  if (checkWin(row, col, currentPlayer.value)) {
    winner.value = currentPlayer.value
    return
  }

  currentPlayer.value = currentPlayer.value === PLAYER.BLACK ? PLAYER.WHITE : PLAYER.BLACK
}

async function makeAIMove() {
  isAIThinking.value = true
  await new Promise(resolve => setTimeout(resolve, 300))

  const move = findBestMove(board.value, PLAYER.WHITE, difficulty.value)

  if (move) {
    placePiece(move.row, move.col)
  }

  isAIThinking.value = false
}

function checkWin(row, col, player) {
  const directions = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1]
  ]

  for (const [dx, dy] of directions) {
    let count = 1
    count += countPieces(row, col, dx, dy, player)
    count += countPieces(row, col, -dx, -dy, player)
    if (count >= 5) return true
  }
  return false
}

function countPieces(row, col, dx, dy, player) {
  let count = 0
  let r = row + dx
  let c = col + dy

  while (
    r >= 0 && r < BOARD_SIZE &&
    c >= 0 && c < BOARD_SIZE &&
    board.value[r][c] === player
  ) {
    count++
    r += dx
    c += dy
  }
  return count
}

function restartGame() {
  board.value = createEmptyBoard()
  currentPlayer.value = PLAYER.BLACK
  winner.value = null
  gameStarted.value = false
  isAIThinking.value = false
}
</script>

<style scoped>
.game-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.title {
  color: #fff;
  font-size: 2rem;
  font-weight: 600;
}

.mode-selector {
  display: flex;
  gap: 20px;
  align-items: center;
  color: #fff;
}

.mode-selector label {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
}

.mode-selector select {
  padding: 4px 8px;
  border-radius: 4px;
  border: 1px solid #4a4a6a;
  background: #2a2a4a;
  color: #fff;
  cursor: pointer;
}

.mode-selector input:disabled + span,
.mode-selector select:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.status {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #fff;
  font-size: 1.2rem;
}

.player-indicator {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: inline-block;
}

.player-indicator.black {
  background: #1a1a1a;
  border: 2px solid #444;
}

.player-indicator.white {
  background: #fff;
  border: 2px solid #ccc;
}

.restart-btn {
  padding: 12px 32px;
  font-size: 1rem;
  color: #fff;
  background: #4a4a6a;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.2s;
}

.restart-btn:hover {
  background: #5a5a7a;
}

.ai-thinking {
  color: #aaa;
  font-size: 0.9rem;
  animation: pulse 1s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
</style>
