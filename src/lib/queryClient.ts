import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'
import { expireSession } from '@/lib/sessionExpiry'
import { ApiRequestError } from '@/services/api'
import { isUnavailable } from '@/utils/errorKind'

const handleError = (error: Error) => {
  if (error instanceof ApiRequestError && error.sessionExpired) expireSession(queryClient)
}

export const queryClient: QueryClient = new QueryClient({
  queryCache: new QueryCache({ onError: handleError }),
  mutationCache: new MutationCache({ onError: handleError }),
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => failureCount < 1 && isUnavailable(error),
    },
    mutations: {
      retry: false,
    },
  },
})
