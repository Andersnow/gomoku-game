<template>
  <div class="game-container">
    <h1 class="title">五子棋</h1>
    <div class="status">
      <span :class="['player-indicator', currentPlayer]"></span>
      <span>{{ statusText }}</span>
    </div>
    <Board
      :board="board"
      :disabled="!!winner || isDraw"
      @place-piece="handlePlacePiece"
    />
    <button v-if="winner || isDraw" class="restart-btn" @click="restartGame">
      重新开始
    </button>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import Board from './Board.vue'
import { BOARD_SIZE, WIN_COUNT, PLAYER } from '../constants.js'

const board = ref(createEmptyBoard())
const currentPlayer = ref(PLAYER.BLACK)
const winner = ref(null)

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
  return currentPlayer.value === PLAYER.BLACK ? '黑棋回合' : '白棋回合'
})

const isDraw = computed(() => {
  if (winner.value) return false
  return board.value.flat().every(cell => cell !== null)
})

function handlePlacePiece({ row, col }) {
  if (board.value[row][col] || winner.value) return

  board.value[row][col] = currentPlayer.value

  if (checkWin(row, col, currentPlayer.value)) {
    winner.value = currentPlayer.value
    return
  }

  currentPlayer.value = currentPlayer.value === PLAYER.BLACK ? PLAYER.WHITE : PLAYER.BLACK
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
    if (count >= WIN_COUNT) return true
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
</style>
