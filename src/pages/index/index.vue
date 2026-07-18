<template>
  <view class="container">
    <!-- 主内容区域 -->
    <view class="main-content">
      <!-- 欢迎卡片 -->
      <view class="welcome-card">
        <view class="welcome-bg"></view>
        <view class="welcome-content">
          <view class="user-info">
            <image class="avatar" :src="userStore.avatarUrl || '/static/images/default-avatar.png'" mode="aspectFill" />
            <view class="user-text">
              <text class="greeting">{{ getGreeting() }}</text>
              <text class="nickname">{{ userStore.nickname || '训练者' }}</text>
            </view>
          </view>
          <view class="level-badge">
            <view class="icon-star"></view>
            <text class="level-text">{{ userStore.level }}</text>
          </view>
        </view>
      </view>

      <!-- 数据统计 -->
      <view class="stats-grid">
        <view class="stat-card">
          <view class="stat-icon-wrap blue">
            <view class="icon-clock"></view>
          </view>
          <text class="stat-value">{{ userStore.totalPlayTime }}</text>
          <text class="stat-label">训练分钟</text>
        </view>
        <view class="stat-card">
          <view class="stat-icon-wrap purple">
            <view class="icon-trophy"></view>
          </view>
          <text class="stat-value">{{ userStore.totalScore }}</text>
          <text class="stat-label">总积分</text>
        </view>
        <view class="stat-card">
          <view class="stat-icon-wrap orange">
            <view class="icon-calendar"></view>
          </view>
          <text class="stat-value">{{ userStore.checkInDays }}</text>
          <text class="stat-label">打卡天数</text>
        </view>
      </view>

      <!-- 今日打卡 -->
      <view class="checkin-card">
        <view class="checkin-header">
          <view class="checkin-title-wrap">
            <text class="checkin-title">今日打卡</text>
            <text class="checkin-sub">{{ userStore.isCheckedInToday ? '已完成' : '开始今日训练' }}</text>
          </view>
          <view class="checkin-status" :class="{ done: userStore.isCheckedInToday }">
            <view v-if="userStore.isCheckedInToday" class="icon-check-white"></view>
            <text class="status-text">{{ userStore.isCheckedInToday ? '已打卡' : '未打卡' }}</text>
          </view>
        </view>

        <!-- 训练进度 -->
        <view class="training-progress">
          <view class="progress-bar">
            <view class="progress-fill" :style="{ width: trainingProgress + '%' }"></view>
          </view>
          <text class="progress-label">今日训练：{{ userStore.todayTrainings.length }}/{{ trainingPlan.length }} 项</text>
        </view>

        <!-- 预设训练方案 -->
        <view class="plan-list">
          <view
            v-for="(plan, index) in trainingPlans"
            :key="plan.id"
            class="plan-item"
            :class="{ active: currentPlan?.id === plan.id }"
            @click="selectPlan(plan)"
          >
            <view class="plan-icon" :class="plan.iconClass">
              <view :class="plan.icon"></view>
            </view>
            <view class="plan-info">
              <text class="plan-name">{{ plan.name }}</text>
              <text class="plan-desc">{{ plan.desc }}</text>
            </view>
            <view v-if="currentPlan?.id === plan.id" class="plan-check">
              <view class="icon-check"></view>
            </view>
          </view>
        </view>

        <!-- 开始训练按钮 -->
        <button class="btn-start-training" @click="startTraining">
          <text class="btn-text">{{ userStore.isCheckedInToday ? '继续训练' : '开始训练' }}</text>
        </button>
      </view>

      <!-- 训练项目 -->
      <view class="section">
        <view class="section-header">
          <text class="section-title">训练项目</text>
        </view>

        <!-- 专注训练 -->
        <view class="category-section">
          <view class="category-header">
            <view class="category-icon focus">
              <view class="icon-target"></view>
            </view>
            <view class="category-info">
              <text class="category-title">专注训练</text>
              <text class="category-desc">提升视觉搜索与注意力</text>
            </view>
          </view>
          <view class="game-cards">
            <view class="game-card" @click="goGame('schulte')">
              <view class="game-visual schulte">
                <view class="mini-grid">
                  <text v-for="i in 9" :key="i" class="mini-cell">{{ i }}</text>
                </view>
              </view>
              <view class="game-info">
                <text class="game-name">舒尔特方格</text>
                <text class="game-desc">视觉搜索训练</text>
              </view>
              <view class="game-arrow">
                <view class="icon-arrow"></view>
              </view>
            </view>
          </view>
        </view>

        <!-- 冲动抑制 -->
        <view class="category-section">
          <view class="category-header">
            <view class="category-icon inhibit">
              <view class="icon-stop"></view>
            </view>
            <view class="category-info">
              <text class="category-title">冲动抑制</text>
              <text class="category-desc">克制本能冲动</text>
            </view>
          </view>
          <view class="game-cards">
            <view class="game-card" @click="goGame('stroop')">
              <view class="game-visual stroop">
                <text class="stroop-demo" style="color: #FBBF24;">红</text>
              </view>
              <view class="game-info">
                <text class="game-name">色词测试</text>
                <text class="game-desc">Stroop效应训练</text>
              </view>
              <view class="game-arrow">
                <view class="icon-arrow"></view>
              </view>
            </view>
            <view class="game-card" @click="goGame('gonogo')">
              <view class="game-visual gonogo">
                <text class="gonogo-demo">3</text>
                <view class="gonogo-x"></view>
              </view>
              <view class="game-info">
                <text class="game-name">Go/No-Go</text>
                <text class="game-desc">即时冲动刹车</text>
              </view>
              <view class="game-arrow">
                <view class="icon-arrow"></view>
              </view>
            </view>
          </view>
        </view>

        <!-- 工作记忆 -->
        <view class="category-section">
          <view class="category-header">
            <view class="category-icon memory">
              <view class="icon-brain"></view>
            </view>
            <view class="category-info">
              <text class="category-title">工作记忆</text>
              <text class="category-desc">强化短时记忆能力</text>
            </view>
          </view>
          <view class="game-cards">
            <view class="game-card" @click="goGame('memory-reverse')">
              <view class="game-visual memory">
                <text class="memory-demo">1→2→3</text>
                <text class="memory-arrow">↓</text>
                <text class="memory-result">3→2→1</text>
              </view>
              <view class="game-info">
                <text class="game-name">数字倒背</text>
                <text class="game-desc">逆向记忆训练</text>
              </view>
              <view class="game-arrow">
                <view class="icon-arrow"></view>
              </view>
            </view>
            <view class="game-card" @click="goGame('ball-position')">
              <view class="game-visual ball">
                <view class="ball-mini-demo">
                  <view class="mini-ball"></view>
                  <view class="mini-ball"></view>
                  <view class="mini-ball"></view>
                </view>
              </view>
              <view class="game-info">
                <text class="game-name">球位置记忆</text>
                <text class="game-desc">空间记忆训练</text>
              </view>
              <view class="game-arrow">
                <view class="icon-arrow"></view>
              </view>
            </view>
            <view class="game-card" @click="goGame('ball-track')">
              <view class="game-visual track">
                <view class="track-demo">
                  <view class="track-ball target"></view>
                  <view class="track-ball"></view>
                </view>
              </view>
              <view class="game-info">
                <text class="game-name">球位置追踪</text>
                <text class="game-desc">动态追踪训练</text>
              </view>
              <view class="game-arrow">
                <view class="icon-arrow"></view>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 底部安全区 -->
      <view class="safe-bottom"></view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useUserStore } from '@/stores/user'
import { useGameStore } from '@/stores/game'

const userStore = useUserStore()
const gameStore = useGameStore()

// 问候语
const getGreeting = () => {
  const hour = new Date().getHours()
  if (hour < 6) return '夜深了'
  if (hour < 9) return '早上好'
  if (hour < 12) return '上午好'
  if (hour < 14) return '中午好'
  if (hour < 18) return '下午好'
  if (hour < 22) return '晚上好'
  return '夜深了'
}

// 训练方案
interface TrainingPlan {
  id: string
  name: string
  desc: string
  icon: string
  iconClass: string
  games: string[]
}

const trainingPlans: TrainingPlan[] = [
  { id: 'quick', name: '快速训练', desc: '5分钟 · 2个项目', icon: 'icon-flash', iconClass: 'yellow', games: ['schulte', 'stroop'] },
  { id: 'standard', name: '标准训练', desc: '10分钟 · 4个项目', icon: 'icon-target', iconClass: 'blue', games: ['schulte', 'stroop', 'gonogo', 'memory-reverse'] },
  { id: 'deep', name: '深度训练', desc: '15分钟 · 全部项目', icon: 'icon-brain', iconClass: 'purple', games: ['schulte', 'stroop', 'gonogo', 'memory-reverse', 'ball-position', 'ball-track'] }
]

const currentPlan = ref<TrainingPlan>(trainingPlans[1])

// 当前训练计划的游戏列表
const trainingPlan = computed(() => currentPlan.value?.games || [])

// 训练进度
const trainingProgress = computed(() => {
  if (trainingPlan.value.length === 0) return 0
  const completed = userStore.todayTrainings.filter(t => trainingPlan.value.includes(t)).length
  return (completed / trainingPlan.value.length) * 100
})

const selectPlan = (plan: TrainingPlan) => {
  currentPlan.value = plan
}

// 开始训练
const startTraining = () => {
  const games = trainingPlan.value

  // 开启训练流程
  gameStore.startTraining(games as any[])

  // 找到下一个未完成的游戏
  const nextGame = games.find(g => !userStore.todayTrainings.includes(g))

  if (nextGame) {
    goGame(nextGame)
  } else {
    // 全部完成，打卡
    gameStore.endTraining()
    userStore.checkIn()
    uni.showToast({ title: '今日训练已完成！', icon: 'success' })
  }
}

const goGame = (type: string) => {
  uni.navigateTo({
    url: `/pages/games/${type}/${type}`
  })
}
</script>

<style scoped>
.container {
  min-height: 100vh;
  background: linear-gradient(180deg, #F9FAFB 0%, #F3F4F6 100%);
}

/* 图标样式 - 使用CSS绘制 */
.icon-fire {
  width: 24rpx;
  height: 28rpx;
  background: linear-gradient(180deg, #FF6B6B 0%, #F59E0B 100%);
  clip-path: polygon(50% 0%, 100% 100%, 0% 100%);
}

.icon-star {
  width: 20rpx;
  height: 20rpx;
  background: #FBBF24;
  clip-path: polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%);
}

.icon-clock {
  width: 24rpx;
  height: 24rpx;
  border: 3rpx solid #FFFFFF;
  border-radius: 50%;
  position: relative;
}

.icon-clock::after {
  content: '';
  position: absolute;
  width: 2rpx;
  height: 10rpx;
  background: #FFFFFF;
  left: 50%;
  top: 4rpx;
  transform: translateX(-50%);
}

.icon-clock::before {
  content: '';
  position: absolute;
  width: 8rpx;
  height: 2rpx;
  background: #FFFFFF;
  left: 4rpx;
  top: 50%;
  transform: translateY(-50%);
}

.icon-trophy {
  width: 24rpx;
  height: 24rpx;
  background: #FFFFFF;
  border-radius: 4rpx 4rpx 0 0;
  position: relative;
}

.icon-trophy::after {
  content: '';
  position: absolute;
  width: 8rpx;
  height: 6rpx;
  background: #FFFFFF;
  left: 50%;
  bottom: -6rpx;
  transform: translateX(-50%);
}

.icon-calendar {
  width: 22rpx;
  height: 24rpx;
  background: #FFFFFF;
  border-radius: 4rpx;
  position: relative;
}

.icon-calendar::before {
  content: '';
  position: absolute;
  width: 100%;
  height: 6rpx;
  background: rgba(0,0,0,0.2);
  top: 0;
  border-radius: 4rpx 4rpx 0 0;
}

.icon-check {
  width: 16rpx;
  height: 12rpx;
  border-left: 3rpx solid #FFFFFF;
  border-bottom: 3rpx solid #FFFFFF;
  transform: rotate(-45deg);
}

.icon-target {
  width: 24rpx;
  height: 24rpx;
  border: 3rpx solid #FFFFFF;
  border-radius: 50%;
  position: relative;
}

.icon-target::after {
  content: '';
  position: absolute;
  width: 10rpx;
  height: 10rpx;
  background: #FFFFFF;
  border-radius: 50%;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
}

.icon-stop {
  width: 20rpx;
  height: 20rpx;
  background: #FFFFFF;
  border-radius: 50%;
}

.icon-brain {
  width: 24rpx;
  height: 24rpx;
  background: #FFFFFF;
  border-radius: 40% 40% 50% 50%;
}

.icon-arrow {
  width: 12rpx;
  height: 12rpx;
  border-right: 3rpx solid #6366F1;
  border-bottom: 3rpx solid #6366F1;
  transform: rotate(-45deg);
}

/* 自定义导航栏 */
.custom-navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  background: linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%);
}

.navbar-content {
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 32rpx;
}

.navbar-title {
  font-size: 36rpx;
  font-weight: 700;
  color: #FFFFFF;
  letter-spacing: 2rpx;
}

.navbar-stats {
  display: flex;
  align-items: center;
}

.stat-badge {
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.2);
  padding: 8rpx 20rpx;
  border-radius: 999rpx;
}

.stat-badge .icon-fire {
  margin-right: 8rpx;
}

.stat-num {
  font-size: 26rpx;
  font-weight: 600;
  color: #FFFFFF;
}

/* 主内容 */
.main-content {
  padding: 0 24rpx;
  padding-top: 100rpx;
  padding-bottom: 140rpx;
}

/* 欢迎卡片 */
.welcome-card {
  position: relative;
  margin-bottom: 24rpx;
  border-radius: 28rpx;
  overflow: hidden;
  box-shadow: 0 20px 40px -15px rgba(99, 102, 241, 0.3);
}

.welcome-bg {
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, #6366F1 0%, #8B5CF6 50%, #A855F7 100%);
}

.welcome-content {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 36rpx 32rpx;
}

.user-info {
  display: flex;
  align-items: center;
}

.avatar {
  width: 88rpx;
  height: 88rpx;
  border-radius: 50%;
  border: 4rpx solid rgba(255, 255, 255, 0.3);
  margin-right: 24rpx;
}

.user-text {
  display: flex;
  flex-direction: column;
}

.greeting {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 4rpx;
}

.nickname {
  font-size: 34rpx;
  font-weight: 700;
  color: #FFFFFF;
}

.level-badge {
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  padding: 12rpx 24rpx;
  border-radius: 999rpx;
}

.level-badge .icon-star {
  margin-right: 8rpx;
}

.level-text {
  font-size: 26rpx;
  font-weight: 600;
  color: #FFFFFF;
}

/* 数据统计 */
.stats-grid {
  display: flex;
  gap: 16rpx;
  margin-bottom: 32rpx;
}

.stat-card {
  flex: 1;
  background: #FFFFFF;
  border-radius: 24rpx;
  padding: 28rpx 16rpx;
  text-align: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.stat-icon-wrap {
  width: 56rpx;
  height: 56rpx;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 12rpx;
}

.stat-icon-wrap.blue {
  background: linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%);
}

.stat-icon-wrap.purple {
  background: linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%);
}

.stat-icon-wrap.orange {
  background: linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%);
}

.stat-value {
  display: block;
  font-size: 40rpx;
  font-weight: 800;
  color: #1F2937;
  margin-bottom: 4rpx;
}

.stat-label {
  font-size: 22rpx;
  color: #9CA3AF;
}

/* 区块 */
.section {
  margin-bottom: 32rpx;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20rpx;
  padding: 0 8rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #1F2937;
}

.progress-badge {
  background: linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%);
  padding: 8rpx 20rpx;
  border-radius: 999rpx;
}

.progress-text {
  font-size: 24rpx;
  font-weight: 600;
  color: #FFFFFF;
}

/* 分类区块 */
.category-section {
  margin-bottom: 24rpx;
}

.category-header {
  display: flex;
  align-items: center;
  margin-bottom: 16rpx;
  padding: 0 8rpx;
}

.category-icon {
  width: 52rpx;
  height: 52rpx;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16rpx;
}

.category-icon.focus {
  background: linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%);
}

.category-icon.inhibit {
  background: linear-gradient(135deg, #EF4444 0%, #F87171 100%);
}

.category-icon.memory {
  background: linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%);
}

.category-info {
  flex: 1;
}

.category-title {
  display: block;
  font-size: 28rpx;
  font-weight: 700;
  color: #1F2937;
}

.category-desc {
  font-size: 22rpx;
  color: #9CA3AF;
}

/* 游戏卡片 */
.game-cards {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.game-card {
  display: flex;
  align-items: center;
  background: #FFFFFF;
  border-radius: 24rpx;
  padding: 24rpx;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
}

.game-card:active {
  transform: scale(0.98);
  box-shadow: 0 8px 20px rgba(99, 102, 241, 0.15);
}

.game-visual {
  width: 80rpx;
  height: 80rpx;
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 20rpx;
  flex-shrink: 0;
}

.game-visual.schulte {
  background: linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%);
}

.game-visual.stroop {
  background: linear-gradient(135deg, #EF4444 0%, #F87171 100%);
}

.game-visual.gonogo {
  background: linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%);
  position: relative;
}

.game-visual.memory {
  background: linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%);
  flex-direction: column;
  height: auto;
  padding: 12rpx;
}

.game-visual.ball {
  background: linear-gradient(135deg, #10B981 0%, #34D399 100%);
}

.ball-mini-demo {
  display: flex;
  gap: 8rpx;
}

.mini-ball {
  width: 20rpx;
  height: 20rpx;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 50%;
}

.game-visual.track {
  background: linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%);
}

.track-demo {
  position: relative;
  width: 60rpx;
  height: 40rpx;
}

.track-ball {
  width: 20rpx;
  height: 20rpx;
  background: rgba(255, 255, 255, 0.7);
  border-radius: 50%;
  position: absolute;
}

.track-ball:first-child {
  left: 0;
  top: 10rpx;
}

.track-ball:last-child {
  right: 0;
  top: 10rpx;
}

.track-ball.target {
  background: #EF4444;
  box-shadow: 0 0 0 4rpx rgba(239, 68, 68, 0.3);
}

.mini-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 4rpx;
}

.mini-cell {
  width: 20rpx;
  height: 20rpx;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 4rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12rpx;
  color: #FFFFFF;
  font-weight: 700;
}

.stroop-demo {
  font-size: 48rpx;
  font-weight: 800;
  text-shadow: 0 2rpx 4rpx rgba(0, 0, 0, 0.1);
}

.gonogo-demo {
  font-size: 36rpx;
  font-weight: 800;
  color: #FFFFFF;
}

.gonogo-x {
  position: absolute;
  width: 40rpx;
  height: 4rpx;
  background: #FFFFFF;
  transform: rotate(45deg);
}

.gonogo-x::after {
  content: '';
  position: absolute;
  width: 40rpx;
  height: 4rpx;
  background: #FFFFFF;
  transform: rotate(90deg);
}

.memory-demo {
  font-size: 16rpx;
  color: rgba(255, 255, 255, 0.9);
  font-weight: 600;
}

.memory-arrow {
  font-size: 14rpx;
  color: rgba(255, 255, 255, 0.7);
}

.memory-result {
  font-size: 16rpx;
  color: #FFFFFF;
  font-weight: 600;
}

.game-info {
  flex: 1;
}

.game-name {
  display: block;
  font-size: 30rpx;
  font-weight: 700;
  color: #1F2937;
  margin-bottom: 4rpx;
}

.game-desc {
  font-size: 24rpx;
  color: #9CA3AF;
}

.game-arrow {
  width: 48rpx;
  height: 48rpx;
  background: #F3F4F6;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 任务列表 */
.task-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.task-item {
  display: flex;
  align-items: center;
  background: #FFFFFF;
  border-radius: 20rpx;
  padding: 24rpx;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  animation: slideUp 0.4s ease-out forwards;
  opacity: 0;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20rpx);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.task-item.completed {
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.05) 0%, rgba(52, 211, 153, 0.1) 100%);
}

.task-check {
  width: 44rpx;
  height: 44rpx;
  border-radius: 50%;
  border: 3rpx solid #D1D5DB;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 20rpx;
  flex-shrink: 0;
}

.task-check.checked {
  background: linear-gradient(135deg, #10B981 0%, #34D399 100%);
  border-color: transparent;
}

.task-content {
  flex: 1;
}

.task-name {
  display: block;
  font-size: 28rpx;
  font-weight: 600;
  color: #1F2937;
  margin-bottom: 4rpx;
}

.task-reward {
  font-size: 24rpx;
  color: #F59E0B;
  font-weight: 500;
}

.task-done {
  background: linear-gradient(135deg, #10B981 0%, #34D399 100%);
  padding: 8rpx 20rpx;
  border-radius: 999rpx;
}

.done-text {
  font-size: 22rpx;
  font-weight: 600;
  color: #FFFFFF;
}

/* 今日打卡卡片 */
.checkin-card {
  background: #FFFFFF;
  border-radius: 28rpx;
  padding: 32rpx;
  margin-bottom: 32rpx;
  box-shadow: 0 8px 24px rgba(99, 102, 241, 0.1);
}

.checkin-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24rpx;
}

.checkin-title-wrap {
  display: flex;
  flex-direction: column;
}

.checkin-title {
  font-size: 34rpx;
  font-weight: 700;
  color: #1F2937;
  margin-bottom: 4rpx;
}

.checkin-sub {
  font-size: 24rpx;
  color: #9CA3AF;
}

.checkin-status {
  display: flex;
  align-items: center;
  background: #FEE2E2;
  padding: 12rpx 24rpx;
  border-radius: 999rpx;
}

.checkin-status.done {
  background: linear-gradient(135deg, #10B981 0%, #34D399 100%);
}

.icon-check-white {
  width: 16rpx;
  height: 12rpx;
  border-left: 3rpx solid #FFFFFF;
  border-bottom: 3rpx solid #FFFFFF;
  transform: rotate(-45deg);
  margin-right: 8rpx;
}

.status-text {
  font-size: 24rpx;
  font-weight: 600;
  color: #EF4444;
}

.checkin-status.done .status-text {
  color: #FFFFFF;
}

/* 训练进度 */
.training-progress {
  margin-bottom: 24rpx;
}

.progress-bar {
  height: 12rpx;
  background: #E5E7EB;
  border-radius: 999rpx;
  overflow: hidden;
  margin-bottom: 12rpx;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #6366F1 0%, #8B5CF6 100%);
  border-radius: 999rpx;
  transition: width 0.3s ease;
}

.progress-label {
  font-size: 24rpx;
  color: #6B7280;
}

/* 训练方案列表 */
.plan-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  margin-bottom: 24rpx;
}

.plan-item {
  display: flex;
  align-items: center;
  background: #F9FAFB;
  border-radius: 20rpx;
  padding: 20rpx 24rpx;
  border: 3rpx solid transparent;
  transition: all 0.3s ease;
}

.plan-item.active {
  background: linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(139, 92, 246, 0.1) 100%);
  border-color: #6366F1;
}

.plan-icon {
  width: 48rpx;
  height: 48rpx;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16rpx;
}

.plan-icon.yellow {
  background: linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%);
}

.plan-icon.blue {
  background: linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%);
}

.plan-icon.purple {
  background: linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%);
}

.icon-flash {
  width: 16rpx;
  height: 24rpx;
  background: #FFFFFF;
  clip-path: polygon(50% 0%, 100% 50%, 60% 50%, 100% 100%, 0% 60%, 40% 60%, 0% 20%);
}

.plan-info {
  flex: 1;
}

.plan-name {
  display: block;
  font-size: 28rpx;
  font-weight: 600;
  color: #1F2937;
  margin-bottom: 4rpx;
}

.plan-desc {
  font-size: 22rpx;
  color: #9CA3AF;
}

.plan-check {
  width: 36rpx;
  height: 36rpx;
  background: linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.plan-check .icon-check {
  width: 14rpx;
  height: 10rpx;
  border-width: 2rpx;
}

/* 开始训练按钮 */
.btn-start-training {
  width: 100%;
  background: linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%);
  border: none;
  border-radius: 20rpx;
  padding: 24rpx;
  box-shadow: 0 10px 30px rgba(99, 102, 241, 0.3);
  line-height: 1;
}

.btn-start-training:active {
  transform: scale(0.98);
}

.btn-start-training .btn-text {
  font-size: 30rpx;
  font-weight: 700;
  color: #FFFFFF;
}

/* 底部安全区 */
.safe-bottom {
  height: 40rpx;
}
</style>