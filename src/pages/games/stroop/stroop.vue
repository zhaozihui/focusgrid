<template>
  <view class="container">
    <!-- 返回首页按钮（仅在选择页面显示） -->
    <view v-if="!isPlaying" class="back-btn" @click="goHome">
      <text class="back-icon">←</text>
    </view>

    <!-- 难度选择 -->
    <view v-if="!isPlaying" class="difficulty-select">
      <view class="header-visual stroop-visual">
        <view class="stroop-demo-card">
          <text class="stroop-word" style="color: #EF4444;">蓝</text>
        </view>
      </view>

      <text class="select-title">色词测试</text>
      <text class="select-desc">点击文字显示的颜色（而非文字含义）</text>

      <view class="difficulty-grid">
        <view
          v-for="(item, key) in difficulties"
          :key="key"
          class="difficulty-card"
          :class="{ active: selectedDifficulty === key }"
          @click="selectedDifficulty = key as Difficulty"
        >
          <text class="diff-name">{{ item.name }}</text>
          <text class="diff-rounds">{{ item.rounds }}题</text>
        </view>
      </view>

      <button class="btn-start" @click="startGame">
        <text class="btn-text">开始训练</text>
      </button>

      <view class="instructions-card">
        <view class="instruction-item">
          <view class="inst-num">1</view>
          <text class="inst-text">屏幕显示颜色词，字体颜色可能与文字不同</text>
        </view>
        <view class="instruction-item">
          <view class="inst-num">2</view>
          <text class="inst-text">点击文字的「实际颜色」</text>
        </view>
        <view class="instruction-item">
          <view class="inst-num">3</view>
          <text class="inst-text">抑制本能冲动，训练自控力</text>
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

      <!-- 文字显示区 -->
      <view class="word-display">
        <text class="stroop-word" :style="{ color: currentColor }">{{ currentWord }}</text>
      </view>

      <!-- 倒计时 -->
      <view class="countdown-bar">
        <view class="countdown-track">
          <view class="countdown-fill" :style="{ width: countdownPercent + '%' }"></view>
        </view>
        <text class="countdown-text">{{ countdown.toFixed(1) }}s</text>
      </view>

      <!-- 颜色按钮 -->
      <view class="color-buttons">
        <view
          v-for="color in colorOptions"
          :key="color.name"
          class="color-btn"
          :style="{ backgroundColor: color.value }"
          @click="handleColorClick(color.name)"
        >
          <text class="color-btn-text">{{ color.name }}</text>
        </view>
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

// 颜色配置
const colorOptions = [
  { name: '红', value: '#EF4444' },
  { name: '蓝', value: '#3B82F6' },
  { name: '绿', value: '#10B981' },
  { name: '黄', value: '#F59E0B' },
  { name: '紫', value: '#8B5CF6' },
  { name: '橙', value: '#F97316' }
]

const difficulties = {
  easy: { name: '入门', rounds: 10, timeLimit: 5 },
  normal: { name: '标准', rounds: 20, timeLimit: 4 },
  hard: { name: '高阶', rounds: 30, timeLimit: 3 },
  extreme: { name: '极限', rounds: 50, timeLimit: 2 }
}

// 游戏状态
const selectedDifficulty = ref<Difficulty>('normal')
const isPlaying = ref(false)
const score = ref(0)
const errorCount = ref(0)
const currentRound = ref(0)
const totalRounds = computed(() => difficulties[selectedDifficulty.value].rounds)
const timeLimit = computed(() => difficulties[selectedDifficulty.value].timeLimit)

// 倒计时
const countdown = ref(0)
const countdownPercent = computed(() => (countdown.value / timeLimit.value) * 100)
let countdownTimer: ReturnType<typeof setInterval> | null = null

// 当前题目
const currentWord = ref('')
const currentColorName = ref('')
const currentColor = ref('')

let startTime = 0

const generateQuestion = () => {
  const wordIndex = Math.floor(Math.random() * colorOptions.length)
  let colorIndex = Math.floor(Math.random() * colorOptions.length)

  // 70%概率让文字和颜色不一致
  if (Math.random() < 0.7 && colorOptions.length > 1) {
    while (colorIndex === wordIndex) {
      colorIndex = Math.floor(Math.random() * colorOptions.length)
    }
  }

  currentWord.value = colorOptions[wordIndex].name
  currentColorName.value = colorOptions[colorIndex].name
  currentColor.value = colorOptions[colorIndex].value

  // 开始倒计时
  startCountdown()
}

const startCountdown = () => {
  if (countdownTimer) clearInterval(countdownTimer)
  countdown.value = timeLimit.value

  countdownTimer = setInterval(() => {
    countdown.value = Math.round((countdown.value - 0.1) * 10) / 10
    if (countdown.value <= 0) {
      countdown.value = 0
      handleTimeout()
    }
  }, 100)
}

const handleTimeout = () => {
  if (countdownTimer) clearInterval(countdownTimer)
  errorCount.value++
  score.value = Math.max(0, score.value - 5)
  uni.vibrateShort({ type: 'medium' })

  if (currentRound.value >= totalRounds.value) {
    endGame()
  } else {
    currentRound.value++
    generateQuestion()
  }
}

const startGame = () => {
  isPlaying.value = true
  score.value = 0
  errorCount.value = 0
  currentRound.value = 1
  startTime = Date.now()

  gameStore.startGame('stroop', selectedDifficulty.value)
  generateQuestion()
}

const handleColorClick = (colorName: string) => {
  if (countdownTimer) clearInterval(countdownTimer)

  if (colorName === currentColorName.value) {
    score.value += 10
    uni.vibrateShort({ type: 'light' })
  } else {
    errorCount.value++
    score.value = Math.max(0, score.value - 5)
    uni.vibrateShort({ type: 'medium' })
  }

  if (currentRound.value >= totalRounds.value) {
    endGame()
  } else {
    currentRound.value++
    generateQuestion()
  }
}

const endGame = () => {
  if (countdownTimer) clearInterval(countdownTimer)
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
  userStore.addTodayTraining('stroop')

  uni.navigateTo({ url: '/pages/result/result' })
}

const quitGame = () => {
  if (countdownTimer) clearInterval(countdownTimer)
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
  if (countdownTimer) clearInterval(countdownTimer)
})
</script>

<style scoped>
.container {
  min-height: 100vh;
  background: linear-gradient(180deg, #FEF2F2 0%, #FEE2E2 100%);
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
  color: #EF4444;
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

.stroop-demo-card {
  width: 160rpx;
  height: 100rpx;
  background: #FFFFFF;
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10px 40px rgba(239, 68, 68, 0.15);
}

.stroop-word {
  font-size: 56rpx;
  font-weight: 800;
}

.select-title {
  font-size: 48rpx;
  font-weight: 800;
  color: #991B1B;
  margin-bottom: 12rpx;
}

.select-desc {
  font-size: 26rpx;
  color: #EF4444;
  margin-bottom: 48rpx;
  text-align: center;
  padding: 0 40rpx;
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
  border-color: #EF4444;
  background: linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, rgba(248, 113, 113, 0.1) 100%);
  box-shadow: 0 8px 24px rgba(239, 68, 68, 0.2);
}

.diff-name {
  display: block;
  font-size: 32rpx;
  font-weight: 700;
  color: #1F2937;
  margin-bottom: 8rpx;
}

.diff-rounds {
  font-size: 24rpx;
  color: #9CA3AF;
}

.btn-start {
  width: 100%;
  max-width: 500rpx;
  background: linear-gradient(135deg, #EF4444 0%, #DC2626 100%);
  color: #FFFFFF;
  border: none;
  border-radius: 24rpx;
  padding: 32rpx;
  box-shadow: 0 10px 40px rgba(239, 68, 68, 0.3);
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
  background: linear-gradient(135deg, #EF4444 0%, #F87171 100%);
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
  color: #EF4444;
}

.word-display {
  width: 100%;
  max-width: 480rpx;
  height: 240rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #FFFFFF;
  border-radius: 28rpx;
  margin-bottom: 40rpx;
  box-shadow: 0 10px 40px rgba(239, 68, 68, 0.1);
}

.word-display .stroop-word {
  font-size: 96rpx;
  font-weight: 800;
}

/* 倒计时 */
.countdown-bar {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-bottom: 40rpx;
  width: 80%;
  max-width: 400rpx;
}

.countdown-track {
  flex: 1;
  height: 12rpx;
  background: rgba(0, 0, 0, 0.1);
  border-radius: 6rpx;
  overflow: hidden;
}

.countdown-fill {
  height: 100%;
  background: linear-gradient(90deg, #10B981 0%, #34D399 100%);
  border-radius: 6rpx;
  transition: width 0.1s linear;
}

.countdown-text {
  font-size: 28rpx;
  font-weight: 600;
  color: #EF4444;
  min-width: 60rpx;
  text-align: right;
}

.color-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
  justify-content: center;
  width: 100%;
  max-width: 520rpx;
}

.color-btn {
  width: 150rpx;
  height: 100rpx;
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transition: all 0.2s ease;
}

.color-btn:active {
  transform: scale(0.95);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.color-btn-text {
  color: #FFFFFF;
  font-size: 30rpx;
  font-weight: 700;
  text-shadow: 0 2rpx 4rpx rgba(0, 0, 0, 0.2);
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