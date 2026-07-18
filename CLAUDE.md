# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

前额叶训练小程序 - 微信小程序认知训练游戏集合，使用 uni-app + Vue 3 + TypeScript + Pinia 开发。

## Build & Development Commands

```bash
# 安装依赖
npm install

# 开发模式 - 微信小程序（在微信开发者工具中预览）
npm run dev:mp-weixin

# 构建 - 微信小程序
npm run build:mp-weixin

# 开发模式 - H5
npm run dev:h5

# 构建 - H5
npm run build:h5
```

**微信小程序开发流程：**
1. 运行 `npm run dev:mp-weixin`
2. 用微信开发者工具打开 `dist/dev/mp-weixin` 目录
3. 修改 `src/manifest.json` 中的 `mp-weixin.appid` 为实际 AppID

## Tech Stack

- **Framework**: uni-app (Vue 3) + TypeScript
- **State Management**: Pinia
- **Build Tool**: Vite 5
- **Styling**: uni.scss 全局变量 + scoped CSS
- **Path Alias**: `@/` → `src/`

## Architecture

### 页面路由 (pages.json)

| 路径 | 类型 | 导航方式 |
|------|------|---------|
| `pages/index/index` | TabBar 页面 | `uni.switchTab` |
| `pages/profile/profile` | TabBar 页面 | `uni.switchTab` |
| `pages/games/[type]/[type]` | 游戏页面 | `uni.navigateTo` |
| `pages/result/result` | 结果页面 | `uni.navigateTo` |

### 状态管理 (Pinia Stores)

**`useGameStore`** (`stores/game.ts`):
- 管理当前游戏状态：`currentGame`, `currentDifficulty`, `isPlaying`, `lastResult`
- `startGame(gameType, difficulty)` - 开始游戏
- `endGame(result)` - 结束游戏并保存结果

**`useUserStore`** (`stores/user.ts`):
- 用户数据：`openid`, `nickname`, `totalScore`, `totalPlayTime`, `level`, `checkInDays`
- 积分/段位计算逻辑

### 游戏类型

| 类型 | 路径 | 功能 |
|------|------|------|
| `schulte` | `pages/games/schulte/schulte` | 舒尔特方格 - 视觉搜索 |
| `stroop` | `pages/games/stroop/stroop` | Stroop 色词测试 - 冲动抑制 |
| `gonogo` | `pages/games/gonogo/gonogo` | Go/No-Go 数字抑制 - 冲动控制 |
| `memory-reverse` | `pages/games/memory-reverse/memory-reverse` | 数字倒背 - 工作记忆 |

### 难度系统

所有游戏支持 4 个难度等级：
- `easy`: 入门
- `normal`: 标准
- `hard`: 高阶
- `extreme`: 极限

每个游戏页面内部定义各自的难度配置（如舒尔特的方格尺寸、Go/No-Go 的轮数等）。

### 游戏开发模式

游戏页面统一遵循以下结构：

```
1. 难度选择阶段 (v-if="!isPlaying")
   - 难度列表选择
   - 开始按钮
   - 游戏规则说明

2. 游戏进行阶段 (v-else)
   - 状态栏：得分、进度、错误数
   - 游戏主区域
   - 退出按钮

3. 结束流程
   - 调用 gameStore.startGame(gameType, difficulty)
   - 游戏逻辑...
   - 调用 gameStore.endGame({ score, time, errors, details })
   - 调用 userStore.addScore/addPlayTime
   - uni.navigateTo('/pages/result/result')
```

### 工具函数 (`utils/games.ts`)

- `shuffleArray<T>()` - Fisher-Yates 洗牌
- `generateSchulteGrid(gridSize)` - 生成舒尔特方格
- `calculateSchulteScore(gridSize, time, errors)` - 计算分数
- `formatTime(seconds)` - 格式化时间 (MM:SS)
- `SCHULTE_DIFFICULTY_CONFIG` - 舒尔特难度配置

### 样式约定

- 全局样式变量在 `uni.scss` 和 `App.vue`
- 主题色：`#4A90E2` (primary), `#50C878` (success), `#FF6B6B` (warning)
- 单位：使用 `rpx` 响应式单位
- 圆角：`16rpx` ~ `24rpx`
- 卡片背景：`#fff`, 页面背景：`#F5F7FA`

## Key Patterns

### 路由跳转

```typescript
// 进入游戏
uni.navigateTo({ url: `/pages/games/${type}/${type}` })

// 返回首页
uni.switchTab({ url: '/pages/index/index' })

// 返回上一页（结果页"再来一局"）
uni.navigateBack()
```

### 震动反馈

```typescript
// 轻震动（正确操作）
uni.vibrateShort({ type: 'light' })

// 中等震动（错误操作）
uni.vibrateShort({ type: 'medium' })
```

### 计时器管理

游戏页面需要在 `onUnmounted` 中清理计时器：

```typescript
let timer: ReturnType<typeof setInterval> | null = null

onUnmounted(() => {
  if (timer) clearInterval(timer)
})
```

## Backend Integration

- 使用腾讯云开发（云函数）
- 云函数目录：`cloudfunctions/`（待实现）
- `manifest.json` 中已配置 `cloudfunctionRoot`

## Configuration Files

- `pages.json` - 页面路由、TabBar、全局样式
- `manifest.json` - 应用配置、微信 AppID、云函数路径
- `vite.config.ts` - Vite 配置、路径别名
- `tsconfig.json` - TypeScript 配置

## Future Development

根据 `要求.md`，后续可扩展：
- N-Back 记忆训练
- 河内塔逻辑游戏
- 呼吸冥想
- 排行榜、成就系统
- 好友 PK、分享海报
