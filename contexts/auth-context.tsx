'use client'

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import type { User, UserRole } from '@/lib/types'
import { mockUsers } from '@/lib/mock-data'

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  login: (codigo: string, senha: string, perfil: UserRole) => { success: boolean; message: string }
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)

  const login = useCallback((codigo: string, senha: string, perfil: UserRole) => {
    const foundUser = mockUsers.find(
      (u) => u.codigo === codigo && u.senha === senha && u.perfil === perfil
    )

    if (!foundUser) {
      return { success: false, message: 'Código, senha ou perfil inválidos' }
    }

    if (!foundUser.ativo) {
      return { success: false, message: 'Usuário desativado. Contate o administrador.' }
    }

    setUser(foundUser)
    return { success: true, message: 'Login realizado com sucesso!' }
  }, [])

  const logout = useCallback(() => {
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
