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
          <view class="demo-ball">1</view>
          <view class="demo-ball">2</view>
          <view class="demo-ball">3</view>
        </view>
      </view>

      <text class="select-title">球位置追踪</text>
      <text class="select-desc">追踪目标球的移动</text>

      <view class="difficulty-grid">
        <view
          v-for="(item, key) in difficulties"
          :key="key"
          class="difficulty-card"
          :class="{ active: selectedDifficulty === key }"
          @click="selectedDifficulty = key as Difficulty"
        >
          <text class="diff-name">{{ item.name }}</text>
          <text class="diff-info">{{ item.ballCount }}个球 / {{ item.moveTime/1000 }}s</text>
        </view>
      </view>

      <button class="btn-start" @click="startGame">
        <text class="btn-text">开始训练</text>
      </button>

      <view class="instructions-card">
        <view class="instruction-item">
          <view class="inst-num">1</view>
          <text class="inst-text">记住提示的目标球编号和位置</text>
        </view>
        <view class="instruction-item">
          <view class="inst-num">2</view>
          <text class="inst-text">球移动时编号消失，追踪目标球</text>
        </view>
        <view class="instruction-item">
          <view class="inst-num">3</view>
          <text class="inst-text">球停止后，点击目标球的位置</text>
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

      <!-- 目标提示 -->
      <view class="target-hint">
        <text class="target-label" v-if="phase === 'show' || phase === 'moving'">追踪目标：</text>
        <text class="target-label" v-else>请点击目标球：</text>
        <view class="target-numbers">
          <view v-for="num in targetNumbers" :key="num" class="target-number">
            <text class="target-num">{{ num }}</text>
          </view>
        </view>
        <text class="target-label" style="margin-left: 8rpx;" v-if="phase === 'show' || phase === 'moving'">号球</text>
      </view>

      <!-- 游戏区域 -->
      <view class="game-board" :style="{ width: boardWidth + 'px', height: boardHeight + 'px' }">
        <!-- 球 -->
        <view
          v-for="ball in balls"
          :key="ball.number"
          class="ball"
          :class="{
            moving: phase === 'moving' || phase === 'select',
            target: phase === 'show' && ball.isTarget,
            selected: phase === 'select' && ball.selected,
            correct: phase === 'result' && ball.isTarget,
            wrong: phase === 'result' && ball.selected && !ball.isTarget
          }"
          :style="{
            left: ball.x + 'px',
            top: ball.y + 'px'
          }"
          @click.stop="handleBallClick(ball)"
        >
          <text v-if="phase === 'show'" class="ball-number">{{ ball.number }}</text>
          <text v-else-if="phase === 'result' && ball.isTarget" class="ball-number">{{ ball.number }}</text>
        </view>
      </view>

      <!-- 提示 -->
      <view class="bottom-hint">
        <text v-if="phase === 'show'" class="hint-text">记住 {{ targetNumbers.join('、') }} 号球的位置</text>
        <text v-else-if="phase === 'moving'" class="hint-text">追踪目标球的运动...</text>
        <text v-else-if="phase === 'select'" class="hint-text">点击选择 {{ targetCount }} 个目标球 ({{ selectedBallsCount }}/{{ targetCount }})</text>
        <text v-else-if="phase === 'result'" class="hint-text">{{ resultText }}</text>
      </view>

      <!-- 确认按钮 -->
      <button
        v-if="phase === 'select' && selectedBallsCount === targetCount"
        class="btn-confirm"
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
  easy: { name: '入门', ballCount: 6, targetCount: 2, moveTime: 6000, moveSpeed: 80, rounds: 5 },
  normal: { name: '标准', ballCount: 8, targetCount: 2, moveTime: 8000, moveSpeed: 100, rounds: 8 },
  hard: { name: '高阶', ballCount: 10, targetCount: 2, moveTime: 10000, moveSpeed: 120, rounds: 10 },
  extreme: { name: '极限', ballCount: 12, targetCount: 2, moveTime: 12000, moveSpeed: 140, rounds: 12 }
}

type Phase = 'show' | 'moving' | 'select' | 'result'

const selectedDifficulty = ref<Difficulty>('normal')
const isPlaying = ref(false)
const phase = ref<Phase>('show')
const score = ref(0)
const errorCount = ref(0)
const currentRound = ref(0)

const ballCount = computed(() => difficulties[selectedDifficulty.value].ballCount)
const targetCount = computed(() => difficulties[selectedDifficulty.value].targetCount)
const totalRounds = computed(() => difficulties[selectedDifficulty.value].rounds)

// 球的状态
interface Ball {
  number: number
  x: number
  y: number
  vx: number
  vy: number
  isTarget: boolean
  selected: boolean
}

const balls = ref<Ball[]>([])
const targetNumbers = ref<number[]>([])
const resultText = ref('')

const selectedBallsCount = computed(() => balls.value.filter(b => b.selected).length)

const boardWidth = ref(300)
const boardHeight = ref(300)
let startTime = 0
let moveTimer: ReturnType<typeof setInterval> | null = null
let phaseTimer: ReturnType<typeof setTimeout> | null = null

const getBoardSize = () => {
  const systemInfo = uni.getSystemInfoSync()
  const maxW = systemInfo.windowWidth - 48
  boardWidth.value = Math.min(340, maxW)
  boardHeight.value = boardWidth.value
}

const initBalls = () => {
  const config = difficulties[selectedDifficulty.value]
  const newBalls: Ball[] = []
  const ballR = 8 // 球半径 (球直径16px)

  // 随机生成球的位置（不重叠）
  for (let i = 1; i <= config.ballCount; i++) {
    let x: number, y: number
    let attempts = 0
    do {
      x = Math.random() * (boardWidth.value - 2 * ballR - 10) + ballR + 5
      y = Math.random() * (boardHeight.value - 2 * ballR - 10) + ballR + 5
      attempts++
    } while (newBalls.some(b => Math.hypot(b.x - x, b.y - y) < 2.5 * ballR) && attempts < 200)

    newBalls.push({
      number: i,
      x,
      y,
      vx: (Math.random() - 0.5) * config.moveSpeed * 3,
      vy: (Math.random() - 0.5) * config.moveSpeed * 3,
      isTarget: false,
      selected: false
    })
  }

  // 随机选择2个目标球
  const shuffled = [...Array(config.ballCount).keys()].sort(() => Math.random() - 0.5)
  const targets = shuffled.slice(0, config.targetCount).map(i => i + 1)
  targets.forEach(num => {
    const ball = newBalls.find(b => b.number === num)
    if (ball) ball.isTarget = true
  })

  balls.value = newBalls
  targetNumbers.value = targets.sort((a, b) => a - b)
}

const startMoving = () => {
  phase.value = 'moving'
  const config = difficulties[selectedDifficulty.value]
  const ballR = 8

  moveTimer = setInterval(() => {
    // 先更新所有球的位置
    balls.value.forEach(ball => {
      ball.x += ball.vx * 0.018
      ball.y += ball.vy * 0.018

      // 边界碰撞
      if (ball.x <= ballR + 2) {
        ball.x = ballR + 2
        ball.vx = Math.abs(ball.vx) * (0.8 + Math.random() * 0.4)
      }
      if (ball.x >= boardWidth.value - ballR - 2) {
        ball.x = boardWidth.value - ballR - 2
        ball.vx = -Math.abs(ball.vx) * (0.8 + Math.random() * 0.4)
      }
      if (ball.y <= ballR + 2) {
        ball.y = ballR + 2
        ball.vy = Math.abs(ball.vy) * (0.8 + Math.random() * 0.4)
      }
      if (ball.y >= boardHeight.value - ballR - 2) {
        ball.y = boardHeight.value - ballR - 2
        ball.vy = -Math.abs(ball.vy) * (0.8 + Math.random() * 0.4)
      }
    })

    // 球与球之间的碰撞检测
    for (let i = 0; i < balls.value.length; i++) {
      for (let j = i + 1; j < balls.value.length; j++) {
        const b1 = balls.value[i]
        const b2 = balls.value[j]
        const dx = b2.x - b1.x
        const dy = b2.y - b1.y
        const dist = Math.hypot(dx, dy)
        const minDist = ballR * 2.2

        if (dist < minDist && dist > 0) {
          // 计算碰撞法向量
          const nx = dx / dist
          const ny = dy / dist

          // 分离重叠的球
          const overlap = minDist - dist
          b1.x -= nx * overlap / 2
          b1.y -= ny * overlap / 2
          b2.x += nx * overlap / 2
          b2.y += ny * overlap / 2

          // 交换速度分量（弹性碰撞）
          const v1n = b1.vx * nx + b1.vy * ny
          const v2n = b2.vx * nx + b2.vy * ny

          b1.vx += (v2n - v1n) * nx
          b1.vy += (v2n - v1n) * ny
          b2.vx += (v1n - v2n) * nx
          b2.vy += (v1n - v2n) * ny
        }
      }
    }

    // 随机改变方向（增加难度）
    balls.value.forEach(ball => {
      if (Math.random() < 0.02) {
        const speed = Math.hypot(ball.vx, ball.vy)
        const angle = Math.random() * Math.PI * 2
        ball.vx = Math.cos(angle) * speed * (0.8 + Math.random() * 0.4)
        ball.vy = Math.sin(angle) * speed * (0.8 + Math.random() * 0.4)
      }
    })
  }, 16)

  // 停止运动
  phaseTimer = setTimeout(() => {
    if (moveTimer) {
      clearInterval(moveTimer)
      moveTimer = null
    }
    phase.value = 'select'
  }, config.moveTime)
}

const handleBallClick = (ball: Ball) => {
  if (phase.value !== 'select') return

  if (ball.selected) {
    // 取消选中
    ball.selected = false
  } else {
    // 选中球
    if (selectedBallsCount.value < targetCount.value) {
      ball.selected = true
      uni.vibrateShort({ type: 'light' })
    }
  }
}

const confirmSelection = () => {
  if (selectedBallsCount.value !== targetCount.value) return

  phase.value = 'result'

  const selectedBalls = balls.value.filter(b => b.selected)
  const targetBalls = balls.value.filter(b => b.isTarget)

  let correctCount = 0
  selectedBalls.forEach(selected => {
    if (selected.isTarget) {
      correctCount++
    }
  })

  if (correctCount === targetCount.value) {
    score.value += correctCount * 25
    resultText.value = `全部正确! +${correctCount * 25}分`
  } else if (correctCount > 0) {
    score.value += correctCount * 15
    errorCount.value += targetCount.value - correctCount
    resultText.value = `正确 ${correctCount}/${targetCount.value}`
    uni.vibrateShort({ type: 'medium' })
  } else {
    errorCount.value += targetCount.value
    resultText.value = '全部错误!'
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
  }, 2500)
}

const startGame = () => {
  isPlaying.value = true
  score.value = 0
  errorCount.value = 0
  currentRound.value = 1
  startTime = Date.now()

  gameStore.startGame('ball-track', selectedDifficulty.value)

  getBoardSize()
  startRound()
}

const startRound = () => {
  phase.value = 'show'
  balls.value.forEach(b => b.selected = false)
  initBalls()

  // 显示初始位置，然后开始移动
  phaseTimer = setTimeout(() => {
    startMoving()
  }, 2000)
}

const endGame = () => {
  if (moveTimer) clearInterval(moveTimer)
  if (phaseTimer) clearTimeout(phaseTimer)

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
  userStore.addTodayTraining('ball-track')

  uni.navigateTo({ url: '/pages/result/result' })
}

const quitGame = () => {
  if (moveTimer) clearInterval(moveTimer)
  if (phaseTimer) clearTimeout(phaseTimer)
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
  if (moveTimer) clearInterval(moveTimer)
  if (phaseTimer) clearTimeout(phaseTimer)
})
</script>

<style scoped>
.container {
  min-height: 100vh;
  background: linear-gradient(180deg, #FEF3C7 0%, #FDE68A 100%);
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

.ball-demo {
  display: flex;
  gap: 20rpx;
  padding: 32rpx 48rpx;
  background: #FFFFFF;
  border-radius: 24rpx;
  box-shadow: 0 10px 40px rgba(245, 158, 11, 0.15);
}

.demo-ball {
  width: 56rpx;
  height: 56rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #EF4444 0%, #DC2626 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
  font-weight: 800;
  color: #FFFFFF;
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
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
  margin-bottom: 20rpx;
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
  color: #F59E0B;
}

/* 目标提示 */
.target-hint {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #FFFFFF;
  padding: 16rpx 32rpx;
  border-radius: 20rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.1);
}

.target-label {
  font-size: 28rpx;
  color: #6B7280;
}

.target-numbers {
  display: flex;
  flex-direction: row;
}

.target-number {
  width: 48rpx;
  height: 48rpx;
  background: linear-gradient(135deg, #EF4444 0%, #DC2626 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-left: 8rpx;
}

.target-num {
  font-size: 28rpx;
  font-weight: 800;
  color: #FFFFFF;
}

/* 游戏板 */
.game-board {
  position: relative;
  background: #FFFFFF;
  border-radius: 28rpx;
  box-shadow: 0 10px 40px rgba(245, 158, 11, 0.15);
  overflow: hidden;
}

.ball {
  position: absolute;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: linear-gradient(135deg, #EF4444 0%, #DC2626 100%);
  box-shadow: 0 2px 6px rgba(239, 68, 68, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  transform: translate(-50%, -50%);
}

.ball::before {
  content: '';
  position: absolute;
  width: 28px;
  height: 28px;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
}

.ball.moving {
  transition: none;
}

.ball.target {
  box-shadow: 0 0 0 2px rgba(251, 191, 36, 1), 0 0 8px rgba(251, 191, 36, 0.8);
}

.ball.selected {
  background: linear-gradient(135deg, #3B82F6 0%, #2563EB 100%);
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.8), 0 0 8px rgba(59, 130, 246, 0.6);
}

.ball.correct {
  background: linear-gradient(135deg, #10B981 0%, #059669 100%);
  box-shadow: 0 0 0 2px rgba(16, 185, 129, 1), 0 0 8px rgba(16, 185, 129, 0.8);
}

.ball.wrong {
  background: linear-gradient(135deg, #6B7280 0%, #4B5563 100%);
  box-shadow: 0 0 0 2px rgba(107, 114, 128, 0.8), 0 0 8px rgba(107, 114, 128, 0.6);
}

.ball-number {
  font-size: 10px;
  font-weight: 800;
  color: #FFFFFF;
}

/* 目标球标记圈 - 不再需要，使用 ball.target 的 box-shadow */
.target-ring {
  display: none;
}

.bottom-hint {
  margin-top: 20rpx;
  padding: 16rpx 40rpx;
  background: rgba(245, 158, 11, 0.1);
  border-radius: 999rpx;
}

.hint-text {
  font-size: 28rpx;
  color: #92400E;
  font-weight: 600;
}

.btn-confirm {
  margin-top: 24rpx;
  width: 100%;
  max-width: 500rpx;
  background: linear-gradient(135deg, #F59E0B 0%, #D97706 100%);
  border: none;
  border-radius: 24rpx;
  padding: 28rpx;
  box-shadow: 0 10px 30px rgba(245, 158, 11, 0.3);
}

.btn-quit {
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