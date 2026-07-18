<template>
  <view class="container">
    <!-- 结果卡片 -->
    <view class="result-card">
      <view class="result-icon">{{ isSuccess ? '🎉' : '💪' }}</view>
      <text class="result-title">{{ isSuccess ? '训练完成！' : '继续加油！' }}</text>
      <text class="result-score">{{ result?.score || 0 }}分</text>
    </view>

    <!-- 详细数据 -->
    <view class="details-card">
      <view class="detail-row">
        <text class="detail-label">游戏类型</text>
        <text class="detail-value">{{ gameName }}</text>
      </view>
      <view class="detail-row">
        <text class="detail-label">难度</text>
        <text class="detail-value">{{ difficultyName }}</text>
      </view>
      <view class="detail-row">
        <text class="detail-label">用时</text>
        <text class="detail-value">{{ formatTime(result?.time || 0) }}</text>
      </view>
      <view class="detail-row">
        <text class="detail-label">错误次数</text>
        <text class="detail-value">{{ result?.errors || 0 }}次</text>
      </view>
    </view>

    <!-- 评价 -->
    <view class="comment-card">
      <text class="comment-title">训练建议</text>
      <text class="comment-text">{{ comment }}</text>
    </view>

    <!-- 操作按钮 -->
    <view class="action-buttons">
      <button class="btn-retry" @click="retry">再来一局</button>
      <button class="btn-share" @click="share">分享成绩</button>
    </view>

    <button class="btn-home" @click="goHome">返回首页</button>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '@/stores/game'
import { formatTime } from '@/utils/games'

const gameStore = useGameStore()
const result = computed(() => gameStore.lastResult)

const isSuccess = computed(() => (result.value?.score || 0) > 0)

const gameNames: Record<string, string> = {
  'schulte': '舒尔特方格',
  'stroop': '色词测试',
  'gonogo': 'Go/No-Go',
  'memory-reverse': '数字倒背'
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
  if (score >= 800) return '太棒了！你的专注力非常出色！'
  if (score >= 500) return '表现不错！继续保持！'
  if (score >= 200) return '还可以，多加练习会更好！'
  return '继续努力，相信你能做得更好！'
})

const retry = () => {
  uni.navigateBack()
}

const share = () => {
  // TODO: 实现分享功能
  uni.showToast({
    title: '分享功能开发中',
    icon: 'none'
  })
}

const goHome = () => {
  uni.switchTab({
    url: '/pages/index/index'
  })
}
</script>

<style scoped>
.container {
  padding: 30rpx;
  min-height: 100vh;
  background: #F5F7FA;
}

.result-card {
  background: linear-gradient(135deg, #4A90E2 0%, #357ABD 100%);
  border-radius: 24rpx;
  padding: 60rpx 30rpx;
  text-align: center;
  margin-bottom: 30rpx;
}

.result-icon {
  font-size: 80rpx;
  margin-bottom: 20rpx;
}

.result-title {
  display: block;
  font-size: 36rpx;
  color: #fff;
  margin-bottom: 16rpx;
}

.result-score {
  font-size: 64rpx;
  font-weight: bold;
  color: #fff;
}

.details-card {
  background: #fff;
  border-radius: 24rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #F5F5F5;
}

.detail-row:last-child {
  border-bottom: none;
}

.detail-label {
  font-size: 28rpx;
  color: #666;
}

.detail-value {
  font-size: 28rpx;
  color: #333;
  font-weight: 500;
}

.comment-card {
  background: #fff;
  border-radius: 24rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;
}

.comment-title {
  display: block;
  font-size: 30rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 16rpx;
}

.comment-text {
  font-size: 28rpx;
  color: #666;
  line-height: 1.6;
}

.action-buttons {
  display: flex;
  gap: 20rpx;
  margin-bottom: 30rpx;
}

.btn-retry {
  flex: 1;
  background: #4A90E2;
  color: #fff;
  border: none;
  border-radius: 16rpx;
  padding: 24rpx;
  font-size: 30rpx;
}

.btn-share {
  flex: 1;
  background: #50C878;
  color: #fff;
  border: none;
  border-radius: 16rpx;
  padding: 24rpx;
  font-size: 30rpx;
}

.btn-home {
  width: 100%;
  background: transparent;
  color: #4A90E2;
  border: 2rpx solid #4A90E2;
  border-radius: 16rpx;
  padding: 24rpx;
  font-size: 30rpx;
}
</style>
