/**
 * 舒尔特方格工具函数
 */

/**
 * Fisher-Yates 洗牌算法
 */
export function shuffleArray<T>(array: T[]): T[] {
  const result = [...array]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

/**
 * 生成舒尔特方格数据
 * @param gridSize 方格尺寸 (3=3x3, 4=4x4, etc.)
 */
export function generateSchulteGrid(gridSize: number): number[][] {
  const totalNumbers = gridSize * gridSize
  const numbers = Array.from({ length: totalNumbers }, (_, i) => i + 1)
  const shuffled = shuffleArray(numbers)

  const grid: number[][] = []
  for (let i = 0; i < gridSize; i++) {
    grid.push(shuffled.slice(i * gridSize, (i + 1) * gridSize))
  }

  return grid
}

/**
 * 难度配置映射
 */
export const SCHULTE_DIFFICULTY_CONFIG = {
  easy: { gridSize: 3, name: '入门' },
  normal: { gridSize: 4, name: '标准' },
  hard: { gridSize: 5, name: '高阶' },
  extreme: { gridSize: 6, name: '极限' }
} as const

/**
 * 计算舒尔特成绩
 */
export function calculateSchulteScore(
  gridSize: number,
  timeInSeconds: number,
  errors: number
): number {
  const baseTime = gridSize * gridSize * 2 // 基准时间：每格2秒
  const timeBonus = Math.max(0, baseTime - timeInSeconds) * 10
  const errorPenalty = errors * 50
  const difficultyBonus = gridSize * 100

  return Math.max(0, difficultyBonus + timeBonus - errorPenalty)
}

/**
 * 格式化时间 (秒 -> MM:SS)
 */
export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}