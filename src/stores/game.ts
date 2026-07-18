import { defineStore } from 'pinia'
import { ref } from 'vue'

export type GameType = 'schulte' | 'stroop' | 'gonogo' | 'memory-reverse'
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

  return {
    currentGame,
    currentDifficulty,
    isPlaying,
    lastResult,
    startGame,
    endGame
  }
})