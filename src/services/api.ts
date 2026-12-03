import { session } from '@/lib/session'
import i18n from '@/locale'

const API_URL = import.meta.env.VITE_API_URL.replace(/\/$/, '')

export type Track = 'data_science' | 'linux' | 'backend'

export type User = {
  id: number
  username: string
  email: string
  total_xp: number
  streak_days: number
  best_streak: number
  level: number
  level_xp: number
  next_level_xp: number
  track: Track | null
  is_admin: boolean
  created_at: string
}

export type Token = {
  access_token: string
  token_type: string
}

export type CourseListItem = {
  id: number
  name: string
  description: string | null
  icon_url: string | null
  track: Track | null
  modules_count: number
  lessons_count: number
}

export type Lesson = {
  id: number
  module_id: number
  title: string
  xp_reward: number
  is_quiz: boolean
}

export type Module = {
  id: number
  course_id: number
  title: string
  order_index: number
  lessons: Lesson[]
}

export type CourseDetail = {
  id: number
  name: string
  description: string | null
  icon_url: string | null
  language: string
  modules: Module[]
}

export type Exercise = {
  id: number
  lesson_id: number
  type:
    | 'multiple_choice'
    | 'code'
    | 'fill_in_blank'
    | 'true_false'
    | 'block_assembly'
    | 'matching'
    | 'chat'
  content: string
  code_snippet: string | null
  correct_answer: string
  options: string[] | [string, string][] | null
}

export type LessonDetail = {
  id: number
  module_id: number
  title: string
  xp_reward: number
  is_quiz: boolean
  exercises: Exercise[]
}

export type CompletedLesson = {
  lesson_id: number
  course_id: number
}

export type Progress = {
  completed_lessons: CompletedLesson[]
}

export type BadgeFamily =
  'courses' | 'streak' | 'flawless_lesson' | 'perfect_quiz' | 'own_code' | 'level'

export type Badge = {
  code: string
  family: BadgeFamily
  goal: number
  progress: number
  awarded_at: string | null
}

export type LessonCompleteResponse = {
  user_id: number
  lesson_id: number
  xp_earned: number
  total_xp: number
  is_first_completion: boolean
  mistakes_made: number
  completed_at: string
  course_completed: { course_id: number; course_name: string; bonus_xp: number } | null
  streak_days: number
  new_badges: Badge[]
  level_before: number
  level_after: number
  rank: number | null
}

export type LeaderboardEntry = {
  position: number
  username: string
  level: number
  total_xp: number
  is_me: boolean
}

export type Leaderboard = {
  top: LeaderboardEntry[]
  me: LeaderboardEntry | null
}

export type NextLesson = {
  id: number
  title: string
  module_title: string
}

export type ProfileCourse = {
  course: CourseListItem
  completed_lessons: number
  completed: boolean
  next_lesson: NextLesson | null
}

export type Profile = {
  user: User
  stats: {
    total_xp: number
    streak_days: number
    courses_completed: number
    badges_earned: number
  }
  latest_badge: Badge | null
  next_badge: Badge | null
  courses: ProfileCourse[]
  suggested_course: CourseListItem | null
}

export type ChatMessage = {
  role: 'assistant' | 'user'
  content: string
}

export type ExerciseChatRead = {
  passed: boolean
  reply: string
}

export type ExerciseCheckRead = {
  passed: boolean
}

export type UserProgressUpdate = {
  status?: string | null
  last_position?: unknown
}

export type UserProgress = {
  user_id: number
  lesson_id: number
  status: string
  last_position?: unknown
  completed_at: string | null
  mistakes_made: number
  updated_at: string
}

export class ApiRequestError extends Error {
  status: number
  sessionExpired: boolean

  constructor(message: string, status: number, sessionExpired = false) {
    super(message)
    this.status = status
    this.sessionExpired = sessionExpired
  }
}

const expiredSessionResponses = new WeakSet<Response>()

const publicEndpoints = ['/api/auth/login', '/api/auth/register']

const buildApiRequestError = async (response: Response) => {
  const data = await response.json().catch(() => null)
  const detail = Array.isArray(data?.detail) ? data.detail[0]?.msg : data?.detail
  return new ApiRequestError(
    typeof detail === 'string' && detail
      ? detail
      : `API error: ${response.status} ${response.statusText}`,
    response.status,
    expiredSessionResponses.has(response),
  )
}

const REQUEST_TIMEOUT_MS = 15_000
const AI_TIMEOUT_MS = 90_000

const apiFetch = async (
  endpoint: string,
  options: RequestInit = {},
  timeoutMs: number = REQUEST_TIMEOUT_MS,
) => {
  const token = session.getToken()

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    signal: options.signal ?? AbortSignal.timeout(timeoutMs),
    headers: {
      'Content-Type': 'application/json',
      'Accept-Language': i18n.language,
      'X-Timezone': Intl.DateTimeFormat().resolvedOptions().timeZone,
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  })

  if (
    response.status === 401 &&
    !publicEndpoints.includes(endpoint) &&
    session.getToken() === token
  ) {
    expiredSessionResponses.add(response)
  }

  return response
}

export const login = async (body: {
  username_or_email: string
  password: string
}): Promise<Token> => {
  const response = await apiFetch('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(body),
  })
  if (!response.ok) throw await buildApiRequestError(response)
  return response.json()
}

export const register = async (body: {
  username: string
  email: string
  password: string
}): Promise<User> => {
  const response = await apiFetch('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(body),
  })
  if (!response.ok) throw await buildApiRequestError(response)
  return response.json()
}

export const forgotPassword = async (body: { email: string }): Promise<void> => {
  const response = await apiFetch('/api/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify(body),
  })
  if (!response.ok) throw await buildApiRequestError(response)
}

export const resetPassword = async (body: { token: string; password: string }): Promise<void> => {
  const response = await apiFetch('/api/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify(body),
  })
  if (!response.ok) throw await buildApiRequestError(response)
}

export const getCurrentUser = async (): Promise<User> => {
  const response = await apiFetch('/api/auth/me')
  if (!response.ok) throw await buildApiRequestError(response)
  return response.json()
}

export const updateTrack = async (track: Track): Promise<User> => {
  const response = await apiFetch('/api/users/me/track', {
    method: 'PUT',
    body: JSON.stringify({ track }),
  })
  if (!response.ok) throw await buildApiRequestError(response)
  return response.json()
}

export const getCourses = async (): Promise<CourseListItem[]> => {
  const response = await apiFetch('/api/courses')
  if (!response.ok) throw await buildApiRequestError(response)
  return response.json()
}

export const getCourse = async (course_id: number): Promise<CourseDetail> => {
  const response = await apiFetch(`/api/courses/${course_id}`)
  if (!response.ok) throw await buildApiRequestError(response)
  return response.json()
}

export const getLesson = async (lesson_id: number): Promise<LessonDetail> => {
  const response = await apiFetch(`/api/lessons/${lesson_id}`)
  if (!response.ok) throw await buildApiRequestError(response)
  return response.json()
}

export const getProfile = async (): Promise<Profile> => {
  const response = await apiFetch('/api/users/me/profile')
  if (!response.ok) throw await buildApiRequestError(response)
  return response.json()
}

export const getBadges = async (): Promise<Badge[]> => {
  const response = await apiFetch('/api/users/me/badges')
  if (!response.ok) throw await buildApiRequestError(response)
  return response.json()
}

export const getLeaderboard = async (): Promise<Leaderboard> => {
  const response = await apiFetch('/api/leaderboard')
  if (!response.ok) throw await buildApiRequestError(response)
  return response.json()
}

export const getProgress = async (): Promise<Progress> => {
  const response = await apiFetch('/api/progress')
  if (!response.ok) throw await buildApiRequestError(response)
  return response.json()
}

export const completeLesson = async ({
  lesson_id,
  mistakes_made,
  code_exercise_ids = [],
}: {
  lesson_id: number
  mistakes_made: number
  code_exercise_ids?: number[]
}): Promise<LessonCompleteResponse> => {
  const response = await apiFetch(`/api/lessons/${lesson_id}/complete`, {
    method: 'POST',
    body: JSON.stringify({ mistakes_made, code_exercise_ids }),
  })
  if (!response.ok) throw await buildApiRequestError(response)
  return response.json()
}

export const chatExercise = async ({
  exercise_id,
  messages,
  locale,
}: {
  exercise_id: number
  messages: ChatMessage[]
  locale: string
}): Promise<ExerciseChatRead> => {
  const response = await apiFetch(
    `/api/exercises/${exercise_id}/chat`,
    { method: 'POST', body: JSON.stringify({ messages, locale }) },
    AI_TIMEOUT_MS,
  )
  if (!response.ok) throw await buildApiRequestError(response)
  return response.json()
}

export const checkExercise = async ({
  exercise_id,
  answer,
}: {
  exercise_id: number
  answer: string
}): Promise<ExerciseCheckRead> => {
  const response = await apiFetch(
    `/api/exercises/${exercise_id}/check`,
    { method: 'POST', body: JSON.stringify({ answer }) },
    AI_TIMEOUT_MS,
  )
  if (!response.ok) throw await buildApiRequestError(response)
  return response.json()
}

export const warmUpAi = async (): Promise<void> => {
  const response = await apiFetch('/api/ai/warmup', { method: 'POST' }, AI_TIMEOUT_MS)
  if (!response.ok) throw await buildApiRequestError(response)
}

export const saveUserLessonProgress = async (
  lesson_id: number,
  body: UserProgressUpdate,
): Promise<UserProgress> => {
  const response = await apiFetch(`/api/progress/users/me/lessons/${lesson_id}/progress`, {
    method: 'PUT',
    body: JSON.stringify(body),
  })
  if (!response.ok) throw await buildApiRequestError(response)
  return response.json()
}

export const getUserLessonProgress = async (lesson_id: number): Promise<UserProgress> => {
  const response = await apiFetch(`/api/progress/users/me/lessons/${lesson_id}/progress`)
  if (!response.ok) throw await buildApiRequestError(response)
  return response.json()
}

export const saveProgress = saveUserLessonProgress
