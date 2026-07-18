<template>
  <view class="container">
    <!-- 顶部问候 -->
    <view class="header">
      <view class="greeting">
        <text class="hello">你好，</text>
        <text class="nickname">{{ userStore.nickname || '训练者' }}</text>
      </view>
      <view class="stats-row">
        <view class="stat-item">
          <text class="stat-value">{{ userStore.totalPlayTime }}</text>
          <text class="stat-label">训练时长(分)</text>
        </view>
        <view class="stat-item">
          <text class="stat-value">{{ userStore.checkInDays }}</text>
          <text class="stat-label">连续打卡</text>
        </view>
        <view class="stat-item">
          <text class="stat-value">{{ userStore.level }}</text>
          <text class="stat-label">段位</text>
        </view>
      </view>
    </view>

    <!-- 每日任务 -->
    <view class="daily-tasks">
      <view class="section-header">
        <text class="section-title">每日任务</text>
        <text class="progress">{{ completedTasks }}/{{ totalTasks }}</text>
      </view>
      <view class="task-list">
        <view v-for="task in tasks" :key="task.id" class="task-item" :class="{ completed: task.completed }">
          <view class="task-icon">{{ task.completed ? '✓' : '○' }}</view>
          <text class="task-text">{{ task.name }}</text>
          <text class="task-reward">+{{ task.reward }}积分</text>
        </view>
      </view>
    </view>

    <!-- 游戏分类 -->
    <view class="game-categories">
      <view class="section-header">
        <text class="section-title">训练项目</text>
      </view>

      <!-- 专注训练 -->
      <view class="category">
        <view class="category-header">
          <view class="category-icon focus">🎯</view>
          <text class="category-title">专注训练</text>
        </view>
        <view class="game-list">
          <view class="game-card" @click="goGame('schulte')">
            <text class="game-name">舒尔特方格</text>
            <text class="game-desc">提升视觉搜索与专注力</text>
          </view>
        </view>
      </view>

      <!-- 抑制训练 -->
      <view class="category">
        <view class="category-header">
          <view class="category-icon inhibit">🛑</view>
          <text class="category-title">冲动抑制</text>
        </view>
        <view class="game-list">
          <view class="game-card" @click="goGame('stroop')">
            <text class="game-name">色词测试</text>
            <text class="game-desc">克制本能冲动</text>
          </view>
          <view class="game-card" @click="goGame('gonogo')">
            <text class="game-name">Go/No-Go</text>
            <text class="game-desc">即时冲动刹车</text>
          </view>
        </view>
      </view>

      <!-- 记忆训练 -->
      <view class="category">
        <view class="category-header">
          <view class="category-icon memory">🧠</view>
          <text class="category-title">工作记忆</text>
        </view>
        <view class="game-list">
          <view class="game-card" @click="goGame('memory-reverse')">
            <text class="game-name">数字倒背</text>
            <text class="game-desc">强化短时记忆</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

// 每日任务
const tasks = ref([
  { id: 1, name: '完成舒尔特训练2局', reward: 10, completed: false },
  { id: 2, name: '完成色词测试1局', reward: 10, completed: false },
  { id: 3, name: '连续打卡', reward: 20, completed: false }
])

const completedTasks = computed(() => tasks.value.filter(t => t.completed).length)
const totalTasks = computed(() => tasks.value.length)

const goGame = (type: string) => {
  uni.navigateTo({
    url: `/pages/games/${type}/${type}`
  })
}
</script>

<style scoped>
.container {
  padding: 30rpx;
  padding-bottom: 120rpx;
}

.header {
  background: linear-gradient(135deg, #4A90E2 0%, #357ABD 100%);
  border-radius: 24rpx;
  padding: 40rpx;
  color: #fff;
  margin-bottom: 30rpx;
}

.greeting {
  margin-bottom: 30rpx;
}

.hello {
  font-size: 32rpx;
  opacity: 0.9;
}

.nickname {
  font-size: 36rpx;
  font-weight: bold;
}

.stats-row {
  display: flex;
  justify-content: space-between;
}

.stat-item {
  text-align: center;
  flex: 1;
}

.stat-value {
  display: block;
  font-size: 40rpx;
  font-weight: bold;
}

.stat-label {
  font-size: 24rpx;
  opacity: 0.8;
}

.daily-tasks {
  background: #fff;
  border-radius: 24rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
}

.progress {
  font-size: 28rpx;
  color: #4A90E2;
}

.task-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.task-item {
  display: flex;
  align-items: center;
  padding: 20rpx;
  background: #F5F7FA;
  border-radius: 16rpx;
}

.task-item.completed {
  background: #E8F5E9;
}

.task-icon {
  width: 40rpx;
  height: 40rpx;
  margin-right: 16rpx;
  font-size: 32rpx;
  color: #4A90E2;
}

.task-item.completed .task-icon {
  color: #50C878;
}

.task-text {
  flex: 1;
  font-size: 28rpx;
  color: #333;
}

.task-reward {
  font-size: 24rpx;
  color: #FF9800;
}

.game-categories {
  display: flex;
  flex-direction: column;
  gap: 30rpx;
}

.category {
  background: #fff;
  border-radius: 24rpx;
  padding: 30rpx;
}

.category-header {
  display: flex;
  align-items: center;
  margin-bottom: 20rpx;
}

.category-icon {
  width: 60rpx;
  height: 60rpx;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
  margin-right: 16rpx;
}

.category-icon.focus {
  background: #E3F2FD;
}

.category-icon.inhibit {
  background: #FFEBEE;
}

.category-icon.memory {
  background: #F3E5F5;
}

.category-title {
  font-size: 30rpx;
  font-weight: bold;
  color: #333;
}

.game-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.game-card {
  background: #F5F7FA;
  border-radius: 16rpx;
  padding: 24rpx;
  display: flex;
  flex-direction: column;
}

.game-card:active {
  background: #E8EDF3;
}

.game-name {
  font-size: 30rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 8rpx;
}

.game-desc {
  font-size: 24rpx;
  color: #666;
}
</style>
