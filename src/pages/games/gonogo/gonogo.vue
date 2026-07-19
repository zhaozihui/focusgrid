<template>
  <view class="container">
    <!-- 返回首页按钮（仅在选择页面显示） -->
    <view v-if="!isPlaying" class="back-btn" @click="goHome">
      <text class="back-icon">←</text>
    </view>

    <!-- 难度选择 -->
    <view v-if="!isPlaying" class="difficulty-select">
      <view class="header-visual">
        <view class="gonogo-demo-card">
          <text class="gonogo-num">3</text>
          <view class="x-mark"></view>
        </view>
      </view>

      <text class="select-title">Go/No-Go</text>
      <text class="select-desc">数字抑制训练 - 冲动控制</text>

      <view class="difficulty-grid">
        <view
          v-for="(item, key) in difficulties"
          :key="key"
          class="difficulty-card"
          :class="{ active: selectedDifficulty === key }"
          @click="selectedDifficulty = key as Difficulty"
        >
          <text class="diff-name">{{ item.name }}</text>
          <text class="diff-info">{{ item.rounds }}轮 / {{ item.timeLimit/1000 }}s</text>
        </view>
      </view>

      <button class="btn-start" @click="startGame">
        <text class="btn-text">开始训练</text>
      </button>

      <view class="instructions-card">
        <view class="instruction-item">
          <view class="inst-num">1</view>
          <text class="inst-text">屏幕随机出现数字 0-9</text>
        </view>
        <view class="instruction-item">
          <view class="inst-num inst-go">2</view>
          <text class="inst-text">非3、非7的数字 → 快速点击</text>
        </view>
        <view class="instruction-item">
          <view class="inst-num inst-nogo">3</view>
          <text class="inst-text">数字 3 或 7 → 不要点击</text>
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
          <text class="progress-text">{{ currentRound }}/{{ totalRounds }}</text>
        </view>
        <view class="status-item">
          <text class="status-label">错误</text>
          <text class="status-value errors">{{ errorCount }}</text>
        </view>
      </view>

      <!-- 数字显示区 -->
      <view class="number-display" :class="{ flash: showFeedback }">
        <text class="number-text" :class="{ 'no-go': isNoGo }">{{ currentNumber }}</text>
        <text v-if="showFeedback" class="feedback">{{ feedbackText }}</text>
      </view>

      <!-- 点击按钮 -->
      <view class="action-area">
        <view class="click-btn" :class="{ disabled: feedbackTimeout }" @click="handleClick">
          <text class="click-text">点击</text>
        </view>
      </view>

      <!-- 进度条 -->
      <view class="time-bar">
        <view class="time-progress" :style="{ width: timeProgress + '%' }"></view>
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

const difficulties = {
  easy: { name: '入门', rounds: 15, timeLimit: 2000, noGoNumbers: [3] },
  normal: { name: '标准', rounds: 20, timeLimit: 1500, noGoNumbers: [3, 7] },
  hard: { name: '高阶', rounds: 30, timeLimit: 1000, noGoNumbers: [3, 7] },
  extreme: { name: '极限', rounds: 40, timeLimit: 800, noGoNumbers: [3, 7] }
}

// 游戏状态
const selectedDifficulty = ref<Difficulty>('normal')
const isPlaying = ref(false)
const score = ref(0)
const errorCount = ref(0)
const currentRound = ref(0)
const currentNumber = ref(0)
const isNoGo = computed(() => difficulties[selectedDifficulty.value].noGoNumbers.includes(currentNumber.value))

const showFeedback = ref(false)
const feedbackText = ref('')
const feedbackTimeout = ref(false)
const timeProgress = ref(100)

const totalRounds = computed(() => difficulties[selectedDifficulty.value].rounds)

let responseTimer: ReturnType<typeof setTimeout> | null = null
let progressTimer: ReturnType<typeof setInterval> | null = null
let startTime = 0

const config = computed(() => difficulties[selectedDifficulty.value])

const generateNumber = () => {
  // 30%概率生成No-Go数字
  if (Math.random() < 0.3) {
    const noGoNums = config.value.noGoNumbers
    currentNumber.value = noGoNums[Math.floor(Math.random() * noGoNums.length)]
  } else {
    // 生成其他数字
    let num: number
    do {
      num = Math.floor(Math.random() * 10)
    } while (config.value.noGoNumbers.includes(num))
    currentNumber.value = num
  }

  // 开始计时
  timeProgress.value = 100
  const timeLimit = config.value.timeLimit
  const interval = 50
  const decrement = (interval / timeLimit) * 100

  progressTimer = setInterval(() => {
    timeProgress.value = Math.max(0, timeProgress.value - decrement)
  }, interval)

  // 设置超时
  responseTimer = setTimeout(() => {
    handleTimeout()
  }, timeLimit)
}

const handleTimeout = () => {
  clearTimers()

  if (isNoGo.value) {
    showFeedback.value = true
    feedbackText.value = '正确!'
    score.value += 10
  } else {
    showFeedback.value = true
    feedbackText.value = '漏了!'
    errorCount.value++
  }

  nextRound()
}

const handleClick = () => {
  if (feedbackTimeout.value) return

  clearTimers()

  if (isNoGo.value) {
    showFeedback.value = true
    feedbackText.value = '错误!'
    errorCount.value++
    score.value = Math.max(0, score.value - 5)
    uni.vibrateShort({ type: 'medium' })
  } else {
    showFeedback.value = true
    feedbackText.value = '正确!'
    score.value += 10
    uni.vibrateShort({ type: 'light' })
  }

  nextRound()
}

const clearTimers = () => {
  if (responseTimer) {
    clearTimeout(responseTimer)
    responseTimer = null
  }
  if (progressTimer) {
    clearInterval(progressTimer)
    progressTimer = null
  }
}

const nextRound = () => {
  feedbackTimeout.value = true

  setTimeout(() => {
    showFeedback.value = false
    feedbackTimeout.value = false

    if (currentRound.value >= totalRounds.value) {
      endGame()
    } else {
      currentRound.value++
      generateNumber()
    }
  }, 500)
}

const startGame = () => {
  isPlaying.value = true
  score.value = 0
  errorCount.value = 0
  currentRound.value = 1
  startTime = Date.now()

  gameStore.startGame('gonogo', selectedDifficulty.value)
  generateNumber()
}

const endGame = () => {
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
  userStore.addTodayTraining('gonogo')

  uni.navigateTo({ url: '/pages/result/result' })
}

const quitGame = () => {
  clearTimers()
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
  clearTimers()
})
</script>

<style scoped>
.container {
  min-height: 100vh;
  background: linear-gradient(180deg, #FFFBEB 0%, #FEF3C7 100%);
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
  color: #F59E0B;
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

.gonogo-demo-card {
  width: 140rpx;
  height: 140rpx;
  background: #FFFFFF;
  border-radius: 28rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10px 40px rgba(245, 158, 11, 0.15);
  position: relative;
}

.gonogo-num {
  font-size: 72rpx;
  font-weight: 800;
  color: #F59E0B;
}

.x-mark {
  position: absolute;
  width: 60rpx;
  height: 8rpx;
  background: #EF4444;
  transform: rotate(45deg);
  border-radius: 4rpx;
}

.x-mark::after {
  content: '';
  position: absolute;
  width: 60rpx;
  height: 8rpx;
  background: #EF4444;
  transform: rotate(90deg);
  border-radius: 4rpx;
}

.select-title {
  font-size: 48rpx;
  font-weight: 800;
  color: #92400E;
  margin-bottom: 12rpx;
}

.select-desc {
  font-size: 26rpx;
  color: #F59E0B;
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
  border-color: #F59E0B;
  background: linear-gradient(135deg, rgba(245, 158, 11, 0.1) 0%, rgba(251, 191, 36, 0.1) 100%);
  box-shadow: 0 8px 24px rgba(245, 158, 11, 0.2);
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
  background: linear-gradient(135deg, #F59E0B 0%, #D97706 100%);
  color: #FFFFFF;
  border: none;
  border-radius: 24rpx;
  padding: 32rpx;
  box-shadow: 0 10px 40px rgba(245, 158, 11, 0.3);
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
  background: linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%);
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

.inst-num.inst-go {
  background: linear-gradient(135deg, #10B981 0%, #34D399 100%);
}

.inst-num.inst-nogo {
  background: linear-gradient(135deg, #EF4444 0%, #F87171 100%);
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
  margin-bottom: 40rpx;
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
  font-size: 32rpx;
  font-weight: 700;
  color: #F59E0B;
}

.number-display {
  width: 280rpx;
  height: 280rpx;
  background: #FFFFFF;
  border-radius: 28rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  margin-bottom: 40rpx;
  position: relative;
  box-shadow: 0 10px 40px rgba(245, 158, 11, 0.1);
}

.number-display.flash {
  animation: flash 0.3s ease;
}

@keyframes flash {
  0%, 100% { background: #FFFFFF; }
  50% { background: #FEF3C7; }
}

.number-text {
  font-size: 120rpx;
  font-weight: 800;
  color: #1F2937;
}

.number-text.no-go {
  color: #EF4444;
}

.feedback {
  position: absolute;
  bottom: 24rpx;
  font-size: 28rpx;
  font-weight: 700;
  color: #1F2937;
}

.action-area {
  margin-bottom: 32rpx;
}

.click-btn {
  width: 200rpx;
  height: 200rpx;
  background: linear-gradient(135deg, #F59E0B 0%, #D97706 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10px 30px rgba(245, 158, 11, 0.3);
  transition: all 0.2s ease;
}

.click-btn:active:not(.disabled) {
  transform: scale(0.95);
  box-shadow: 0 5px 20px rgba(245, 158, 11, 0.3);
}

.click-btn.disabled {
  opacity: 0.5;
}

.click-text {
  color: #FFFFFF;
  font-size: 40rpx;
  font-weight: 700;
}

.time-bar {
  width: 280rpx;
  height: 12rpx;
  background: #FED7AA;
  border-radius: 999rpx;
  overflow: hidden;
  margin-bottom: 32rpx;
}

.time-progress {
  height: 100%;
  background: linear-gradient(90deg, #10B981 0%, #34D399 100%);
  border-radius: 999rpx;
  transition: width 0.05s linear;
}

.btn-quit {
  background: #FFFFFF;
  color: #6B7280;
  border: none;
  border-radius: 20rpx;
  padding: 20rpx 48rpx;
  font-size: 28rpx;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}
</style>