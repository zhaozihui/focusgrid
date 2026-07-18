<template>
  <view class="container">
    <!-- 自定义导航栏 -->
    <view class="custom-navbar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="navbar-content">
        <view class="navbar-back" @click="goBack">
          <view class="icon-back"></view>
        </view>
        <text class="navbar-title">个人中心</text>
        <view class="navbar-right"></view>
      </view>
    </view>

    <!-- 主内容 -->
    <view class="main-content" :style="{ paddingTop: (statusBarHeight + 100) + 'px' }">
      <!-- 用户卡片 -->
      <view class="user-card">
        <view class="user-bg"></view>
        <view class="user-content">
          <view class="avatar-wrap">
            <image class="avatar" :src="userStore.avatarUrl || '/static/images/default-avatar.png'" mode="aspectFill" />
            <view class="level-ring">
              <text class="level-text">{{ userStore.level }}</text>
            </view>
          </view>
          <view class="user-info">
            <text class="nickname">{{ userStore.nickname || '点击登录' }}</text>
            <text class="user-id">ID: {{ userStore.openid || '未登录' }}</text>
          </view>
        </view>
      </view>

      <!-- 数据面板 -->
      <view class="data-panel">
        <view class="data-item">
          <text class="data-value">{{ formatNumber(userStore.totalScore) }}</text>
          <text class="data-label">总积分</text>
        </view>
        <view class="data-divider"></view>
        <view class="data-item">
          <text class="data-value">{{ userStore.totalPlayTime }}</text>
          <text class="data-label">训练分钟</text>
        </view>
        <view class="data-divider"></view>
        <view class="data-item">
          <text class="data-value">{{ userStore.checkInDays }}</text>
          <text class="data-label">打卡天数</text>
        </view>
      </view>

      <!-- 段位进度 -->
      <view class="level-progress-card">
        <view class="progress-header">
          <text class="progress-title">段位进度</text>
          <text class="progress-next">下一等级: {{ getNextLevel() }}</text>
        </view>
        <view class="progress-bar-wrap">
          <view class="progress-bar">
            <view class="progress-fill" :style="{ width: getProgressPercent() + '%' }"></view>
          </view>
          <text class="progress-text">{{ getProgressPercent() }}%</text>
        </view>
        <text class="progress-hint">还需 {{ getRemainingScore() }} 积分升级</text>
      </view>

      <!-- 功能菜单 -->
      <view class="menu-section">
        <view class="menu-card">
          <view class="menu-item" @click="goPage('records')">
            <view class="menu-icon records">
              <view class="icon-chart"></view>
            </view>
            <view class="menu-content">
              <text class="menu-title">训练记录</text>
              <text class="menu-desc">查看历史训练数据</text>
            </view>
            <view class="menu-arrow">
              <view class="icon-arrow-right"></view>
            </view>
          </view>

          <view class="menu-item" @click="goPage('rank')">
            <view class="menu-icon rank">
              <view class="icon-trophy"></view>
            </view>
            <view class="menu-content">
              <text class="menu-title">排行榜</text>
              <text class="menu-desc">与其他训练者比拼</text>
            </view>
            <view class="menu-arrow">
              <view class="icon-arrow-right"></view>
            </view>
          </view>

          <view class="menu-item" @click="goPage('achievements')">
            <view class="menu-icon achievements">
              <view class="icon-medal"></view>
            </view>
            <view class="menu-content">
              <text class="menu-title">成就徽章</text>
              <text class="menu-desc">收集专属成就</text>
            </view>
            <view class="menu-arrow">
              <view class="icon-arrow-right"></view>
            </view>
          </view>
        </view>

        <view class="menu-card">
          <view class="menu-item" @click="goPage('settings')">
            <view class="menu-icon settings">
              <view class="icon-settings"></view>
            </view>
            <view class="menu-content">
              <text class="menu-title">设置</text>
              <text class="menu-desc">应用偏好设置</text>
            </view>
            <view class="menu-arrow">
              <view class="icon-arrow-right"></view>
            </view>
          </view>

          <view class="menu-item" @click="goPage('about')">
            <view class="menu-icon about">
              <view class="icon-info"></view>
            </view>
            <view class="menu-content">
              <text class="menu-title">关于</text>
              <text class="menu-desc">版本信息</text>
            </view>
            <view class="menu-arrow">
              <view class="icon-arrow-right"></view>
            </view>
          </view>
        </view>
      </view>

      <!-- 底部信息 -->
      <view class="footer">
        <text class="footer-text">专注力训练 v1.0.0</text>
        <text class="footer-text">科学训练你的前额叶</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

// 状态栏高度
const statusBarHeight = ref(44)

onMounted(() => {
  const systemInfo = uni.getSystemInfoSync()
  statusBarHeight.value = systemInfo.statusBarHeight || 44
})

const goBack = () => {
  // TabBar页面无法返回
}

const formatNumber = (num: number) => {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + 'w'
  }
  return num.toString()
}

const getNextLevel = () => {
  const score = userStore.totalScore
  if (score >= 10000) return '传奇'
  if (score >= 5000) return '大师'
  if (score >= 2000) return '专家'
  if (score >= 500) return '高手'
  return '进阶'
}

const getProgressPercent = () => {
  const score = userStore.totalScore
  const levels = [0, 500, 2000, 5000, 10000]
  const currentLevelIndex = levels.findIndex((l, i) => score >= l && (i === levels.length - 1 || score < levels[i + 1]))

  if (currentLevelIndex >= levels.length - 1) return 100

  const currentMin = levels[currentLevelIndex]
  const nextMin = levels[currentLevelIndex + 1]
  const progress = ((score - currentMin) / (nextMin - currentMin)) * 100
  return Math.min(100, Math.round(progress))
}

const getRemainingScore = () => {
  const score = userStore.totalScore
  const levels = [500, 2000, 5000, 10000]
  const nextLevel = levels.find(l => score < l)
  return nextLevel ? nextLevel - score : 0
}

const goPage = (page: string) => {
  uni.showToast({
    title: '功能开发中',
    icon: 'none'
  })
}
</script>

<style scoped>
.container {
  min-height: 100vh;
  background: linear-gradient(180deg, #F9FAFB 0%, #F3F4F6 100%);
}

/* 图标样式 */
.icon-back {
  width: 20rpx;
  height: 20rpx;
  border-left: 4rpx solid #FFFFFF;
  border-bottom: 4rpx solid #FFFFFF;
  transform: rotate(45deg);
}

.icon-arrow-right {
  width: 16rpx;
  height: 16rpx;
  border-right: 3rpx solid #D1D5DB;
  border-bottom: 3rpx solid #D1D5DB;
  transform: rotate(-45deg);
}

.icon-chart {
  width: 24rpx;
  height: 20rpx;
  background: currentColor;
  position: relative;
}

.icon-chart::before {
  content: '';
  position: absolute;
  width: 6rpx;
  height: 12rpx;
  background: #FFFFFF;
  bottom: 0;
  left: 4rpx;
}

.icon-chart::after {
  content: '';
  position: absolute;
  width: 6rpx;
  height: 16rpx;
  background: #FFFFFF;
  bottom: 0;
  left: 12rpx;
}

.icon-trophy {
  width: 24rpx;
  height: 20rpx;
  background: currentColor;
  border-radius: 4rpx 4rpx 0 0;
  position: relative;
}

.icon-trophy::after {
  content: '';
  position: absolute;
  width: 8rpx;
  height: 6rpx;
  background: currentColor;
  left: 50%;
  bottom: -6rpx;
  transform: translateX(-50%);
}

.icon-medal {
  width: 24rpx;
  height: 24rpx;
  background: currentColor;
  border-radius: 50%;
  position: relative;
}

.icon-medal::after {
  content: '';
  position: absolute;
  width: 4rpx;
  height: 12rpx;
  background: currentColor;
  left: 50%;
  bottom: -8rpx;
  transform: translateX(-50%);
}

.icon-settings {
  width: 24rpx;
  height: 24rpx;
  border: 3rpx solid currentColor;
  border-radius: 50%;
  position: relative;
}

.icon-settings::before {
  content: '';
  position: absolute;
  width: 8rpx;
  height: 8rpx;
  background: currentColor;
  border-radius: 50%;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
}

.icon-info {
  width: 24rpx;
  height: 24rpx;
  border: 3rpx solid currentColor;
  border-radius: 50%;
  position: relative;
}

.icon-info::before {
  content: '';
  position: absolute;
  width: 4rpx;
  height: 4rpx;
  background: currentColor;
  border-radius: 50%;
  left: 50%;
  top: 6rpx;
  transform: translateX(-50%);
}

.icon-info::after {
  content: '';
  position: absolute;
  width: 4rpx;
  height: 8rpx;
  background: currentColor;
  border-radius: 2rpx;
  left: 50%;
  bottom: 6rpx;
  transform: translateX(-50%);
}

/* 自定义导航栏 */
.custom-navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  background: linear-gradient(135deg, #8B5CF6 0%, #A855F7 100%);
}

.navbar-content {
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 32rpx;
}

.navbar-back {
  width: 64rpx;
  height: 64rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.navbar-title {
  font-size: 36rpx;
  font-weight: 700;
  color: #FFFFFF;
}

.navbar-right {
  width: 64rpx;
}

/* 主内容 */
.main-content {
  padding: 0 24rpx;
  padding-bottom: 140rpx;
}

/* 用户卡片 */
.user-card {
  position: relative;
  margin-bottom: 24rpx;
  border-radius: 28rpx;
  overflow: hidden;
  box-shadow: 0 20px 40px -15px rgba(139, 92, 246, 0.3);
}

.user-bg {
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, #8B5CF6 0%, #A855F7 50%, #C084FC 100%);
}

.user-content {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 48rpx 32rpx;
}

.avatar-wrap {
  position: relative;
  margin-bottom: 20rpx;
}

.avatar {
  width: 140rpx;
  height: 140rpx;
  border-radius: 50%;
  border: 6rpx solid rgba(255, 255, 255, 0.4);
}

.level-ring {
  position: absolute;
  bottom: -8rpx;
  left: 50%;
  transform: translateX(-50%);
  background: linear-gradient(135deg, #FBBF24 0%, #F59E0B 100%);
  padding: 8rpx 24rpx;
  border-radius: 999rpx;
  border: 4rpx solid #FFFFFF;
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
}

.level-text {
  font-size: 22rpx;
  font-weight: 700;
  color: #FFFFFF;
}

.user-info {
  text-align: center;
}

.nickname {
  display: block;
  font-size: 36rpx;
  font-weight: 700;
  color: #FFFFFF;
  margin-bottom: 8rpx;
}

.user-id {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.7);
}

/* 数据面板 */
.data-panel {
  display: flex;
  background: #FFFFFF;
  border-radius: 24rpx;
  padding: 32rpx 16rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.data-item {
  flex: 1;
  text-align: center;
}

.data-value {
  display: block;
  font-size: 44rpx;
  font-weight: 800;
  color: #1F2937;
  margin-bottom: 8rpx;
}

.data-label {
  font-size: 24rpx;
  color: #9CA3AF;
}

.data-divider {
  width: 1rpx;
  background: #E5E7EB;
  margin: 0 16rpx;
}

/* 段位进度 */
.level-progress-card {
  background: #FFFFFF;
  border-radius: 24rpx;
  padding: 28rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.progress-title {
  font-size: 28rpx;
  font-weight: 700;
  color: #1F2937;
}

.progress-next {
  font-size: 24rpx;
  color: #8B5CF6;
  font-weight: 500;
}

.progress-bar-wrap {
  display: flex;
  align-items: center;
  margin-bottom: 12rpx;
}

.progress-bar {
  flex: 1;
  height: 16rpx;
  background: #F3F4F6;
  border-radius: 999rpx;
  overflow: hidden;
  margin-right: 16rpx;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #8B5CF6 0%, #A855F7 100%);
  border-radius: 999rpx;
  transition: width 0.5s ease;
}

.progress-text {
  font-size: 24rpx;
  font-weight: 600;
  color: #8B5CF6;
  min-width: 60rpx;
}

.progress-hint {
  font-size: 22rpx;
  color: #9CA3AF;
}

/* 菜单 */
.menu-section {
  margin-bottom: 24rpx;
}

.menu-card {
  background: #FFFFFF;
  border-radius: 24rpx;
  overflow: hidden;
  margin-bottom: 16rpx;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 28rpx 24rpx;
  border-bottom: 1rpx solid #F3F4F6;
}

.menu-item:last-child {
  border-bottom: none;
}

.menu-item:active {
  background: #F9FAFB;
}

.menu-icon {
  width: 52rpx;
  height: 52rpx;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 20rpx;
  color: #FFFFFF;
}

.menu-icon.records {
  background: linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%);
}

.menu-icon.rank {
  background: linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%);
}

.menu-icon.achievements {
  background: linear-gradient(135deg, #10B981 0%, #34D399 100%);
}

.menu-icon.settings {
  background: linear-gradient(135deg, #6B7280 0%, #9CA3AF 100%);
}

.menu-icon.about {
  background: linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%);
}

.menu-content {
  flex: 1;
}

.menu-title {
  display: block;
  font-size: 30rpx;
  font-weight: 600;
  color: #1F2937;
  margin-bottom: 4rpx;
}

.menu-desc {
  font-size: 24rpx;
  color: #9CA3AF;
}

.menu-arrow {
  width: 32rpx;
  height: 32rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 底部 */
.footer {
  text-align: center;
  padding: 40rpx 0;
}

.footer-text {
  display: block;
  font-size: 24rpx;
  color: #9CA3AF;
  margin-bottom: 8rpx;
}
</style>