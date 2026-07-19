<template>
  <view class="container">
    <!-- 返回首页按钮（仅在选择页面显示） -->
    <view v-if="!isPlaying" class="back-btn" @click="goHome">
      <text class="back-icon">←</text>
    </view>

    <!-- 难度选择 -->
    <view v-if="!isPlaying" class="difficulty-select">
      <view class="header-visual">
        <view class="ball-demo">
          <view class="demo-ball ball-1"></view>
          <view class="demo-ball ball-2"></view>
          <view class="demo-ball ball-3"></view>
        </view>
      </view>

      <text class="select-title">球位置记忆</text>
      <text class="select-desc">记住球的位置并点击</text>

      <view class="difficulty-grid">
        <view
          v-for="(item, key) in difficulties"
          :key="key"
          class="difficulty-card"
          :class="{ active: selectedDifficulty === key }"
          @click="selectedDifficulty = key as Difficulty"
        >
          <text class="diff-name">{{ item.name }}</text>
          <text class="diff-info">{{ item.ballCount }}个球 / {{ item.showTime/1000 }}s</text>
        </view>
      </view>

      <button class="btn-start" @click="startGame">
        <text class="btn-text">开始训练</text>
      </button>

      <view class="instructions-card">
        <view class="instruction-item">
          <view class="inst-num">1</view>
          <text class="inst-text">观察球出现的位置</text>
        </view>
        <view class="instruction-item">
          <view class="inst-num">2</view>
          <text class="inst-text">记住所有球的位置</text>
        </view>
        <view class="instruction-item">
          <view class="inst-num">3</view>
          <text class="inst-text">球消失后点击正确位置</text>
        </view>
      </view>
    </view>

    <!-- 游戏进行中 -->
    <view v-else class="game-area">
      <!-- 状态栏 -->
      <view class="status-bar">
        <view class="status-item">
          <text class="status-label">得分</text>
          <text class="status-value">{{ score }}</text>
        </view>
        <view class="status-center">
          <text class="progress-text">第 {{ currentRound }}/{{ totalRounds }} 轮</text>
        </view>
        <view class="status-item">
          <text class="status-label">错误</text>
          <text class="status-value errors">{{ errorCount }}</text>
        </view>
      </view>

      <!-- 游戏网格 -->
      <view class="grid-wrap">
        <view
          class="game-grid"
          :style="{ gridTemplateColumns: 'repeat(' + gridSize + ', 1fr)' }"
        >
          <view
            v-for="(cell, index) in gridCells"
            :key="index"
            class="grid-cell"
            :class="{
              correct: phase === 'result' && shownBalls.includes(index) && clickedBalls.includes(index),
              wrong: phase === 'result' && clickedBalls.includes(index) && !shownBalls.includes(index)
            }"
            @click="handleCellClick(index)"
          >
            <view v-if="phase === 'show' && shownBalls.includes(index)" class="ball"></view>
            <view v-else-if="clickedBalls.includes(index)" class="ball clicked-ball"></view>
            <view v-if="phase === 'result' && shownBalls.includes(index)" class="correct-mark"></view>
          </view>
        </view>
      </view>

      <!-- 提示 -->
      <view class="bottom-hint">
        <text v-if="phase === 'show'" class="hint-text">记住球的位置...</text>
        <text v-else-if="phase === 'recall'" class="hint-text">点击 {{ ballCount }} 个球的位置 ({{ clickedBalls.length }}/{{ ballCount }})</text>
        <text v-else-if="phase === 'result'" class="hint-text">{{ resultText }}</text>
      </view>

      <!-- 确认按钮 -->
      <button
        v-if="phase === 'recall'"
        class="btn-confirm"
        :disabled="clickedBalls.length !== ballCount"
        @click="confirmSelection"
      >
        <text class="btn-text">确认选择</text>
      </button>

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

const difficulties = {
  easy: { name: '入门', gridSize: 3, ballCount: 2, showTime: 2000, rounds: 5 },
  normal: { name: '标准', gridSize: 4, ballCount: 3, showTime: 2500, rounds: 8 },
  hard: { name: '高阶', gridSize: 5, ballCount: 4, showTime: 3000, rounds: 10 },
  extreme: { name: '极限', gridSize: 6, ballCount: 5, showTime: 3500, rounds: 12 }
}

type Phase = 'show' | 'recall' | 'result'

const selectedDifficulty = ref<Difficulty>('normal')
const isPlaying = ref(false)
const phase = ref<Phase>('show')
const score = ref(0)
const errorCount = ref(0)
const currentRound = ref(0)

const gridSize = computed(() => difficulties[selectedDifficulty.value].gridSize)
const ballCount = computed(() => difficulties[selectedDifficulty.value].ballCount)
const totalRounds = computed(() => difficulties[selectedDifficulty.value].rounds)
const gridCells = computed(() => Array(gridSize.value * gridSize.value).fill(0))

const shownBalls = ref<number[]>([])
const clickedBalls = ref<number[]>([])
const resultText = ref('')

let startTime = 0
let showTimer: ReturnType<typeof setTimeout> | null = null

const generateRandomPositions = (count: number, total: number): number[] => {
  const positions: number[] = []
  while (positions.length < count) {
    const pos = Math.floor(Math.random() * total)
    if (!positions.includes(pos)) {
      positions.push(pos)
    }
  }
  return positions
}

const startGame = () => {
  isPlaying.value = true
  score.value = 0
  errorCount.value = 0
  currentRound.value = 1
  startTime = Date.now()

  gameStore.startGame('ball-position', selectedDifficulty.value)
  startRound()
}

const startRound = () => {
  phase.value = 'show'
  shownBalls.value = generateRandomPositions(ballCount.value, gridSize.value * gridSize.value)
  clickedBalls.value = []

  // 显示球，然后隐藏
  showTimer = setTimeout(() => {
    phase.value = 'recall'
  }, difficulties[selectedDifficulty.value].showTime)
}

const handleCellClick = (index: number) => {
  if (phase.value !== 'recall') return

  if (clickedBalls.value.includes(index)) {
    // 取消选择
    clickedBalls.value = clickedBalls.value.filter(i => i !== index)
  } else {
    // 选择
    if (clickedBalls.value.length < ballCount.value) {
      clickedBalls.value.push(index)
    }
  }
}

const confirmSelection = () => {
  if (clickedBalls.value.length !== ballCount.value) return

  phase.value = 'result'

  // 计算正确数量
  const correctCount = clickedBalls.value.filter(pos => shownBalls.value.includes(pos)).length
  const wrongCount = clickedBalls.value.filter(pos => !shownBalls.value.includes(pos)).length

  if (correctCount === ballCount.value) {
    score.value += ballCount.value * 15
    resultText.value = '全部正确!'
    uni.vibrateShort({ type: 'light' })
  } else {
    errorCount.value += wrongCount
    score.value += correctCount * 10
    resultText.value = `正确 ${correctCount}/${ballCount.value}`
    uni.vibrateShort({ type: 'medium' })
  }

  // 下一轮
  setTimeout(() => {
    if (currentRound.value >= totalRounds.value) {
      endGame()
    } else {
      currentRound.value++
      startRound()
    }
  }, 1500)
}

const endGame = () => {
  if (showTimer) clearTimeout(showTimer)

  const timeSeconds = Math.floor((Date.now() - startTime) / 1000)

  gameStore.endGame({
    score: score.value,
    time: timeSeconds,
    errors: errorCount.value,
    details: { rounds: totalRounds.value }
  })

  userStore.addScore(score.value)
  userStore.addPlayTime(Math.ceil(timeSeconds / 60))

  // 记录今日训练完成
  userStore.addTodayTraining('ball-position')

  uni.navigateTo({ url: '/pages/result/result' })
}

const quitGame = () => {
  if (showTimer) clearTimeout(showTimer)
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
  if (showTimer) clearTimeout(showTimer)
})
</script>

<style scoped>
.container {
  min-height: 100vh;
  background: linear-gradient(180deg, #ECFDF5 0%, #D1FAE5 100%);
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
  color: #10B981;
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

.ball-demo {
  display: flex;
  gap: 24rpx;
  padding: 32rpx 48rpx;
  background: #FFFFFF;
  border-radius: 24rpx;
  box-shadow: 0 10px 40px rgba(16, 185, 129, 0.15);
}

.demo-ball {
  width: 48rpx;
  height: 48rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #10B981 0%, #34D399 100%);
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
}

.ball-1 { animation: bounce 0.6s ease-in-out infinite; }
.ball-2 { animation: bounce 0.6s ease-in-out 0.2s infinite; }
.ball-3 { animation: bounce 0.6s ease-in-out 0.4s infinite; }

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-16rpx); }
}

.select-title {
  font-size: 48rpx;
  font-weight: 800;
  color: #065F46;
  margin-bottom: 12rpx;
}

.select-desc {
  font-size: 26rpx;
  color: #10B981;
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
  padding: 28rpx;
  text-align: center;
  border: 4rpx solid transparent;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
}

.difficulty-card.active {
  border-color: #10B981;
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(52, 211, 153, 0.1) 100%);
  box-shadow: 0 8px 24px rgba(16, 185, 129, 0.2);
}

.diff-name {
  display: block;
  font-size: 30rpx;
  font-weight: 700;
  color: #1F2937;
  margin-bottom: 8rpx;
}

.diff-info {
  font-size: 22rpx;
  color: #9CA3AF;
}

.btn-start {
  width: 100%;
  max-width: 500rpx;
  background: linear-gradient(135deg, #10B981 0%, #059669 100%);
  color: #FFFFFF;
  border: none;
  border-radius: 24rpx;
  padding: 32rpx;
  box-shadow: 0 10px 40px rgba(16, 185, 129, 0.3);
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
  background: linear-gradient(135deg, #10B981 0%, #34D399 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22rpx;
  font-weight: 700;
  color: #FFFFFF;
  margin-right: 16rpx;
  flex-shrink: 0;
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

.status-value.errors {
  color: #EF4444;
}

.status-center {
  text-align: center;
}

.progress-text {
  font-size: 28rpx;
  font-weight: 600;
  color: #10B981;
}

/* 网格 */
.grid-wrap {
  width: 100%;
  max-width: 600rpx;
  background: #FFFFFF;
  border-radius: 28rpx;
  padding: 24rpx;
  box-shadow: 0 10px 40px rgba(16, 185, 129, 0.15);
}

.game-grid {
  display: grid;
  gap: 16rpx;
}

.grid-cell {
  aspect-ratio: 1;
  background: linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%);
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  position: relative;
}

.grid-cell:active {
  transform: scale(0.95);
}

.grid-cell.correct {
  background: linear-gradient(135deg, #10B981 0%, #34D399 100%);
}

.grid-cell.wrong {
  background: linear-gradient(135deg, #EF4444 0%, #F87171 100%);
}

.ball {
  width: 60%;
  height: 60%;
  border-radius: 50%;
  background: linear-gradient(135deg, #10B981 0%, #34D399 100%);
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
  animation: popIn 0.3s ease;
}

.clicked-ball {
  background: linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%);
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.4);
}

.correct-mark {
  position: absolute;
  width: 24rpx;
  height: 24rpx;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white'%3E%3Cpath d='M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z'/%3E%3C/svg%3E");
  background-size: contain;
}

@keyframes popIn {
  from {
    transform: scale(0);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}

.bottom-hint {
  margin-top: 32rpx;
  padding: 16rpx 40rpx;
  background: rgba(16, 185, 129, 0.1);
  border-radius: 999rpx;
}

.hint-text {
  font-size: 28rpx;
  color: #10B981;
  font-weight: 600;
}

.btn-confirm {
  margin-top: 24rpx;
  width: 100%;
  max-width: 500rpx;
  background: linear-gradient(135deg, #10B981 0%, #059669 100%);
  border: none;
  border-radius: 24rpx;
  padding: 28rpx;
  box-shadow: 0 10px 30px rgba(16, 185, 129, 0.3);
}

.btn-confirm[disabled] {
  background: #D1D5DB;
  box-shadow: none;
}

.btn-quit {
  margin-top: 24rpx;
  background: #FFFFFF;
  color: #6B7280;
  border: none;
  border-radius: 20rpx;
  padding: 20rpx 48rpx;
  font-size: 28rpx;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}
</style>