import { Suspense } from 'react'
import { Navigate, Outlet } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Spinner } from '@/components/ui/Spinner'
import { session } from '@/lib/session'

export function GuestOnly() {
  return session.getToken() ? <Navigate to="/home" replace /> : <Outlet />
}

export function AuthOnly() {
  const { t } = useTranslation()
  if (!session.getToken()) return <Navigate to="/login" replace />

  const loading = (
    <main className="flex min-h-dvh items-center justify-center">
      <Spinner size="lg" label={t('common.loading')} />
    </main>
  )
  return (
    <Suspense fallback={loading}>
      <Outlet />
    </Suspense>
  )
}
