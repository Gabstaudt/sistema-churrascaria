'use client'

import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { ComandaStatus } from '@/lib/types'

interface ComandaStatusBadgeProps {
  status: ComandaStatus
  className?: string
}

const statusConfig: Record<ComandaStatus, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  aberta: { label: 'Aberta', variant: 'default' },
  paga: { label: 'Paga', variant: 'secondary' },
  pendente: { label: 'Pendente', variant: 'outline' },
  bloqueada: { label: 'Bloqueada', variant: 'destructive' },
}

export function ComandaStatusBadge({ status, className }: ComandaStatusBadgeProps) {
  const config = statusConfig[status]

  return (
    <Badge
      variant={config.variant}
      className={cn(
        status === 'aberta' && 'bg-primary hover:bg-primary/90',
        status === 'paga' && 'bg-success text-success-foreground hover:bg-success/90',
        status === 'pendente' && 'border-warning bg-warning/10 text-warning-foreground hover:bg-warning/20',
        status === 'bloqueada' && 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
        className
      )}
    >
      {config.label}
    </Badge>
  )
}
