'use client'

import { useRouter, usePathname } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import { useTheme } from '@/contexts/theme-context'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import {
  LayoutDashboard,
  Users,
  Receipt,
  FileText,
  ClipboardList,
  Calendar,
  Phone,
  CheckSquare,
  Settings,
  LogOut,
  Moon,
  Sun,
  DollarSign,
  FileSpreadsheet,
  Scale,
  UtensilsCrossed,
  DoorOpen,
  CreditCard,
  ShieldCheck,
  History,
} from 'lucide-react'
import type { UserRole } from '@/lib/types'

interface NavItem {
  label: string
  href: string
  icon: React.ReactNode
  roles: UserRole[]
}

const navItems: NavItem[] = [
  {
    label: 'Dashboard',
    href: '/admin',
    icon: <LayoutDashboard className="h-5 w-5" />,
    roles: ['administrador'],
  },
  {
    label: 'Vendas',
    href: '/admin/vendas',
    icon: <DollarSign className="h-5 w-5" />,
    roles: ['administrador'],
  },
  {
    label: 'Comandas',
    href: '/admin/comandas',
    icon: <Receipt className="h-5 w-5" />,
    roles: ['administrador'],
  },
  {
    label: 'Cardápio',
    href: '/admin/cardapio',
    icon: <UtensilsCrossed className="h-5 w-5" />,
    roles: ['administrador'],
  },
  {
    label: 'Usuários',
    href: '/admin/usuarios',
    icon: <Users className="h-5 w-5" />,
    roles: ['administrador'],
  },
  {
    label: 'Auditoria',
    href: '/admin/auditoria',
    icon: <History className="h-5 w-5" />,
    roles: ['administrador'],
  },
  {
    label: 'Relatórios',
    href: '/admin/relatorios',
    icon: <FileSpreadsheet className="h-5 w-5" />,
    roles: ['administrador'],
  },
  {
    label: 'Financeiro',
    href: '/admin/financeiro',
    icon: <FileText className="h-5 w-5" />,
    roles: ['administrador'],
  },
  {
    label: 'Agenda',
    href: '/admin/agenda',
    icon: <Phone className="h-5 w-5" />,
    roles: ['administrador'],
  },
  {
    label: 'Calendário',
    href: '/admin/calendario',
    icon: <Calendar className="h-5 w-5" />,
    roles: ['administrador'],
  },
  {
    label: 'Tarefas',
    href: '/admin/tarefas',
    icon: <CheckSquare className="h-5 w-5" />,
    roles: ['administrador'],
  },
  {
    label: 'Operação de Caixa',
    href: '/caixa',
    icon: <CreditCard className="h-5 w-5" />,
    roles: ['caixa'],
  },
  {
    label: 'Pedidos',
    href: '/garcom',
    icon: <ClipboardList className="h-5 w-5" />,
    roles: ['garcom'],
  },
  {
    label: 'Balança',
    href: '/balanca',
    icon: <Scale className="h-5 w-5" />,
    roles: ['balanca'],
  },
  {
    label: 'Conferência',
    href: '/porteiro',
    icon: <DoorOpen className="h-5 w-5" />,
    roles: ['porteiro'],
  },
]

const perfilIcons: Record<UserRole, React.ReactNode> = {
  administrador: <ShieldCheck className="h-4 w-4" />,
  caixa: <CreditCard className="h-4 w-4" />,
  garcom: <UtensilsCrossed className="h-4 w-4" />,
  porteiro: <DoorOpen className="h-4 w-4" />,
  balanca: <Scale className="h-4 w-4" />,
}

const perfilLabels: Record<UserRole, string> = {
  administrador: 'Administrador',
  caixa: 'Caixa',
  garcom: 'Garçom',
  porteiro: 'Porteiro',
  balanca: 'Balança',
}

export function AppSidebar() {
  const router = useRouter()
  const pathname = usePathname()
  const { user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()

  if (!user) return null

  const filteredNavItems = navItems.filter((item) => item.roles.includes(user.perfil))

  const handleLogout = () => {
    logout()
    router.push('/')
  }

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col bg-sidebar text-sidebar-foreground">
      {/* Logo */}
      <div className="flex h-16 items-center gap-3 px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sidebar-primary">
          <UtensilsCrossed className="h-5 w-5 text-sidebar-primary-foreground" />
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-semibold">Churrascaria</span>
          <span className="text-xs text-sidebar-foreground/60">Sistema POS</span>
        </div>
      </div>

      <Separator className="bg-sidebar-border" />

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto p-4">
        {filteredNavItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
          return (
            <Button
              key={item.href}
              variant="ghost"
              className={cn(
                'w-full justify-start gap-3 text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                isActive && 'bg-sidebar-accent text-sidebar-accent-foreground'
              )}
              onClick={() => router.push(item.href)}
            >
              {item.icon}
              {item.label}
            </Button>
          )
        })}
      </nav>

      <Separator className="bg-sidebar-border" />

      {/* User section */}
      <div className="p-4">
        <div className="mb-3 flex items-center gap-3 rounded-lg bg-sidebar-accent/50 p-3">
          <Avatar className="h-10 w-10">
            <AvatarFallback className="bg-sidebar-primary text-sidebar-primary-foreground">
              {user.nome.split(' ').map((n) => n[0]).join('').slice(0, 2)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 overflow-hidden">
            <p className="truncate text-sm font-medium">{user.nome}</p>
            <div className="flex items-center gap-1 text-xs text-sidebar-foreground/60">
              {perfilIcons[user.perfil]}
              <span>{perfilLabels[user.perfil]}</span>
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="flex-1 text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            onClick={toggleTheme}
          >
            {theme === 'light' ? (
              <Moon className="h-4 w-4" />
            ) : (
              <Sun className="h-4 w-4" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="flex-1 text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            onClick={() => router.push('/admin/configuracoes')}
          >
            <Settings className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="flex-1 text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </aside>
  )
}
