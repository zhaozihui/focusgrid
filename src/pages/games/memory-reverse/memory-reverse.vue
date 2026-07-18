<template>
  <view class="container">
    <!-- 难度选择 -->
    <view v-if="!isPlaying" class="difficulty-select">
      <text class="select-title">数字倒背</text>
      <text class="select-desc">记住数字，按倒序输入</text>

      <view class="difficulty-list">
        <view
          v-for="(item, key) in difficulties"
          :key="key"
          class="difficulty-item"
          :class="{ active: selectedDifficulty === key }"
          @click="selectedDifficulty = key as Difficulty"
        >
          <text class="difficulty-name">{{ item.name }}</text>
          <text class="difficulty-info">{{ item.startDigits }}位起</text>
        </view>
      </view>

      <button class="btn-start" @click="startGame">开始训练</button>

      <view class="instructions">
        <text class="instructions-title">游戏规则</text>
        <text class="instructions-text">屏幕会逐个显示一串数字</text>
        <text class="instructions-text">记住后在输入框中按「倒序」输入</text>
        <text class="instructions-text">例如：显示 1-2-3-4，输入 4-3-2-1</text>
        <text class="instructions-text">连续正确会逐渐增加位数</text>
      </view>
    </view>

    <!-- 数字显示阶段 -->
    <view v-else-if="phase === 'show'" class="game-area">
      <view class="status-bar">
        <view class="stat">
          <text class="stat-label">当前位数</text>
          <text class="stat-value">{{ currentDigits }}</text>
        </view>
        <view class="stat">
          <text class="stat-label">得分</text>
          <text class="stat-value">{{ score }}</text>
        </view>
      </view>

      <view class="digit-display">
        <text class="digit-text" :class="{ show: showDigit }">{{ displayingDigit }}</text>
        <text class="progress-dots">
          <text v-for="i in currentDigits" :key="i" class="dot" :class="{ active: i <= digitIndex }">●</text>
        </text>
      </view>

      <text class="hint-text">请记住数字顺序...</text>
    </view>

    <!-- 输入阶段 -->
    <view v-else-if="phase === 'input'" class="game-area">
      <view class="status-bar">
        <view class="stat">
          <text class="stat-label">当前位数</text>
          <text class="stat-value">{{ currentDigits }}</text>
        </view>
        <view class="stat">
          <text class="stat-label">得分</text>
          <text class="stat-value">{{ score }}</text>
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
        <view class="num-btn" @click="clearInput">
          <text class="num-text">清除</text>
        </view>
        <view class="num-btn" @click="inputDigit(0)">
          <text class="num-text">0</text>
        </view>
        <view class="num-btn confirm" @click="confirmInput">
          <text class="num-text">确认</text>
        </view>
      </view>

      <button class="btn-quit" @click="quitGame">退出</button>
    </view>

    <!-- 结果阶段 -->
    <view v-else-if="phase === 'result'" class="game-area result-area">
      <view class="result-icon">{{ isCorrect ? '🎉' : '😅' }}</view>
      <text class="result-title">{{ isCorrect ? '正确！' : '错误' }}</text>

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

      <button class="btn-next" @click="nextRound">{{ isCorrect ? '继续挑战' : '重新开始' }}</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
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
      // 显示完成，进入输入阶段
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

  // 检查答案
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
    // 正确，增加位数
    currentDigits.value = Math.min(
      currentDigits.value + 1,
      difficulties[selectedDifficulty.value].maxDigits
    )
    showSequence()
  } else {
    // 错误，重新开始
    endGame()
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

  uni.navigateTo({ url: '/pages/result/result' })
}

const quitGame = () => {
  if (showTimer) clearTimeout(showTimer)
  isPlaying.value = false
  phase.value = 'select'
}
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
  padding: 24rpx;
  background: #fff;
  border-radius: 16rpx;
  border: 4rpx solid transparent;
  text-align: center;
  width: 160rpx;
}

.difficulty-item.active {
  border-color: #4A90E2;
  background: #E3F2FD;
}

.difficulty-name {
  display: block;
  font-size: 28rpx;
  color: #333;
  margin-bottom: 8rpx;
}

.difficulty-info {
  font-size: 22rpx;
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

/* 数字显示 */
.digit-display {
  width: 300rpx;
  height: 300rpx;
  background: #fff;
  border-radius: 24rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  margin-bottom: 30rpx;
}

.digit-text {
  font-size: 120rpx;
  font-weight: bold;
  color: #333;
  opacity: 0;
  transition: opacity 0.2s;
}

.digit-text.show {
  opacity: 1;
}

.progress-dots {
  margin-top: 30rpx;
}

.dot {
  margin: 0 8rpx;
  color: #ddd;
  font-size: 20rpx;
}

.dot.active {
  color: #4A90E2;
}

.hint-text {
  font-size: 28rpx;
  color: #666;
}

/* 输入区域 */
.input-display {
  width: 100%;
  max-width: 500rpx;
  background: #fff;
  border-radius: 20rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;
  text-align: center;
}

.input-text {
  display: block;
  font-size: 48rpx;
  font-weight: bold;
  color: #333;
  letter-spacing: 16rpx;
  margin-bottom: 10rpx;
}

.input-hint {
  font-size: 24rpx;
  color: #999;
}

.numpad {
  display: flex;
  flex-wrap: wrap;
  width: 100%;
  max-width: 500rpx;
  gap: 16rpx;
  margin-bottom: 30rpx;
}

.num-btn {
  width: calc(33.33% - 12rpx);
  aspect-ratio: 1;
  background: #fff;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.num-btn:active {
  background: #E3F2FD;
}

.num-btn.confirm {
  background: #4A90E2;
}

.num-btn.confirm .num-text {
  color: #fff;
}

.num-text {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
}

.btn-quit {
  background: transparent;
  color: #999;
  border: 2rpx solid #ddd;
  border-radius: 16rpx;
  padding: 16rpx 40rpx;
  font-size: 28rpx;
}

/* 结果区域 */
.result-area {
  padding-top: 80rpx;
}

.result-icon {
  font-size: 80rpx;
  margin-bottom: 20rpx;
}

.result-title {
  font-size: 40rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 40rpx;
}

.comparison {
  width: 100%;
  max-width: 500rpx;
  background: #fff;
  border-radius: 20rpx;
  padding: 30rpx;
  margin-bottom: 40rpx;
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
  color: #666;
  margin-bottom: 8rpx;
}

.compare-value {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  letter-spacing: 8rpx;
}

.compare-value.correct-answer {
  color: #50C878;
}

.compare-value.wrong {
  color: #FF6B6B;
}

.btn-next {
  width: 300rpx;
  background: #4A90E2;
  color: #fff;
  border: none;
  border-radius: 20rpx;
  padding: 24rpx;
  font-size: 30rpx;
}
</style>