<template>
  <view class="container">
    <!-- 返回首页按钮（仅在选择页面显示） -->
    <view v-if="!isPlaying" class="back-btn" @click="goHome">
      <text class="back-icon">←</text>
    </view>

    <!-- 难度选择 -->
    <view v-if="!isPlaying" class="difficulty-select">
      <view class="header-visual">
        <view class="memory-demo-card">
          <view class="memory-row">
            <text class="memory-num">1</text>
            <text class="memory-num">2</text>
            <text class="memory-num">3</text>
          </view>
          <view class="memory-arrow-wrap">
            <view class="arrow-down"></view>
          </view>
          <view class="memory-row result">
            <text class="memory-num">3</text>
            <text class="memory-num">2</text>
            <text class="memory-num">1</text>
          </view>
        </view>
      </view>

      <text class="select-title">数字倒背</text>
      <text class="select-desc">记住数字，按倒序输入</text>

      <view class="difficulty-grid">
        <view
          v-for="(item, key) in difficulties"
          :key="key"
          class="difficulty-card"
          :class="{ active: selectedDifficulty === key }"
          @click="selectedDifficulty = key as Difficulty"
        >
          <text class="diff-name">{{ item.name }}</text>
          <text class="diff-info">{{ item.startDigits }}位起</text>
        </view>
      </view>

      <button class="btn-start" @click="startGame">
        <text class="btn-text">开始训练</text>
      </button>

      <view class="instructions-card">
        <view class="instruction-item">
          <view class="inst-num">1</view>
          <text class="inst-text">屏幕逐个显示一串数字</text>
        </view>
        <view class="instruction-item">
          <view class="inst-num">2</view>
          <text class="inst-text">记住后在输入框中按倒序输入</text>
        </view>
        <view class="instruction-item">
          <view class="inst-num">3</view>
          <text class="inst-text">连续正确会逐渐增加位数</text>
        </view>
      </view>
    </view>

    <!-- 数字显示阶段 -->
    <view v-else-if="phase === 'show'" class="game-area">
      <view class="status-bar">
        <view class="status-item">
          <text class="status-label">位数</text>
          <text class="status-value">{{ currentDigits }}</text>
        </view>
        <view class="status-item">
          <text class="status-label">得分</text>
          <text class="status-value">{{ score }}</text>
        </view>
      </view>

      <view class="digit-display">
        <text class="digit-text" :class="{ show: showDigit }">{{ displayingDigit }}</text>
        <view class="progress-dots">
          <view v-for="i in currentDigits" :key="i" class="dot" :class="{ active: i <= digitIndex }"></view>
        </view>
      </view>

      <text class="hint-text">请记住数字顺序...</text>
    </view>

    <!-- 输入阶段 -->
    <view v-else-if="phase === 'input'" class="game-area">
      <view class="status-bar">
        <view class="status-item">
          <text class="status-label">位数</text>
          <text class="status-value">{{ currentDigits }}</text>
        </view>
        <view class="status-item">
          <text class="status-label">得分</text>
          <text class="status-value">{{ score }}</text>
        </view>
      </view>

      <view class="input-display">
        <text class="input-text">{{ userInput || '请输入' }}</text>
        <text class="input-hint">按倒序输入</text>
      </view>

      <!-- 数字键盘 -->
      <view class="numpad">
        <view v-for="num in [1,2,3,4,5,6,7,8,9]" :key="num" class="num-btn" @click="inputDigit(num)">
          <text class="num-text">{{ num }}</text>
        </view>
        <view class="num-btn clear" @click="clearInput">
          <text class="num-text">清除</text>
        </view>
        <view class="num-btn" @click="inputDigit(0)">
          <text class="num-text">0</text>
        </view>
        <view class="num-btn confirm" @click="confirmInput">
          <text class="num-text">确认</text>
        </view>
      </view>

      <button class="btn-quit" @click="quitGame">退出训练</button>
    </view>

    <!-- 结果阶段 -->
    <view v-else-if="phase === 'result'" class="game-area result-area">
      <view class="result-icon-wrap" :class="{ success: isCorrect }">
        <view v-if="isCorrect" class="icon-check"></view>
        <view v-else class="icon-x"></view>
      </view>
      <text class="result-title">{{ isCorrect ? '正确' : '错误' }}</text>

      <view class="comparison">
        <view class="compare-item">
          <text class="compare-label">原顺序</text>
          <text class="compare-value">{{ numberSequence.join(' ') }}</text>
        </view>
        <view class="compare-item">
          <text class="compare-label">正确倒序</text>
          <text class="compare-value correct-answer">{{ [...numberSequence].reverse().join(' ') }}</text>
        </view>
        <view class="compare-item">
          <text class="compare-label">你的输入</text>
          <text class="compare-value" :class="{ wrong: !isCorrect }">{{ userInput }}</text>
        </view>
      </view>

      <button class="btn-next" @click="nextRound">{{ isCorrect ? '继续挑战' : '重新挑战' }}</button>
      <button class="btn-quit" @click="quitGame">结束训练</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onUnmounted } from 'vue'
import { onBackPress } from '@dcloudio/uni-app'
import { useGameStore, type Difficulty } from '@/stores/game'
import { useUserStore } from '@/stores/user'

const gameStore = useGameStore()
const userStore = useUserStore()

const difficulties = {
  easy: { name: '入门', startDigits: 3, maxDigits: 7 },
  normal: { name: '标准', startDigits: 4, maxDigits: 10 },
  hard: { name: '高阶', startDigits: 5, maxDigits: 12 },
  extreme: { name: '极限', startDigits: 6, maxDigits: 15 }
}

type Phase = 'select' | 'show' | 'input' | 'result'
const phase = ref<Phase>('select')

const selectedDifficulty = ref<Difficulty>('normal')
const isPlaying = ref(false)
const score = ref(0)
const currentDigits = ref(4)
const numberSequence = ref<number[]>([])
const userInput = ref('')

// 显示阶段
const digitIndex = ref(0)
const displayingDigit = ref('')
const showDigit = ref(false)

const isCorrect = ref(false)
let startTime = 0
let showTimer: ReturnType<typeof setTimeout> | null = null

const generateSequence = (length: number) => {
  const seq: number[] = []
  for (let i = 0; i < length; i++) {
    seq.push(Math.floor(Math.random() * 10))
  }
  return seq
}

const showSequence = () => {
  phase.value = 'show'
  numberSequence.value = generateSequence(currentDigits.value)
  digitIndex.value = 0

  const showNextDigit = () => {
    if (digitIndex.value >= numberSequence.value.length) {
      setTimeout(() => {
        phase.value = 'input'
      }, 500)
      return
    }

    displayingDigit.value = String(numberSequence.value[digitIndex.value])
    showDigit.value = true

    showTimer = setTimeout(() => {
      showDigit.value = false
      digitIndex.value++
      setTimeout(showNextDigit, 200)
    }, 800)
  }

  showNextDigit()
}

const startGame = () => {
  isPlaying.value = true
  score.value = 0
  currentDigits.value = difficulties[selectedDifficulty.value].startDigits
  startTime = Date.now()

  gameStore.startGame('memory-reverse', selectedDifficulty.value)
  showSequence()
}

const inputDigit = (num: number) => {
  if (userInput.value.length < currentDigits.value) {
    userInput.value += String(num)
  }
}

const clearInput = () => {
  userInput.value = ''
}

const confirmInput = () => {
  if (userInput.value.length !== currentDigits.value) {
    uni.showToast({ title: '请输入完整', icon: 'none' })
    return
  }

  const correctAnswer = [...numberSequence.value].reverse().join('')
  isCorrect.value = userInput.value === correctAnswer

  if (isCorrect.value) {
    score.value += currentDigits.value * 20
    uni.vibrateShort({ type: 'light' })
  } else {
    uni.vibrateShort({ type: 'medium' })
  }

  phase.value = 'result'
}

const nextRound = () => {
  userInput.value = ''

  if (isCorrect.value) {
    currentDigits.value = Math.min(
      currentDigits.value + 1,
      difficulties[selectedDifficulty.value].maxDigits
    )
    showSequence()
  } else {
    // 重新开始当前难度
    currentDigits.value = difficulties[selectedDifficulty.value].startDigits
    showSequence()
  }
}

const endGame = () => {
  const timeSeconds = Math.floor((Date.now() - startTime) / 1000)

  gameStore.endGame({
    score: score.value,
    time: timeSeconds,
    errors: 0,
    details: { maxDigits: currentDigits.value }
  })

  userStore.addScore(score.value)
  userStore.addPlayTime(Math.ceil(timeSeconds / 60))

  // 记录今日训练完成
  userStore.addTodayTraining('memory-reverse')

  uni.navigateTo({ url: '/pages/result/result' })
}

const quitGame = () => {
  if (showTimer) clearTimeout(showTimer)
  isPlaying.value = false
  phase.value = 'select'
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
  background: linear-gradient(180deg, #F5F3FF 0%, #EDE9FE 100%);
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
  color: #8B5CF6;
  font-weight: bold;
}

/* 图标 */
.icon-check {
  width: 48rpx;
  height: 32rpx;
  border-left: 6rpx solid #FFFFFF;
  border-bottom: 6rpx solid #FFFFFF;
  transform: rotate(-45deg);
}

.icon-x {
  width: 40rpx;
  height: 40rpx;
  position: relative;
}

.icon-x::before,
.icon-x::after {
  content: '';
  position: absolute;
  width: 40rpx;
  height: 6rpx;
  background: #FFFFFF;
  border-radius: 3rpx;
  left: 0;
  top: 50%;
  transform: translateY(-50%) rotate(45deg);
}

.icon-x::after {
  transform: translateY(-50%) rotate(-45deg);
}

.arrow-down {
  width: 0;
  height: 0;
  border-left: 16rpx solid transparent;
  border-right: 16rpx solid transparent;
  border-top: 20rpx solid #8B5CF6;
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

.memory-demo-card {
  background: #FFFFFF;
  padding: 28rpx 40rpx;
  border-radius: 24rpx;
  box-shadow: 0 10px 40px rgba(139, 92, 246, 0.15);
}

.memory-row {
  display: flex;
  gap: 16rpx;
}

.memory-row.result {
  opacity: 0.6;
}

.memory-num {
  width: 48rpx;
  height: 48rpx;
  background: linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%);
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
  font-weight: 700;
  color: #FFFFFF;
}

.memory-arrow-wrap {
  display: flex;
  justify-content: center;
  padding: 16rpx 0;
}

.select-title {
  font-size: 48rpx;
  font-weight: 800;
  color: #5B21B6;
  margin-bottom: 12rpx;
}

.select-desc {
  font-size: 26rpx;
  color: #8B5CF6;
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
  border-color: #8B5CF6;
  background: linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, rgba(167, 139, 250, 0.1) 100%);
  box-shadow: 0 8px 24px rgba(139, 92, 246, 0.2);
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
  background: linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%);
  color: #FFFFFF;
  border: none;
  border-radius: 24rpx;
  padding: 32rpx;
  box-shadow: 0 10px 40px rgba(139, 92, 246, 0.3);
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
  background: linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%);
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
  justify-content: center;
  gap: 80rpx;
  width: 100%;
  background: #FFFFFF;
  border-radius: 24rpx;
  padding: 32rpx;
  margin-bottom: 40rpx;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.status-item {
  text-align: center;
}

.status-label {
  display: block;
  font-size: 28rpx;
  color: #9CA3AF;
  margin-bottom: 12rpx;
}

.status-value {
  font-size: 56rpx;
  font-weight: 800;
  color: #8B5CF6;
}

/* 数字显示 */
.digit-display {
  width: 300rpx;
  height: 300rpx;
  background: #FFFFFF;
  border-radius: 28rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  margin-bottom: 40rpx;
  box-shadow: 0 10px 40px rgba(139, 92, 246, 0.1);
}

.digit-text {
  font-size: 120rpx;
  font-weight: 800;
  color: #1F2937;
  opacity: 0;
  transition: opacity 0.2s;
}

.digit-text.show {
  opacity: 1;
}

.progress-dots {
  display: flex;
  gap: 12rpx;
  margin-top: 32rpx;
}

.dot {
  width: 16rpx;
  height: 16rpx;
  background: #E5E7EB;
  border-radius: 50%;
}

.dot.active {
  background: linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%);
}

.hint-text {
  font-size: 28rpx;
  color: #6B7280;
}

/* 输入区域 */
.input-display {
  width: 100%;
  max-width: 500rpx;
  background: #FFFFFF;
  border-radius: 24rpx;
  padding: 32rpx;
  margin-bottom: 32rpx;
  text-align: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.input-text {
  display: block;
  font-size: 56rpx;
  font-weight: 800;
  color: #1F2937;
  letter-spacing: 20rpx;
  margin-bottom: 12rpx;
}

.input-hint {
  font-size: 24rpx;
  color: #9CA3AF;
}

.numpad {
  display: flex;
  flex-wrap: wrap;
  width: 100%;
  max-width: 500rpx;
  gap: 16rpx;
  margin-bottom: 32rpx;
}

.num-btn {
  width: calc(33.33% - 12rpx);
  aspect-ratio: 1;
  background: #FFFFFF;
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  transition: all 0.2s ease;
}

.num-btn:active {
  background: #F3F4F6;
  transform: scale(0.98);
}

.num-btn.confirm {
  background: linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%);
  box-shadow: 0 4px 12px rgba(139, 92, 246, 0.2);
}

.num-btn.confirm .num-text {
  color: #FFFFFF;
}

.num-btn.clear {
  background: #FEE2E2;
}

.num-btn.clear .num-text {
  color: #EF4444;
}

.num-text {
  font-size: 40rpx;
  font-weight: 700;
  color: #1F2937;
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

/* 结果区域 */
.result-area {
  padding-top: 60rpx;
}

.result-icon-wrap {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #EF4444 0%, #F87171 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 24rpx;
}

.result-icon-wrap.success {
  background: linear-gradient(135deg, #10B981 0%, #34D399 100%);
}

.result-title {
  font-size: 44rpx;
  font-weight: 800;
  color: #1F2937;
  margin-bottom: 40rpx;
}

.comparison {
  width: 100%;
  max-width: 500rpx;
  background: #FFFFFF;
  border-radius: 24rpx;
  padding: 28rpx;
  margin-bottom: 40rpx;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.compare-item {
  margin-bottom: 20rpx;
}

.compare-item:last-child {
  margin-bottom: 0;
}

.compare-label {
  display: block;
  font-size: 24rpx;
  color: #9CA3AF;
  margin-bottom: 8rpx;
}

.compare-value {
  font-size: 36rpx;
  font-weight: 700;
  color: #1F2937;
  letter-spacing: 12rpx;
}

.compare-value.correct-answer {
  color: #10B981;
}

.compare-value.wrong {
  color: #EF4444;
}

.btn-next {
  width: 300rpx;
  background: linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%);
  color: #FFFFFF;
  border: none;
  border-radius: 24rpx;
  padding: 28rpx;
  font-size: 32rpx;
  font-weight: 600;
  box-shadow: 0 10px 30px rgba(139, 92, 246, 0.3);
}

.result-area .btn-quit {
  margin-top: 20rpx;
  background: #FFFFFF;
  color: #6B7280;
  border: none;
  border-radius: 20rpx;
  padding: 20rpx 48rpx;
  font-size: 28rpx;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}
</style>