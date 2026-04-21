<template>
  <div class="board-wrapper">
    <div class="board" :style="boardStyle">
      <div
        v-for="(row, rowIndex) in board"
        :key="rowIndex"
        class="row"
      >
        <div
          v-for="(cell, colIndex) in row"
          :key="colIndex"
          :class="['cell', { disabled }]"
          @click="handleClick(rowIndex, colIndex)"
        >
          <div
            v-if="cell"
            :class="['piece', cell]"
          ></div>
          <div
            v-if="shouldDrawDot(rowIndex, colIndex)"
            class="dot"
          ></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { BOARD_SIZE, CELL_SIZE, BOARD_PADDING, STAR_POINTS } from '../constants.js'

const props = defineProps({
  board: {
    type: Array,
    required: true
  },
  disabled: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['place-piece'])

const boardStyle = computed(() => ({
  width: `${BOARD_SIZE * CELL_SIZE + BOARD_PADDING * 2}px`,
  height: `${BOARD_SIZE * CELL_SIZE + BOARD_PADDING * 2}px`
}))

function shouldDrawDot(row, col) {
  return STAR_POINTS.some(([r, c]) => r === row && c === col)
}

function handleClick(row, col) {
  if (props.disabled) return
  emit('place-piece', { row, col })
}
</script>

<style scoped>
.board-wrapper {
  padding: 20px;
  background: #deb887;
  border-radius: 8px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
}

.board {
  position: relative;
  background: #deb887;
  background-image:
    linear-gradient(#8b7355 1px, transparent 1px),
    linear-gradient(90deg, #8b7355 1px, transparent 1px);
  background-size: 32px 32px;
  border: 2px solid #8b7355;
}

.row {
  display: flex;
}

.cell {
  width: 32px;
  height: 32px;
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  position: relative;
}

.cell.disabled {
  cursor: not-allowed;
}

.piece {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  transition: transform 0.1s;
}

.piece.black {
  background: radial-gradient(circle at 30% 30%, #4a4a4a, #1a1a1a);
  box-shadow: 2px 2px 4px rgba(0, 0, 0, 0.4);
}

.piece.white {
  background: radial-gradient(circle at 30% 30%, #ffffff, #e0e0e0);
  box-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

.dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #5a4a3a;
  position: absolute;
}
</style>
