import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useUserStore = defineStore('user', () => {
  const openid = ref('')
  const nickname = ref('')
  const avatarUrl = ref('')
  const totalScore = ref(0)
  const totalPlayTime = ref(0)
  const level = ref('新手')
  const checkInDays = ref(0)
  const lastCheckInDate = ref('')

  // 今日训练状态
  const todayTrainings = ref<string[]>([])
  const todayScore = ref(0)

  // 是否已打卡
  const isCheckedInToday = computed(() => {
    const today = new Date().toDateString()
    return lastCheckInDate.value === today
  })

  const setUserInfo = (info: {
    openid?: string
    nickname?: string
    avatarUrl?: string
    level?: string
  }) => {
    if (info.openid) openid.value = info.openid
    if (info.nickname) nickname.value = info.nickname
    if (info.avatarUrl) avatarUrl.value = info.avatarUrl
    if (info.level) level.value = info.level
  }

  const addPlayTime = (time: number) => {
    totalPlayTime.value += time
  }

  const addScore = (score: number) => {
    totalScore.value += score
    todayScore.value += score
    updateLevel()
  }

  const updateLevel = () => {
    const score = totalScore.value
    if (score >= 10000) level.value = '大师'
    else if (score >= 5000) level.value = '专家'
    else if (score >= 2000) level.value = '高手'
    else if (score >= 500) level.value = '进阶'
    else level.value = '新手'
  }

  const checkIn = () => {
    const today = new Date().toDateString()
    if (lastCheckInDate.value !== today) {
      checkInDays.value++
      lastCheckInDate.value = today
    }
  }

  // 添加今日训练记录
  const addTodayTraining = (gameType: string) => {
    if (!todayTrainings.value.includes(gameType)) {
      todayTrainings.value.push(gameType)
    }
  }

  // 重置今日数据（新的一天）
  const resetTodayData = () => {
    const today = new Date().toDateString()
    if (lastCheckInDate.value !== today) {
      todayTrainings.value = []
      todayScore.value = 0
    }
  }

  return {
    openid,
    nickname,
    avatarUrl,
    totalScore,
    totalPlayTime,
    level,
    checkInDays,
    lastCheckInDate,
    isCheckedInToday,
    todayTrainings,
    todayScore,
    setUserInfo,
    addPlayTime,
    addScore,
    checkIn,
    addTodayTraining,
    resetTodayData
  }
})