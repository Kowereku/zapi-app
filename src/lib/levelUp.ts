import type { LessonCompleteResponse } from '@/services/api'

export type LevelUp = {
  level: number
  rank: number | null
}

export const levelUpFrom = (
  result: Pick<LessonCompleteResponse, 'level_before' | 'level_after' | 'rank'>,
  levelAtStart?: number | null,
): LevelUp | null => {
  const before = Math.min(result.level_before, levelAtStart ?? result.level_before)
  return result.level_after > before ? { level: result.level_after, rank: result.rank } : null
}
