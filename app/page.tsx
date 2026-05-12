'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import { LoginForm } from '@/components/login-form'
import { useTheme } from '@/contexts/theme-context'
import { Button } from '@/components/ui/button'
import { Moon, Sun } from 'lucide-react'

export default function HomePage() {
  const router = useRouter()
  const { isAuthenticated, user } = useAuth()
  const { theme, toggleTheme } = useTheme()

  useEffect(() => {
    if (isAuthenticated && user) {
      const routes = {
        administrador: '/admin',
        caixa: '/caixa',
        garcom: '/garcom',
        porteiro: '/porteiro',
        balanca: '/balanca',
      }
      router.push(routes[user.perfil])
    }
  }, [isAuthenticated, user, router])

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center p-4">
      {/* Theme toggle */}
      <div className="absolute right-4 top-4">
        <Button variant="outline" size="icon" onClick={toggleTheme}>
          {theme === 'light' ? (
            <Moon className="h-4 w-4" />
          ) : (
            <Sun className="h-4 w-4" />
          )}
          <span className="sr-only">Alternar tema</span>
        </Button>
      </div>

      {/* Background pattern */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />

      <LoginForm />
      
      <p className="mt-8 text-center text-sm text-muted-foreground">
        Sistema de Gestão para Churrascaria e Buffet por Quilo
      </p>
    </main>
  )
}
