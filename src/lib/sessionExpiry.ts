import type { QueryClient } from '@tanstack/react-query'
import { session } from '@/lib/session'
import { router } from '@/router'

export function expireSession(queryClient: QueryClient) {
  if (router.state.location.pathname === '/login') return
  session.clear()
  queryClient.clear()
  router.navigate('/login?expired=1', { replace: true })
}
