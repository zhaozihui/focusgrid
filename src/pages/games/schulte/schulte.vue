<template>
  <view class="container">
    <!-- 返回首页按钮（仅在选择页面显示） -->
    <view v-if="!isPlaying" class="back-btn" @click="goHome">
      <text class="back-icon">←</text>
    </view>

    <!-- 难度选择 -->
    <view v-if="!isPlaying" class="difficulty-select">
      <view class="header-visual">
        <view class="grid-demo">
          <view v-for="i in 9" :key="i" class="demo-cell">
            <text class="demo-num">{{ shuffledDemo[i-1] }}</text>
          </view>
        </view>
      </view>

      <text class="select-title">舒尔特方格</text>
      <text class="select-desc">提升视觉搜索与专注力</text>

      <view class="difficulty-grid">
        <view
          v-for="(item, key) in difficulties"
          :key="key"
          class="difficulty-card"
          :class="{ active: selectedDifficulty === key }"
          @click="selectedDifficulty = key as Difficulty"
        >
          <text class="diff-name">{{ item.name }}</text>
          <text class="diff-size">{{ item.gridSize }}×{{ item.gridSize }}</text>
        </view>
      </view>

      <button class="btn-start" @click="startGame">
        <text class="btn-text">开始训练</text>
      </button>

      <view class="instructions-card">
        <view class="instruction-item">
          <view class="inst-num">1</view>
          <text class="inst-text">方格内数字随机排列</text>
        </view>
        <view class="instruction-item">
          <view class="inst-num">2</view>
          <text class="inst-text">按顺序点击 1→2→3...</text>
        </view>
        <view class="instruction-item">
          <view class="inst-num">3</view>
          <text class="inst-text">用最短时间完成</text>
        </view>
      </view>
    </view>

    <!-- 游戏进行中 -->
    <view v-else class="game-area">
      <!-- 顶部状态栏 -->
      <view class="status-bar">
        <view class="status-item"></view>
        <view class="status-center">
          <text class="status-label">用时</text>
          <text class="status-value time">{{ formatTime(elapsedTime) }}</text>
        </view>
        <view class="status-item">
          <text class="status-label">错误</text>
          <text class="status-value errors">{{ errorCount }}</text>
        </view>
      </view>

      <!-- 进度显示 -->
      <view class="progress-display">
        <text class="progress-num">{{ currentTarget - 1 }}</text>
        <text class="progress-total">/ {{ totalNumbers }}</text>
      </view>

      <!-- 方格区域 -->
      <view class="grid-wrap">
        <view
          class="grid-container"
          :style="{
            gridTemplateColumns: 'repeat(' + gridSize + ', 1fr)'
          }"
        >
          <view
            v-for="(num, index) in flatGrid"
            :key="index"
            class="grid-cell style-grid"
            :class="{ wrong: wrongCell === index }"
            @click="handleCellClick(index, num)"
          >
            <text class="cell-number">{{ num }}</text>
          </view>
        </view>
      </view>

      <!-- 底部提示 -->
      <view class="bottom-hint">
        <text class="hint-text">点击数字 {{ currentTarget }}</text>
      </view>

      <button class="btn-quit" @click="quitGame">退出训练</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onUnmounted } from 'vue'
import { onBackPress } from '@dcloudio/uni-app'
import { useGameStore, type Difficulty } from '@/stores/game'
import { useUserStore } from '@/stores/user'

const gameStore = useGameStore()
const userStore = useUserStore()

// 难度配置
const difficulties = {
  easy: { name: '入门', gridSize: 3 },
  normal: { name: '标准', gridSize: 4 },
  hard: { name: '高阶', gridSize: 5 },
  extreme: { name: '极限', gridSize: 6 }
}

const selectedDifficulty = ref<Difficulty>('normal')
const selectedStyle = ref<StyleType>('grid')

// 演示用的随机数字
const shuffledDemo = ref<number[]>([5, 2, 9, 1, 7, 3, 8, 4, 6])

// 游戏状态
const isPlaying = ref(false)
const grid = ref<number[][]>([])
const wrongCell = ref<number | null>(null)
const currentTarget = ref(1)
const errorCount = ref(0)
const elapsedTime = ref(0)

let timer: ReturnType<typeof setInterval> | null = null

const gridSize = computed(() => difficulties[selectedDifficulty.value].gridSize)
const totalNumbers = computed(() => gridSize.value * gridSize.value)
const flatGrid = computed(() => grid.value.flat())

// 工具函数
const shuffleArray = <T>(array: T[]): T[] => {
  const result = [...array]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

const generateGrid = (size: number): number[][] => {
  const total = size * size
  const numbers = Array.from({ length: total }, (_, i) => i + 1)
  const shuffled = shuffleArray(numbers)
  const result: number[][] = []
  for (let i = 0; i < size; i++) {
    result.push(shuffled.slice(i * size, (i + 1) * size))
  }
  return result
}

const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

const calculateScore = (gridSize: number, time: number, errors: number): number => {
  const baseTime = gridSize * gridSize * 2
  const timeBonus = Math.max(0, baseTime - time) * 10
  const errorPenalty = errors * 50
  const difficultyBonus = gridSize * 100
  return Math.max(0, difficultyBonus + timeBonus - errorPenalty)
}

// 游戏逻辑
const startGame = () => {
  isPlaying.value = true
  grid.value = generateGrid(gridSize.value)
  wrongCell.value = null
  currentTarget.value = 1
  errorCount.value = 0
  elapsedTime.value = 0

  gameStore.startGame('schulte', selectedDifficulty.value)

  timer = setInterval(() => {
    elapsedTime.value++
  }, 1000)
}

const handleCellClick = (index: number, num: number) => {
  if (num === currentTarget.value) {
    // 正确 - 移到下一个数字
    currentTarget.value++

    if (currentTarget.value > totalNumbers.value) {
      endGame()
    }
  } else {
    // 错误 - 显示红色抖动
    wrongCell.value = index
    errorCount.value++

    setTimeout(() => {
      wrongCell.value = null
    }, 300)

    uni.vibrateShort({ type: 'medium' })
  }
}

const endGame = () => {
  if (timer) {
    clearInterval(timer)
    timer = null
  }

  const score = calculateScore(gridSize.value, elapsedTime.value, errorCount.value)

  gameStore.endGame({
    score,
    time: elapsedTime.value,
    errors: errorCount.value,
    details: { gridSize: gridSize.value }
  })

  userStore.addScore(score)
  userStore.addPlayTime(Math.ceil(elapsedTime.value / 60))

  // 记录今日训练完成
  userStore.addTodayTraining('schulte')

  uni.navigateTo({ url: '/pages/result/result' })
}

const quitGame = () => {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
  isPlaying.value = false
}

const goHome = () => {
  uni.switchTab({ url: '/pages/index/index' })
}

// 拦截系统返回，游戏进行中返回选择页面
onBackPress(() => {
  if (isPlaying.value) {
    quitGame()
    return true
  }
  return false
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<style scoped>
.container {
  min-height: 100vh;
  background: linear-gradient(180deg, #EFF6FF 0%, #DBEAFE 100%);
}

/* 返回按钮 */
.back-btn {
  position: fixed;
  top: 80rpx;
  left: 32rpx;
  width: 72rpx;
  height: 72rpx;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  z-index: 100;
}

.back-icon {
  font-size: 36rpx;
  color: #3B82F6;
  font-weight: bold;
}

/* 难度选择 */
.difficulty-select {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 32rpx;
  padding-top: 160rpx;
}

.header-visual {
  margin-bottom: 32rpx;
}

.grid-demo {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12rpx;
  background: #FFFFFF;
  padding: 24rpx;
  border-radius: 24rpx;
  box-shadow: 0 10px 40px rgba(59, 130, 246, 0.15);
}

.demo-cell {
  width: 64rpx;
  height: 64rpx;
  background: linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%);
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.demo-num {
  font-size: 28rpx;
  font-weight: 700;
  color: #FFFFFF;
}

.select-title {
  font-size: 48rpx;
  font-weight: 800;
  color: #1E3A8A;
  margin-bottom: 12rpx;
}

.select-desc {
  font-size: 28rpx;
  color: #3B82F6;
  margin-bottom: 48rpx;
}

.difficulty-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20rpx;
  width: 100%;
  max-width: 600rpx;
  margin-bottom: 40rpx;
}

.difficulty-card {
  background: #FFFFFF;
  border-radius: 24rpx;
  padding: 32rpx;
  text-align: center;
  border: 4rpx solid transparent;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
}

.difficulty-card.active {
  border-color: #3B82F6;
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(96, 165, 250, 0.1) 100%);
  box-shadow: 0 8px 24px rgba(59, 130, 246, 0.2);
}

.diff-name {
  display: block;
  font-size: 32rpx;
  font-weight: 700;
  color: #1F2937;
  margin-bottom: 8rpx;
}

.diff-size {
  font-size: 24rpx;
  color: #9CA3AF;
}

.btn-start {
  width: 100%;
  max-width: 500rpx;
  background: linear-gradient(135deg, #3B82F6 0%, #2563EB 100%);
  color: #FFFFFF;
  border: none;
  border-radius: 24rpx;
  padding: 32rpx;
  box-shadow: 0 10px 40px rgba(59, 130, 246, 0.3);
}

.btn-start:active {
  transform: scale(0.98);
}

.btn-text {
  font-size: 34rpx;
  font-weight: 700;
  color: #FFFFFF;
}

.instructions-card {
  margin-top: 40rpx;
  width: 100%;
  max-width: 500rpx;
  background: #FFFFFF;
  border-radius: 20rpx;
  padding: 24rpx;
}

.instruction-item {
  display: flex;
  align-items: center;
  padding: 16rpx 0;
}

.inst-num {
  width: 40rpx;
  height: 40rpx;
  background: linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22rpx;
  font-weight: 700;
  color: #FFFFFF;
  margin-right: 16rpx;
}

.inst-text {
  font-size: 26rpx;
  color: #4B5563;
}

/* 游戏区域 */
.game-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 32rpx 24rpx;
  padding-top: 160rpx;
  min-height: 100vh;
}

.status-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  background: #FFFFFF;
  border-radius: 24rpx;
  padding: 24rpx 32rpx;
  margin-bottom: 32rpx;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.status-item {
  text-align: center;
}

.status-label {
  display: block;
  font-size: 24rpx;
  color: #9CA3AF;
  margin-bottom: 8rpx;
}

.status-value {
  font-size: 36rpx;
  font-weight: 800;
  color: #1F2937;
}

.status-value.time {
  font-size: 48rpx;
  color: #3B82F6;
}

.status-value.errors {
  color: #EF4444;
}

.status-center {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
}

/* 进度显示 */
.progress-display {
  display: flex;
  align-items: baseline;
  justify-content: center;
  margin-bottom: 32rpx;
}

.progress-num {
  font-size: 72rpx;
  font-weight: 800;
  color: #3B82F6;
}

.progress-total {
  font-size: 36rpx;
  color: #9CA3AF;
  margin-left: 8rpx;
}

/* 方格容器 */
.grid-wrap {
  width: 100%;
  max-width: 640rpx;
  background: #FFFFFF;
  border-radius: 28rpx;
  padding: 24rpx;
  box-shadow: 0 10px 40px rgba(59, 130, 246, 0.15);
}

.grid-container {
  display: grid;
  gap: 16rpx;
}

.grid-cell {
  aspect-ratio: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%);
  transition: all 0.15s ease;
  cursor: pointer;
  user-select: none;
}

/* 方格样式 */
.grid-cell.style-grid {
  border-radius: 16rpx;
}

/* 点击时变色 - 使用 :active 伪类 */
.grid-cell:active {
  background: linear-gradient(135deg, #3B82F6 0%, #2563EB 100%);
  transform: scale(0.95);
}

.grid-cell:active .cell-number {
  color: #FFFFFF;
}

/* 错误状态 */
.grid-cell.wrong {
  background: linear-gradient(135deg, #EF4444 0%, #DC2626 100%) !important;
  animation: shake 0.3s ease;
}

.grid-cell.wrong .cell-number {
  color: #FFFFFF;
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-8rpx); }
  75% { transform: translateX(8rpx); }
}

.cell-number {
  font-size: 44rpx;
  font-weight: 800;
  color: #1E3A8A;
  transition: color 0.15s ease;
}

.bottom-hint {
  margin-top: 32rpx;
  padding: 16rpx 40rpx;
  background: rgba(59, 130, 246, 0.1);
  border-radius: 999rpx;
}

.hint-text {
  font-size: 28rpx;
  color: #3B82F6;
  font-weight: 600;
}

.btn-quit {
  margin-top: 40rpx;
  background: #FFFFFF;
  color: #6B7280;
  border: none;
  border-radius: 20rpx;
  padding: 20rpx 48rpx;
  font-size: 28rpx;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}
</style>