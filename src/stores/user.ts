import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () => {
  const openid = ref('')
  const nickname = ref('')
  const avatarUrl = ref('')
  const totalScore = ref(0)
  const totalPlayTime = ref(0)
  const level = ref('新手')
  const checkInDays = ref(0)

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
    checkInDays.value++
  }

  return {
    openid,
    nickname,
    avatarUrl,
    totalScore,
    totalPlayTime,
    level,
    checkInDays,
    setUserInfo,
    addPlayTime,
    addScore,
    checkIn
  }
})