import type { TFunction } from 'i18next'
import { Flame, GraduationCap, Keyboard, Star, Target, Trophy, type LucideIcon } from 'lucide-react'
import type { Badge, BadgeFamily } from '@/services/api'

export const familyIcon: Record<BadgeFamily, LucideIcon> = {
  courses: GraduationCap,
  streak: Flame,
  flawless_lesson: Target,
  perfect_quiz: Trophy,
  own_code: Keyboard,
  level: Star,
}

const singleBadgeFamilies: BadgeFamily[] = ['flawless_lesson', 'perfect_quiz']

export const badgeTitle = (badge: Badge, t: TFunction) => {
  const family = t(`badges.families.${badge.family}.name`)
  return singleBadgeFamilies.includes(badge.family)
    ? family
    : `${family} · ${t(`badges.items.${badge.code}.title`)}`
}

export const formatBadgeDate = (iso: string, language: string) =>
  new Intl.DateTimeFormat(language, { day: 'numeric', month: 'short', year: 'numeric' }).format(
    new Date(iso),
  )
