<template>
  <view class="container">
    <!-- 用户信息卡片 -->
    <view class="user-card">
      <image class="avatar" :src="userStore.avatarUrl || '/static/images/default-avatar.png'" mode="aspectFill" />
      <view class="user-info">
        <text class="nickname">{{ userStore.nickname || '点击登录' }}</text>
        <view class="level-badge">
          <text class="level-text">{{ userStore.level }}</text>
        </view>
      </view>
    </view>

    <!-- 统计数据 -->
    <view class="stats-card">
      <view class="stat-row">
        <view class="stat-block">
          <text class="stat-number">{{ userStore.totalScore }}</text>
          <text class="stat-label">总积分</text>
        </view>
        <view class="stat-block">
          <text class="stat-number">{{ userStore.totalPlayTime }}</text>
          <text class="stat-label">训练时长(分)</text>
        </view>
        <view class="stat-block">
          <text class="stat-number">{{ userStore.checkInDays }}</text>
          <text class="stat-label">打卡天数</text>
        </view>
      </view>
    </view>

    <!-- 功能列表 -->
    <view class="menu-list">
      <view class="menu-item" @click="goPage('records')">
        <text class="menu-icon">📊</text>
        <text class="menu-text">训练记录</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @click="goPage('rank')">
        <text class="menu-icon">🏆</text>
        <text class="menu-text">排行榜</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @click="goPage('achievements')">
        <text class="menu-icon">🎖️</text>
        <text class="menu-text">成就徽章</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @click="goPage('settings')">
        <text class="menu-icon">⚙️</text>
        <text class="menu-text">设置</text>
        <text class="menu-arrow">›</text>
      </view>
    </view>

    <!-- 关于 -->
    <view class="about-section">
      <text class="about-text">专注力训练 v1.0.0</text>
      <text class="about-text">训练你的前额叶</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

const goPage = (page: string) => {
  // TODO: 实现页面跳转
  uni.showToast({
    title: '功能开发中',
    icon: 'none'
  })
}
</script>

<style scoped>
.container {
  padding: 30rpx;
  padding-bottom: 120rpx;
}

.user-card {
  display: flex;
  align-items: center;
  background: linear-gradient(135deg, #4A90E2 0%, #357ABD 100%);
  border-radius: 24rpx;
  padding: 40rpx;
  margin-bottom: 30rpx;
}

.avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 60rpx;
  border: 4rpx solid rgba(255, 255, 255, 0.3);
  margin-right: 30rpx;
}

.user-info {
  flex: 1;
}

.nickname {
  display: block;
  font-size: 36rpx;
  font-weight: bold;
  color: #fff;
  margin-bottom: 16rpx;
}

.level-badge {
  display: inline-block;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 20rpx;
  padding: 8rpx 24rpx;
}

.level-text {
  font-size: 24rpx;
  color: #fff;
}

.stats-card {
  background: #fff;
  border-radius: 24rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;
}

.stat-row {
  display: flex;
}

.stat-block {
  flex: 1;
  text-align: center;
}

.stat-number {
  display: block;
  font-size: 40rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 8rpx;
}

.stat-label {
  font-size: 24rpx;
  color: #666;
}

.menu-list {
  background: #fff;
  border-radius: 24rpx;
  overflow: hidden;
  margin-bottom: 30rpx;
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 30rpx;
  border-bottom: 1rpx solid #F5F5F5;
}

.menu-item:last-child {
  border-bottom: none;
}

.menu-item:active {
  background: #F5F7FA;
}

.menu-icon {
  font-size: 36rpx;
  margin-right: 20rpx;
}

.menu-text {
  flex: 1;
  font-size: 30rpx;
  color: #333;
}

.menu-arrow {
  font-size: 32rpx;
  color: #ccc;
}

.about-section {
  text-align: center;
  padding: 40rpx;
}

.about-text {
  display: block;
  font-size: 24rpx;
  color: #999;
  margin-bottom: 8rpx;
}
</style>
