<template>
  <view class="container">
    <!-- 难度选择 -->
    <view v-if="!isPlaying" class="difficulty-select">
      <text class="select-title">选择难度</text>
      <view class="difficulty-list">
        <view
          v-for="(config, key) in difficultyConfig"
          :key="key"
          class="difficulty-item"
          :class="{ active: selectedDifficulty === key }"
          @click="selectDifficulty(key as Difficulty)"
        >
          <text class="difficulty-name">{{ config.name }}</text>
          <text class="difficulty-size">{{ config.gridSize }}×{{ config.gridSize }}</text>
        </view>
      </view>
      <button class="btn-start" @click="startGame">开始训练</button>

      <!-- 游戏说明 -->
      <view class="instructions">
        <text class="instructions-title">游戏规则</text>
        <text class="instructions-text">按数字从小到大依次点击方格中的数字（1→2→3...）</text>
        <text class="instructions-text">用最短的时间完成，错误越少越好</text>
      </view>
    </view>

    <!-- 游戏进行中 -->
    <view v-else class="game-area">
      <!-- 顶部状态栏 -->
      <view class="status-bar">
        <view class="timer">
          <text class="timer-label">用时</text>
          <text class="timer-value">{{ formatTime(elapsedTime) }}</text>
        </view>
        <view class="progress">
          <text class="progress-text">{{ currentTarget }}/{{ totalNumbers }}</text>
        </view>
        <view class="errors">
          <text class="errors-label">错误</text>
          <text class="errors-value">{{ errorCount }}</text>
        </view>
      </view>

      <!-- 方格区域 -->
      <view class="grid-container" :style="{ width: gridSizePx + 'px', height: gridSizePx + 'px' }">
        <view
          v-for="(num, index) in flatGrid"
          :key="index"
          class="grid-cell"
          :class="{
            correct: clickedCells.includes(index),
            wrong: wrongCell === index,
            current: num === currentTarget && !clickedCells.includes(index)
          }"
          @click="handleCellClick(index, num)"
        >
          <text class="cell-number">{{ num }}</text>
        </view>
      </view>

      <!-- 退出按钮 -->
      <button class="btn-quit" @click="quitGame">退出</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onUnmounted } from 'vue'
import {
  generateSchulteGrid,
  SCHULTE_DIFFICULTY_CONFIG,
  calculateSchulteScore,
  formatTime
} from '@/utils/games'
import { useGameStore, type Difficulty } from '@/stores/game'
import { useUserStore } from '@/stores/user'

const gameStore = useGameStore()
const userStore = useUserStore()

// 难度配置
const difficultyConfig = SCHULTE_DIFFICULTY_CONFIG
const selectedDifficulty = ref<Difficulty>('normal')

// 游戏状态
const isPlaying = ref(false)
const grid = ref<number[][]>([])
const clickedCells = ref<number[]>([])
const wrongCell = ref<number | null>(null)
const currentTarget = ref(1)
const errorCount = ref(0)
const elapsedTime = ref(0)

// 计时器
let timer: ReturnType<typeof setInterval> | null = null

// 计算属性
const gridSize = computed(() => difficultyConfig[selectedDifficulty.value].gridSize)
const totalNumbers = computed(() => gridSize.value * gridSize.value)
const flatGrid = computed(() => grid.value.flat())

// 方格尺寸计算 (响应式)
const gridSizePx = computed(() => {
  const screenWidth = uni.getSystemInfoSync().windowWidth
  return Math.min(screenWidth - 60, 500)
})

const cellSize = computed(() => {
  const gap = 8
  return (gridSizePx.value - (gridSize.value + 1) * gap) / gridSize.value
})

// 方法
const selectDifficulty = (difficulty: Difficulty) => {
  selectedDifficulty.value = difficulty
}

const startGame = () => {
  isPlaying.value = true
  grid.value = generateSchulteGrid(gridSize.value)
  clickedCells.value = []
  wrongCell.value = null
  currentTarget.value = 1
  errorCount.value = 0
  elapsedTime.value = 0

  gameStore.startGame('schulte', selectedDifficulty.value)

  // 开始计时
  timer = setInterval(() => {
    elapsedTime.value++
  }, 1000)
}

const handleCellClick = (index: number, num: number) => {
  // 已点击过的不能再点
  if (clickedCells.value.includes(index)) return

  if (num === currentTarget.value) {
    // 正确
    clickedCells.value.push(index)
    currentTarget.value++

    // 完成判断
    if (currentTarget.value > totalNumbers.value) {
      endGame()
    }
  } else {
    // 错误
    wrongCell.value = index
    errorCount.value++

    // 短暂显示错误后清除
    setTimeout(() => {
      wrongCell.value = null
    }, 300)

    // 震动反馈
    uni.vibrateShort({ type: 'medium' })
  }
}

const endGame = () => {
  // 停止计时
  if (timer) {
    clearInterval(timer)
    timer = null
  }

  // 计算分数
  const score = calculateSchulteScore(gridSize.value, elapsedTime.value, errorCount.value)

  // 保存结果
  gameStore.endGame({
    score,
    time: elapsedTime.value,
    errors: errorCount.value,
    details: {
      gridSize: gridSize.value
    }
  })

  // 更新用户数据
  userStore.addScore(score)
  userStore.addPlayTime(Math.ceil(elapsedTime.value / 60))

  // 跳转结果页
  uni.navigateTo({
    url: '/pages/result/result'
  })
}

const quitGame = () => {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
  isPlaying.value = false
}

onUnmounted(() => {
  if (timer) {
    clearInterval(timer)
  }
})
</script>

<style scoped>
.container {
  padding: 30rpx;
  min-height: 100vh;
  background: #F5F7FA;
}

/* 难度选择 */
.difficulty-select {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 60rpx;
}

.select-title {
  font-size: 40rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 40rpx;
}

.difficulty-list {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
  justify-content: center;
  margin-bottom: 40rpx;
}

.difficulty-item {
  width: 200rpx;
  padding: 30rpx;
  background: #fff;
  border-radius: 20rpx;
  text-align: center;
  border: 4rpx solid transparent;
}

.difficulty-item.active {
  border-color: #4A90E2;
  background: #E3F2FD;
}

.difficulty-name {
  display: block;
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 10rpx;
}

.difficulty-size {
  font-size: 24rpx;
  color: #666;
}

.btn-start {
  width: 400rpx;
  background: #4A90E2;
  color: #fff;
  border: none;
  border-radius: 20rpx;
  padding: 24rpx;
  font-size: 32rpx;
  font-weight: bold;
}

.instructions {
  margin-top: 60rpx;
  padding: 30rpx;
  background: #fff;
  border-radius: 20rpx;
  width: 100%;
}

.instructions-title {
  display: block;
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 16rpx;
}

.instructions-text {
  display: block;
  font-size: 24rpx;
  color: #666;
  margin-bottom: 10rpx;
  line-height: 1.6;
}

/* 游戏区域 */
.game-area {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.status-bar {
  display: flex;
  justify-content: space-around;
  width: 100%;
  background: #fff;
  border-radius: 20rpx;
  padding: 20rpx;
  margin-bottom: 30rpx;
}

.timer, .errors {
  text-align: center;
}

.timer-label, .errors-label {
  display: block;
  font-size: 24rpx;
  color: #666;
  margin-bottom: 8rpx;
}

.timer-value, .errors-value {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
}

.progress {
  text-align: center;
}

.progress-text {
  font-size: 36rpx;
  font-weight: bold;
  color: #4A90E2;
}

.grid-container {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  background: #fff;
  border-radius: 20rpx;
  padding: 20rpx;
  justify-content: center;
  align-content: center;
}

.grid-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #F5F7FA;
  border-radius: 12rpx;
  transition: all 0.15s ease;
}

.grid-cell.current {
  background: #E3F2FD;
}

.grid-cell.correct {
  background: #50C878;
}

.grid-cell.correct .cell-number {
  color: #fff;
}

.grid-cell.wrong {
  background: #FF6B6B;
  animation: shake 0.3s ease;
}

.grid-cell.wrong .cell-number {
  color: #fff;
}

.cell-number {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-8rpx); }
  75% { transform: translateX(8rpx); }
}

.btn-quit {
  margin-top: 30rpx;
  background: transparent;
  color: #999;
  border: 2rpx solid #ddd;
  border-radius: 16rpx;
  padding: 16rpx 40rpx;
  font-size: 28rpx;
}
</style>
