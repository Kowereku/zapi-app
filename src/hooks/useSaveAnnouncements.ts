import { useRef } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useBadges } from '@/hooks/useBadges'
import { levelUpFrom, type LevelUp } from '@/lib/levelUp'
import { getBadges, type Badge, type LessonCompleteResponse, type User } from '@/services/api'

const earnedCodes = (badges: Badge[]) =>
  new Set(badges.filter((badge) => badge.awarded_at).map((badge) => badge.code))

export function useSaveAnnouncements() {
  const queryClient = useQueryClient()
  useBadges()
  const earnedBefore = useRef<Set<string> | null>(null)
  const levelBefore = useRef<number | null>(null)
  const attempts = useRef(0)

  const beforeSave = () => {
    attempts.current += 1
    const cached = queryClient.getQueryData<Badge[]>(['badges'])
    if (!earnedBefore.current && cached) earnedBefore.current = earnedCodes(cached)
    levelBefore.current ??= queryClient.getQueryData<User>(['currentUser'])?.level ?? null
  }

  const toAnnounce = async (fromResponse: Badge[]): Promise<Badge[]> => {
    const before = earnedBefore.current
    if (attempts.current <= 1 || !before) return fromResponse
    try {
      const after = await queryClient.fetchQuery({
        queryKey: ['badges'],
        queryFn: getBadges,
        staleTime: 0,
      })
      const missed = after.filter((badge) => badge.awarded_at && !before.has(badge.code))
      return [...new Map([...fromResponse, ...missed].map((badge) => [badge.code, badge])).values()]
    } catch {
      return fromResponse
    }
  }

  const toLevelUp = (result: LessonCompleteResponse): LevelUp | null =>
    levelUpFrom(result, attempts.current > 1 ? levelBefore.current : null)

  return { beforeSave, toAnnounce, toLevelUp }
}
