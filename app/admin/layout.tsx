'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import { AppSidebar } from '@/components/app-sidebar'

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const { user, isAuthenticated } = useAuth()

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/')
      return
    }
    if (user?.perfil !== 'administrador') {
      router.push('/')
    }
  }, [isAuthenticated, user, router])

  if (!isAuthenticated || user?.perfil !== 'administrador') {
    return null
  }

  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      <main className="ml-64 flex-1 overflow-auto">
        {children}
      </main>
    </div>
  )
}
