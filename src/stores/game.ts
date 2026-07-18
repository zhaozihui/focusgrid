import { defineStore } from 'pinia'
import { ref } from 'vue'

export type GameType = 'schulte' | 'stroop' | 'gonogo' | 'memory-reverse' | 'ball-position' | 'ball-track'
export type Difficulty = 'easy' | 'normal' | 'hard' | 'extreme'

export interface GameResult {
  gameType: GameType
  difficulty: Difficulty
  score: number
  time: number
  errors: number
  details: Record<string, any>
  createTime: Date
}

export const useGameStore = defineStore('game', () => {
  const currentGame = ref<GameType | null>(null)
  const currentDifficulty = ref<Difficulty>('normal')
  const isPlaying = ref(false)
  const lastResult = ref<GameResult | null>(null)
  const isInTraining = ref(false)
  const trainingPlan = ref<GameType[]>([]) // 当前训练计划

  const startGame = (gameType: GameType, difficulty: Difficulty) => {
    currentGame.value = gameType
    currentDifficulty.value = difficulty
    isPlaying.value = true
  }

  const endGame = (result: Omit<GameResult, 'gameType' | 'difficulty' | 'createTime'>) => {
    isPlaying.value = false
    lastResult.value = {
      ...result,
      gameType: currentGame.value!,
      difficulty: currentDifficulty.value,
      createTime: new Date()
    }
  }

  const startTraining = (games: GameType[]) => {
    isInTraining.value = true
    trainingPlan.value = games
  }

  const endTraining = () => {
    isInTraining.value = false
    trainingPlan.value = []
  }

  // 获取下一个训练项目
  const getNextGame = (completedGames: GameType[]): GameType | null => {
    const next = trainingPlan.value.find(g => !completedGames.includes(g))
    return next || null
  }

  return {
    currentGame,
    currentDifficulty,
    isPlaying,
    lastResult,
    isInTraining,
    trainingPlan,
    startGame,
    endGame,
    startTraining,
    endTraining,
    getNextGame
  }
})