<template>
  <view class="container">
    <!-- 返回首页按钮 -->
    <view class="back-btn" @click="goHome">
      <text class="back-icon">←</text>
    </view>

    <!-- 结果卡片 -->
    <view class="result-hero">
      <view class="hero-bg"></view>
      <view class="hero-content">
        <view class="result-icon-wrap">
          <view v-if="isSuccess" class="icon-success"></view>
          <view v-else class="icon-encourage"></view>
        </view>
        <text class="result-title">{{ isSuccess ? '训练完成' : '继续加油' }}</text>
        <text class="result-score">{{ result?.score || 0 }}</text>
        <text class="score-unit">积分</text>
      </view>
    </view>

    <!-- 详细数据 -->
    <view class="details-card">
      <view class="detail-row">
        <view class="detail-item">
          <view class="detail-icon game-type">
            <view class="icon-game"></view>
          </view>
          <text class="detail-label">游戏类型</text>
          <text class="detail-value">{{ gameName }}</text>
        </view>
        <view class="detail-divider"></view>
        <view class="detail-item">
          <view class="detail-icon difficulty">
            <view class="icon-level"></view>
          </view>
          <text class="detail-label">难度</text>
          <text class="detail-value">{{ difficultyName }}</text>
        </view>
      </view>

      <view class="detail-row">
        <view class="detail-item">
          <view class="detail-icon time">
            <view class="icon-time"></view>
          </view>
          <text class="detail-label">用时</text>
          <text class="detail-value">{{ formatTime(result?.time || 0) }}</text>
        </view>
        <view class="detail-divider"></view>
        <view class="detail-item">
          <view class="detail-icon errors">
            <view class="icon-error"></view>
          </view>
          <text class="detail-label">错误次数</text>
          <text class="detail-value">{{ result?.errors || 0 }}次</text>
        </view>
      </view>
    </view>

    <!-- 评价 -->
    <view class="comment-card">
      <view class="comment-header">
        <view class="comment-icon">
          <view class="icon-tip"></view>
        </view>
        <text class="comment-title">训练建议</text>
      </view>
      <text class="comment-text">{{ comment }}</text>
    </view>

    <!-- 操作按钮 -->
    <view class="action-buttons">
      <button v-if="isInTraining" class="btn-continue" @click="continueTraining">
        <view class="btn-icon-wrap">
          <view class="icon-arrow-right"></view>
        </view>
        <text class="btn-text">继续训练</text>
      </button>
      <template v-else>
        <button class="btn-retry" @click="retry">
          <view class="btn-icon-wrap">
            <view class="icon-retry"></view>
          </view>
          <text class="btn-text">再来一局</text>
        </button>
        <button class="btn-share" @click="share">
          <view class="btn-icon-wrap">
            <view class="icon-share"></view>
          </view>
          <text class="btn-text">分享成绩</text>
        </button>
      </template>
    </view>

    <button v-if="!isInTraining" class="btn-home" @click="goHome">
      <view class="btn-icon-wrap">
        <view class="icon-home"></view>
      </view>
      <text class="btn-text-light">返回首页</text>
    </button>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '@/stores/game'
import { useUserStore } from '@/stores/user'

const gameStore = useGameStore()
const userStore = useUserStore()
const result = computed(() => gameStore.lastResult)

const isSuccess = computed(() => (result.value?.score || 0) > 0)

// 检查是否在训练流程中
const isInTraining = computed(() => gameStore.isInTraining)

const gameNames: Record<string, string> = {
  'schulte': '舒尔特方格',
  'stroop': '色词测试',
  'gonogo': 'Go/No-Go',
  'memory-reverse': '数字倒背',
  'ball-position': '球位置记忆',
  'ball-track': '球位置追踪'
}

const difficultyNames: Record<string, string> = {
  'easy': '入门',
  'normal': '标准',
  'hard': '高阶',
  'extreme': '极限'
}

const gameName = computed(() => gameNames[result.value?.gameType || ''] || '未知')
const difficultyName = computed(() => difficultyNames[result.value?.difficulty || ''] || '未知')

const comment = computed(() => {
  const score = result.value?.score || 0
  if (score >= 800) return '太棒了！你的专注力非常出色，继续保持！'
  if (score >= 500) return '表现不错！多加练习会更上一层楼！'
  if (score >= 200) return '还可以，坚持训练会越来越好！'
  return '继续努力，相信你能做得更好！'
})

const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

const retry = () => {
  uni.navigateBack()
}

const share = () => {
  uni.showToast({
    title: '分享功能开发中',
    icon: 'none'
  })
}

// 继续训练 - 直接进入下一个项目
const continueTraining = () => {
  const nextGame = gameStore.getNextGame(userStore.todayTrainings as any[])

  if (nextGame) {
    // 有下一个项目，直接跳转
    uni.redirectTo({
      url: `/pages/games/${nextGame}/${nextGame}`
    })
  } else {
    // 全部完成，结束训练流程，返回首页打卡
    gameStore.endTraining()
    userStore.checkIn()
    uni.showToast({ title: '今日训练已完成！', icon: 'success' })
    setTimeout(() => {
      uni.switchTab({ url: '/pages/index/index' })
    }, 1500)
  }
}

const goHome = () => {
  uni.switchTab({
    url: '/pages/index/index'
  })
}
</script>

<style scoped>
.container {
  padding: 32rpx;
  padding-top: 160rpx;
  min-height: 100vh;
  background: linear-gradient(180deg, #F9FAFB 0%, #F3F4F6 100%);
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
  color: #6B7280;
  font-weight: bold;
}

/* 图标样式 */
.icon-success {
  width: 48rpx;
  height: 32rpx;
  border-left: 6rpx solid #FFFFFF;
  border-bottom: 6rpx solid #FFFFFF;
  transform: rotate(-45deg);
}

.icon-encourage {
  width: 40rpx;
  height: 40rpx;
  border: 4rpx solid #FFFFFF;
  border-radius: 50%;
  position: relative;
}

.icon-encourage::after {
  content: '';
  position: absolute;
  width: 16rpx;
  height: 4rpx;
  background: #FFFFFF;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

.icon-game {
  width: 24rpx;
  height: 24rpx;
  background: currentColor;
  border-radius: 6rpx;
}

.icon-level {
  width: 0;
  height: 0;
  border-left: 12rpx solid transparent;
  border-right: 12rpx solid transparent;
  border-bottom: 20rpx solid currentColor;
}

.icon-time {
  width: 24rpx;
  height: 24rpx;
  border: 3rpx solid currentColor;
  border-radius: 50%;
  position: relative;
}

.icon-time::after {
  content: '';
  position: absolute;
  width: 2rpx;
  height: 10rpx;
  background: currentColor;
  left: 50%;
  top: 4rpx;
  transform: translateX(-50%);
}

.icon-error {
  width: 20rpx;
  height: 20rpx;
  position: relative;
}

.icon-error::before,
.icon-error::after {
  content: '';
  position: absolute;
  width: 20rpx;
  height: 4rpx;
  background: currentColor;
  top: 50%;
  left: 0;
  transform: translateY(-50%) rotate(45deg);
}

.icon-error::after {
  transform: translateY(-50%) rotate(-45deg);
}

.icon-tip {
  width: 20rpx;
  height: 20rpx;
  border: 3rpx solid currentColor;
  border-radius: 50%;
  position: relative;
}

.icon-tip::after {
  content: '';
  position: absolute;
  width: 2rpx;
  height: 8rpx;
  background: currentColor;
  left: 50%;
  top: 4rpx;
  transform: translateX(-50%);
}

.icon-retry {
  width: 20rpx;
  height: 20rpx;
  border: 3rpx solid currentColor;
  border-radius: 50%;
  border-top-color: transparent;
  position: relative;
}

.icon-retry::after {
  content: '';
  position: absolute;
  width: 0;
  height: 0;
  border-left: 6rpx solid currentColor;
  border-top: 4rpx solid transparent;
  border-bottom: 4rpx solid transparent;
  right: -2rpx;
  top: 2rpx;
}

.icon-share {
  width: 24rpx;
  height: 20rpx;
  position: relative;
}

.icon-share::before {
  content: '';
  position: absolute;
  width: 20rpx;
  height: 16rpx;
  border: 3rpx solid currentColor;
  border-radius: 4rpx;
  bottom: 0;
  left: 0;
}

.icon-share::after {
  content: '';
  position: absolute;
  width: 8rpx;
  height: 12rpx;
  background: currentColor;
  top: 0;
  right: 0;
  clip-path: polygon(50% 0%, 100% 100%, 0% 100%);
}

.icon-home {
  width: 24rpx;
  height: 22rpx;
  position: relative;
}

.icon-home::before {
  content: '';
  position: absolute;
  width: 0;
  height: 0;
  border-left: 14rpx solid transparent;
  border-right: 14rpx solid transparent;
  border-bottom: 12rpx solid currentColor;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
}

.icon-home::after {
  content: '';
  position: absolute;
  width: 18rpx;
  height: 12rpx;
  background: currentColor;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
}

/* 结果卡片 */
.result-hero {
  position: relative;
  border-radius: 32rpx;
  overflow: hidden;
  margin-bottom: 24rpx;
  box-shadow: 0 20px 50px -15px rgba(99, 102, 241, 0.4);
}

.hero-bg {
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, #6366F1 0%, #8B5CF6 50%, #A855F7 100%);
}

.hero-content {
  position: relative;
  padding: 48rpx 32rpx;
  text-align: center;
}

.result-icon-wrap {
  width: 80rpx;
  height: 80rpx;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20rpx;
}

.result-title {
  display: block;
  font-size: 32rpx;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 16rpx;
}

.result-score {
  font-size: 80rpx;
  font-weight: 800;
  color: #FFFFFF;
}

.score-unit {
  display: block;
  font-size: 28rpx;
  color: rgba(255, 255, 255, 0.7);
  margin-top: 8rpx;
}

/* 详细数据 */
.details-card {
  background: #FFFFFF;
  border-radius: 24rpx;
  padding: 8rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.detail-row {
  display: flex;
  padding: 24rpx 16rpx;
}

.detail-row:first-child {
  border-bottom: 1rpx solid #F3F4F6;
}

.detail-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.detail-icon {
  width: 44rpx;
  height: 44rpx;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 12rpx;
}

.detail-icon.game-type {
  background: linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%);
  color: #FFFFFF;
}

.detail-icon.difficulty {
  background: linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%);
  color: #FFFFFF;
}

.detail-icon.time {
  background: linear-gradient(135deg, #10B981 0%, #34D399 100%);
  color: #FFFFFF;
}

.detail-icon.errors {
  background: linear-gradient(135deg, #EF4444 0%, #F87171 100%);
  color: #FFFFFF;
}

.detail-label {
  font-size: 24rpx;
  color: #9CA3AF;
  margin-bottom: 8rpx;
}

.detail-value {
  font-size: 30rpx;
  font-weight: 600;
  color: #1F2937;
}

.detail-divider {
  width: 1rpx;
  background: #E5E7EB;
}

/* 评价卡片 */
.comment-card {
  background: #FFFFFF;
  border-radius: 24rpx;
  padding: 28rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.comment-header {
  display: flex;
  align-items: center;
  margin-bottom: 16rpx;
}

.comment-icon {
  width: 40rpx;
  height: 40rpx;
  background: linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%);
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #FFFFFF;
  margin-right: 16rpx;
}

.comment-title {
  font-size: 28rpx;
  font-weight: 700;
  color: #1F2937;
}

.comment-text {
  font-size: 28rpx;
  color: #4B5563;
  line-height: 1.6;
}

/* 操作按钮 */
.action-buttons {
  display: flex;
  gap: 20rpx;
  margin-bottom: 20rpx;
}

.btn-retry,
.btn-share {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 20rpx;
  padding: 28rpx;
}

.btn-retry {
  background: linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%);
  box-shadow: 0 10px 30px -5px rgba(99, 102, 241, 0.3);
}

.btn-share {
  background: linear-gradient(135deg, #10B981 0%, #34D399 100%);
  box-shadow: 0 10px 30px -5px rgba(16, 185, 129, 0.3);
}

.btn-continue {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%);
  border: none;
  border-radius: 20rpx;
  padding: 28rpx;
  box-shadow: 0 10px 30px -5px rgba(99, 102, 241, 0.3);
}

.icon-arrow-right {
  width: 0;
  height: 0;
  border-top: 8rpx solid transparent;
  border-bottom: 8rpx solid transparent;
  border-left: 12rpx solid #FFFFFF;
}

.btn-icon-wrap {
  width: 36rpx;
  height: 36rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12rpx;
}

.btn-icon-wrap .icon-retry,
.btn-icon-wrap .icon-share {
  color: #FFFFFF;
}

.btn-text {
  font-size: 30rpx;
  font-weight: 600;
  color: #FFFFFF;
}

.btn-home {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #FFFFFF;
  border: 2rpx solid #E5E7EB;
  border-radius: 20rpx;
  padding: 24rpx;
}

.btn-home .icon-home {
  color: #6366F1;
}

.btn-text-light {
  font-size: 30rpx;
  font-weight: 600;
  color: #6366F1;
}
</style>