<template>
  <view class="container">
    <!-- 难度选择 -->
    <view v-if="!isPlaying" class="difficulty-select">
      <text class="select-title">色词测试</text>
      <text class="select-desc">点击文字显示的颜色（而非文字含义）</text>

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
        <text class="instructions-text">屏幕显示颜色词（如"红"、"蓝"），但字体颜色可能与文字不同</text>
        <text class="instructions-text">请点击文字的「实际颜色」，而非文字含义</text>
        <text class="instructions-text">这是经典的Stroop效应测试，训练抑制本能冲动</text>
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

      <!-- 文字显示区 -->
      <view class="word-display">
        <text
          class="stroop-word"
          :style="{ color: currentColor }"
        >{{ currentWord }}</text>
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

      <button class="btn-quit" @click="quitGame">退出</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useGameStore, type Difficulty } from '@/stores/game'
import { useUserStore } from '@/stores/user'

const gameStore = useGameStore()
const userStore = useUserStore()

// 颜色配置
const colorOptions = [
  { name: '红', value: '#FF0000' },
  { name: '蓝', value: '#0000FF' },
  { name: '绿', value: '#00AA00' },
  { name: '黄', value: '#FFAA00' },
  { name: '紫', value: '#9900FF' },
  { name: '橙', value: '#FF6600' }
]

const difficulties = {
  easy: { name: '入门', rounds: 10 },
  normal: { name: '标准', rounds: 20 },
  hard: { name: '高阶', rounds: 30 },
  extreme: { name: '极限', rounds: 50 }
}

// 游戏状态
const selectedDifficulty = ref<Difficulty>('normal')
const isPlaying = ref(false)
const score = ref(0)
const errorCount = ref(0)
const currentRound = ref(0)
const totalRounds = computed(() => difficulties[selectedDifficulty.value].rounds)

// 当前题目
const currentWord = ref('')
const currentColorName = ref('')
const currentColor = ref('')

let timer: ReturnType<typeof setInterval> | null = null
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
  if (colorName === currentColorName.value) {
    // 正确
    score.value += 10
    uni.vibrateShort({ type: 'light' })
  } else {
    // 错误
    errorCount.value++
    score.value = Math.max(0, score.value - 5)
    uni.vibrateShort({ type: 'medium' })
  }

  // 下一题或结束
  if (currentRound.value >= totalRounds.value) {
    endGame()
  } else {
    currentRound.value++
    generateQuestion()
  }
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
  isPlaying.value = false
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
  text-align: center;
  padding: 0 40rpx;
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

.difficulty-name {
  font-size: 28rpx;
  color: #333;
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
  padding-top: 40rpx;
}

.status-bar {
  display: flex;
  justify-content: space-around;
  width: 100%;
  background: #fff;
  border-radius: 20rpx;
  padding: 20rpx;
  margin-bottom: 40rpx;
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

.word-display {
  width: 400rpx;
  height: 200rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  border-radius: 24rpx;
  margin-bottom: 40rpx;
}

.stroop-word {
  font-size: 80rpx;
  font-weight: bold;
}

.color-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
  justify-content: center;
  width: 100%;
  max-width: 500rpx;
}

.color-btn {
  width: 140rpx;
  height: 100rpx;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.color-btn:active {
  opacity: 0.8;
  transform: scale(0.95);
}

.color-btn-text {
  color: #fff;
  font-size: 28rpx;
  font-weight: bold;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
}

.btn-quit {
  margin-top: 40rpx;
  background: transparent;
  color: #999;
  border: 2rpx solid #ddd;
  border-radius: 16rpx;
  padding: 16rpx 40rpx;
  font-size: 28rpx;
}
</style>