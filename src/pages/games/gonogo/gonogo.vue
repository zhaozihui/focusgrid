<template>
  <view class="container">
    <!-- 难度选择 -->
    <view v-if="!isPlaying" class="difficulty-select">
      <text class="select-title">Go/No-Go 数字抑制</text>
      <text class="select-desc">看到数字快速判断是否点击</text>

      <view class="difficulty-list">
        <view
          v-for="(item, key) in difficulties"
          :key="key"
          class="difficulty-item"
          :class="{ active: selectedDifficulty === key }"
          @click="selectedDifficulty = key as Difficulty"
        >
          <text class="difficulty-name">{{ item.name }}</text>
        </view>
      </view>

      <button class="btn-start" @click="startGame">开始训练</button>

      <view class="instructions">
        <text class="instructions-title">游戏规则</text>
        <text class="instructions-text">屏幕会随机出现数字 0-9</text>
        <text class="instructions-text">✅ 看到「非3、非7」的数字 → 快速点击</text>
        <text class="instructions-text">❌ 看到「3」或「7」 → 不要点击</text>
        <text class="instructions-text">训练你的冲动抑制能力</text>
      </view>
    </view>

    <!-- 游戏进行中 -->
    <view v-else class="game-area">
      <!-- 状态栏 -->
      <view class="status-bar">
        <view class="stat">
          <text class="stat-label">得分</text>
          <text class="stat-value">{{ score }}</text>
        </view>
        <view class="stat">
          <text class="stat-label">进度</text>
          <text class="stat-value">{{ currentRound }}/{{ totalRounds }}</text>
        </view>
        <view class="stat">
          <text class="stat-label">错误</text>
          <text class="stat-value">{{ errorCount }}</text>
        </view>
      </view>

      <!-- 数字显示区 -->
      <view class="number-display" :class="{ flash: showFeedback }">
        <text class="number-text" :class="{ 'no-go': isNoGo }">{{ currentNumber }}</text>
        <text v-if="showFeedback" class="feedback">{{ feedbackText }}</text>
      </view>

      <!-- 点击按钮 -->
      <view class="action-buttons">
        <view class="click-btn" :class="{ disabled: feedbackTimeout }" @click="handleClick">
          <text class="click-text">点击</text>
        </view>
      </view>

      <!-- 进度条 -->
      <view class="time-bar">
        <view class="time-progress" :style="{ width: timeProgress + '%' }"></view>
      </view>

      <button class="btn-quit" @click="quitGame">退出</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onUnmounted } from 'vue'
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

let gameTimer: ReturnType<typeof setInterval> | null = null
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

  // 超时判定
  if (isNoGo.value) {
    // No-Go超时 = 正确（没有点击）
    showFeedback.value = true
    feedbackText.value = '正确!'
    score.value += 10
  } else {
    // Go超时 = 错误（漏点）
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
    // 不应该点击却点击了 = 错误
    showFeedback.value = true
    feedbackText.value = '错误!'
    errorCount.value++
    score.value = Math.max(0, score.value - 5)
    uni.vibrateShort({ type: 'medium' })
  } else {
    // 应该点击并点击了 = 正确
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

  uni.navigateTo({ url: '/pages/result/result' })
}

const quitGame = () => {
  clearTimers()
  isPlaying.value = false
}

onUnmounted(() => {
  clearTimers()
})
</script>

<style scoped>
.container {
  padding: 30rpx;
  min-height: 100vh;
  background: #F5F7FA;
}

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
  margin-bottom: 20rpx;
}

.select-desc {
  font-size: 26rpx;
  color: #666;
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
  padding: 24rpx 40rpx;
  background: #fff;
  border-radius: 16rpx;
  border: 4rpx solid transparent;
}

.difficulty-item.active {
  border-color: #4A90E2;
  background: #E3F2FD;
}

.btn-start {
  width: 400rpx;
  background: #4A90E2;
  color: #fff;
  border: none;
  border-radius: 20rpx;
  padding: 24rpx;
  font-size: 32rpx;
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
  padding-top: 40rpx;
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

.stat {
  text-align: center;
}

.stat-label {
  display: block;
  font-size: 24rpx;
  color: #666;
  margin-bottom: 8rpx;
}

.stat-value {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
}

.number-display {
  width: 300rpx;
  height: 300rpx;
  background: #fff;
  border-radius: 24rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  margin-bottom: 30rpx;
  position: relative;
}

.number-display.flash {
  animation: flash 0.3s ease;
}

@keyframes flash {
  0%, 100% { background: #fff; }
  50% { background: #E3F2FD; }
}

.number-text {
  font-size: 120rpx;
  font-weight: bold;
  color: #333;
}

.number-text.no-go {
  color: #FF6B6B;
}

.feedback {
  position: absolute;
  bottom: 20rpx;
  font-size: 28rpx;
  font-weight: bold;
}

.action-buttons {
  margin-bottom: 30rpx;
}

.click-btn {
  width: 200rpx;
  height: 200rpx;
  background: #4A90E2;
  border-radius: 100rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.click-btn:active:not(.disabled) {
  background: #357ABD;
  transform: scale(0.95);
}

.click-btn.disabled {
  opacity: 0.5;
}

.click-text {
  color: #fff;
  font-size: 36rpx;
  font-weight: bold;
}

.time-bar {
  width: 300rpx;
  height: 12rpx;
  background: #E5E5E5;
  border-radius: 6rpx;
  overflow: hidden;
  margin-bottom: 30rpx;
}

.time-progress {
  height: 100%;
  background: #50C878;
  transition: width 0.05s linear;
}

.btn-quit {
  background: transparent;
  color: #999;
  border: 2rpx solid #ddd;
  border-radius: 16rpx;
  padding: 16rpx 40rpx;
  font-size: 28rpx;
}
</style>