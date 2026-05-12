'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import type { UserRole } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  User,
  Lock,
  ShieldCheck,
  CreditCard,
  UtensilsCrossed,
  DoorOpen,
  Scale,
  AlertCircle,
} from 'lucide-react'

const perfilOptions: { value: UserRole; label: string; icon: React.ReactNode }[] = [
  { value: 'administrador', label: 'Administrador', icon: <ShieldCheck className="h-4 w-4" /> },
  { value: 'caixa', label: 'Caixa', icon: <CreditCard className="h-4 w-4" /> },
  { value: 'garcom', label: 'Garçom', icon: <UtensilsCrossed className="h-4 w-4" /> },
  { value: 'porteiro', label: 'Porteiro', icon: <DoorOpen className="h-4 w-4" /> },
  { value: 'balanca', label: 'Balança', icon: <Scale className="h-4 w-4" /> },
]

export function LoginForm() {
  const router = useRouter()
  const { login } = useAuth()
  const [codigo, setCodigo] = useState('')
  const [senha, setSenha] = useState('')
  const [perfil, setPerfil] = useState<UserRole | ''>('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!codigo || !senha || !perfil) {
      setError('Preencha todos os campos')
      return
    }

    setIsLoading(true)

    // Simular delay de rede
    await new Promise((resolve) => setTimeout(resolve, 500))

    const result = login(codigo, senha, perfil)

    if (result.success) {
      // Redirecionar baseado no perfil
      const routes: Record<UserRole, string> = {
        administrador: '/admin',
        caixa: '/caixa',
        garcom: '/garcom',
        porteiro: '/porteiro',
        balanca: '/balanca',
      }
      router.push(routes[perfil])
    } else {
      setError(result.message)
    }

    setIsLoading(false)
  }

  return (
    <Card className="w-full max-w-md border-border/50 shadow-xl">
      <CardHeader className="space-y-1 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
          <UtensilsCrossed className="h-8 w-8 text-primary" />
        </div>
        <CardTitle className="text-2xl font-bold">Churrascaria Sistema</CardTitle>
        <CardDescription>Entre com suas credenciais para acessar o sistema</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="codigo">Código do Usuário</Label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="codigo"
                type="text"
                placeholder="Ex: ADM001"
                value={codigo}
                onChange={(e) => setCodigo(e.target.value.toUpperCase())}
                className="pl-10"
                autoComplete="username"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="senha">Senha</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="senha"
                type="password"
                placeholder="Digite sua senha"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                className="pl-10"
                autoComplete="current-password"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="perfil">Tipo de Perfil</Label>
            <Select value={perfil} onValueChange={(value) => setPerfil(value as UserRole)}>
              <SelectTrigger id="perfil" className="w-full">
                <SelectValue placeholder="Selecione o perfil" />
              </SelectTrigger>
              <SelectContent>
                {perfilOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    <div className="flex items-center gap-2">
                      {option.icon}
                      <span>{option.label}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
            {isLoading ? 'Entrando...' : 'Entrar'}
          </Button>

          <div className="mt-4 rounded-lg border border-dashed border-border p-3 text-xs text-muted-foreground">
            <p className="font-medium">Usuários de teste:</p>
            <ul className="mt-1 space-y-0.5">
              <li>ADM001 / 123456 - Administrador</li>
              <li>CX001 / 123456 - Caixa</li>
              <li>GC001 / 123456 - Garçom</li>
              <li>PT001 / 123456 - Porteiro</li>
              <li>BL001 / 123456 - Balança</li>
            </ul>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
