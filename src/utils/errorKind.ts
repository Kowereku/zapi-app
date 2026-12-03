import { ApiRequestError } from '@/services/api'

export type ErrorKind = 'timeout' | 'network' | 'server' | 'client' | 'unknown'

export function errorKind(error: unknown): ErrorKind {
  if (error instanceof DOMException && ['TimeoutError', 'AbortError'].includes(error.name)) {
    return 'timeout'
  }
  if (error instanceof TypeError) return 'network'
  if (error instanceof ApiRequestError) return error.status >= 500 ? 'server' : 'client'
  return 'unknown'
}

export const isUnavailable = (error: unknown) =>
  ['timeout', 'network', 'server'].includes(errorKind(error))
