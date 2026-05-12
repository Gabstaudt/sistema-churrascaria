'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import { useComanda } from '@/contexts/comanda-context'
import { mockCardapio } from '@/lib/mock-data'
import { formatCurrency, formatDateTime } from '@/lib/formatters'
import { AppHeader } from '@/components/app-header'
import { ComandaSearch } from '@/components/comanda-search'
import { ComandaStatusBadge } from '@/components/comanda-status-badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  DoorOpen,
  Receipt,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Plus,
  LogOut,
} from 'lucide-react'
import type { Comanda } from '@/lib/types'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

export default function PorteiroPage() {
  const router = useRouter()
  const { user, isAuthenticated } = useAuth()
  const {
    buscarComanda,
    adicionarItem,
    registrarAuditoria,
    atualizarStatusComanda,
  } = useComanda()

  const [comandaAtual, setComandaAtual] = useState<Comanda | null>(null)
  const [showAddItem, setShowAddItem] = useState(false)
  const [showConfirmExit, setShowConfirmExit] = useState(false)
  const [itemSelecionado, setItemSelecionado] = useState('')

  const itensSimples = mockCardapio.filter(
    (i) => i.ativo && (i.categoria === 'bebida' || i.categoria === 'avulso')
  )

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/')
      return
    }
    if (user?.perfil !== 'porteiro' && user?.perfil !== 'administrador') {
      router.push('/')
    }
  }, [isAuthenticated, user, router])

  if (!isAuthenticated || (user?.perfil !== 'porteiro' && user?.perfil !== 'administrador')) {
    return null
  }

  const handleBuscarComanda = (termo: string) => {
    const comanda = buscarComanda(termo)
    if (comanda) {
      setComandaAtual(comanda)
      toast.success(`Comanda #${comanda.numero} encontrada!`)
    } else {
      toast.error('Comanda não encontrada')
    }
  }

  const handleAdicionarItem = () => {
    if (!comandaAtual || !itemSelecionado || !user) return

    const item = itensSimples.find((i) => i.id === itemSelecionado)
    if (!item) return

    if (comandaAtual.status === 'paga' || comandaAtual.status === 'bloqueada') {
      toast.error('Não é possível adicionar itens a esta comanda')
      return
    }

    adicionarItem(comandaAtual.id, {
      nome: item.nome,
      quantidade: 1,
      precoUnitario: item.preco,
      total: item.preco,
      usuarioId: user.id,
      usuarioNome: user.nome,
      tipo: item.categoria === 'bebida' ? 'bebida' : 'avulso',
    })

    registrarAuditoria(
      user.id,
      user.nome,
      user.codigo,
      user.perfil,
      'adicionar_item',
      `Item adicionado na saída: ${item.nome}`,
      comandaAtual.id,
      comandaAtual.numero
    )

    // Atualizar comanda atual
    const novaComanda = buscarComanda(comandaAtual.numero)
    if (novaComanda) setComandaAtual(novaComanda)

    setShowAddItem(false)
    setItemSelecionado('')
    toast.success('Item adicionado!')
  }

  const handleLiberarSaida = () => {
    if (!comandaAtual || !user) return

    registrarAuditoria(
      user.id,
      user.nome,
      user.codigo,
      user.perfil,
      'liberar_saida',
      `Saída liberada - Comanda paga`,
      comandaAtual.id,
      comandaAtual.numero
    )

    toast.success(
      <div className="flex items-center gap-2">
        <CheckCircle className="h-5 w-5 text-success" />
        <span>Saída liberada!</span>
      </div>
    )

    setComandaAtual(null)
  }

  const handleBloquearSaida = () => {
    if (!comandaAtual || !user) return

    atualizarStatusComanda(comandaAtual.id, 'bloqueada')

    registrarAuditoria(
      user.id,
      user.nome,
      user.codigo,
      user.perfil,
      'bloquear_saida',
      `Saída bloqueada - Comanda pendente`,
      comandaAtual.id,
      comandaAtual.numero
    )

    // Atualizar comanda atual
    const novaComanda = buscarComanda(comandaAtual.numero)
    if (novaComanda) setComandaAtual(novaComanda)

    toast.error('Saída bloqueada - Comanda pendente!')
    setShowConfirmExit(false)
  }

  const getStatusInfo = () => {
    if (!comandaAtual) return null

    switch (comandaAtual.status) {
      case 'paga':
        return {
          icon: <CheckCircle className="h-12 w-12" />,
          title: 'SAÍDA LIBERADA',
          description: 'Comanda paga - Cliente pode sair',
          color: 'bg-success/10 text-success border-success',
          canExit: true,
        }
      case 'aberta':
        return {
          icon: <AlertTriangle className="h-12 w-12" />,
          title: 'PENDENTE',
          description: 'Comanda aberta - Encaminhar ao caixa',
          color: 'bg-warning/10 text-warning-foreground border-warning',
          canExit: false,
        }
      case 'pendente':
        return {
          icon: <AlertTriangle className="h-12 w-12" />,
          title: 'PENDENTE',
          description: 'Aguardando pagamento',
          color: 'bg-warning/10 text-warning-foreground border-warning',
          canExit: false,
        }
      case 'bloqueada':
        return {
          icon: <XCircle className="h-12 w-12" />,
          title: 'BLOQUEADA',
          description: 'Comanda bloqueada - Não liberar saída',
          color: 'bg-destructive/10 text-destructive border-destructive',
          canExit: false,
        }
      default:
        return null
    }
  }

  const statusInfo = getStatusInfo()
  const itensAtivos = comandaAtual?.itens.filter((i) => !i.cancelado) || []

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <AppHeader title="Conferência de Saída" />

      <div className="flex-1 p-4 md:p-6">
        <div className="mx-auto max-w-4xl space-y-6">
          {/* Search */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Receipt className="h-5 w-5" />
                Verificar Comanda
              </CardTitle>
              <CardDescription>
                Busque a comanda para verificar o status de pagamento
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ComandaSearch onSearch={handleBuscarComanda} />
            </CardContent>
          </Card>

          {/* Status Display */}
          {comandaAtual && statusInfo && (
            <Card className={cn('border-2', statusInfo.color)}>
              <CardContent className="py-8">
                <div className="flex flex-col items-center text-center">
                  {statusInfo.icon}
                  <h2 className="mt-4 text-3xl font-bold">{statusInfo.title}</h2>
                  <p className="mt-2 text-lg">{statusInfo.description}</p>
                  <div className="mt-4 flex items-center gap-2">
                    <span className="text-lg">Comanda</span>
                    <Badge variant="outline" className="text-lg font-mono">
                      #{comandaAtual.numero}
                    </Badge>
                    {comandaAtual.mesa && (
                      <>
                        <span className="text-lg">-</span>
                        <span className="text-lg">Mesa {comandaAtual.mesa}</span>
                      </>
                    )}
                  </div>
                  <div className="mt-2 text-2xl font-bold">
                    Total: {formatCurrency(comandaAtual.total)}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Order Details */}
          {comandaAtual && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <div>
                  <CardTitle>Itens da Comanda</CardTitle>
                  <CardDescription>
                    {itensAtivos.length} item(s) consumido(s)
                  </CardDescription>
                </div>
                {comandaAtual.status !== 'paga' && comandaAtual.status !== 'bloqueada' && (
                  <Button variant="outline" onClick={() => setShowAddItem(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Lançar Item
                  </Button>
                )}
              </CardHeader>
              <CardContent>
                {itensAtivos.length > 0 ? (
                  <div className="rounded-lg border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Item</TableHead>
                          <TableHead className="text-center">Qtd</TableHead>
                          <TableHead className="text-right">Total</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {itensAtivos.map((item) => (
                          <TableRow key={item.id}>
                            <TableCell>
                              <div>
                                <span className="font-medium">{item.nome}</span>
                                {item.peso && (
                                  <Badge variant="outline" className="ml-2 text-xs">
                                    {item.peso.toFixed(3)} kg
                                  </Badge>
                                )}
                              </div>
                            </TableCell>
                            <TableCell className="text-center">{item.quantidade}</TableCell>
                            <TableCell className="text-right font-medium">
                              {formatCurrency(item.total)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <div className="flex h-32 flex-col items-center justify-center text-muted-foreground">
                    <DoorOpen className="mb-2 h-8 w-8 opacity-50" />
                    <p>Nenhum item nesta comanda</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Action Buttons */}
          {comandaAtual && (
            <div className="flex gap-4">
              {statusInfo?.canExit ? (
                <Button
                  className="flex-1 h-16 text-lg"
                  onClick={handleLiberarSaida}
                >
                  <LogOut className="mr-2 h-6 w-6" />
                  Liberar Saída
                </Button>
              ) : (
                <Button
                  variant="destructive"
                  className="flex-1 h-16 text-lg"
                  onClick={() => setShowConfirmExit(true)}
                >
                  <XCircle className="mr-2 h-6 w-6" />
                  Saída Não Autorizada
                </Button>
              )}
            </div>
          )}

          {/* Empty State */}
          {!comandaAtual && (
            <Card>
              <CardContent className="flex h-64 flex-col items-center justify-center text-muted-foreground">
                <DoorOpen className="mb-4 h-16 w-16 opacity-50" />
                <p className="text-lg">Busque uma comanda para verificar</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Add Item Dialog */}
      <Dialog open={showAddItem} onOpenChange={setShowAddItem}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Lançar Item</DialogTitle>
            <DialogDescription>
              Adicione um item rápido à comanda
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Item</Label>
              <Select value={itemSelecionado} onValueChange={setItemSelecionado}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um item" />
                </SelectTrigger>
                <SelectContent>
                  {itensSimples.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.nome} - {formatCurrency(item.preco)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddItem(false)}>
              Cancelar
            </Button>
            <Button onClick={handleAdicionarItem} disabled={!itemSelecionado}>
              Adicionar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirm Block Exit Dialog */}
      <AlertDialog open={showConfirmExit} onOpenChange={setShowConfirmExit}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              Bloquear Saída?
            </AlertDialogTitle>
            <AlertDialogDescription>
              A comanda #{comandaAtual?.numero} possui saldo pendente de{' '}
              <strong>{formatCurrency(comandaAtual?.total || 0)}</strong>.
              <br />
              <br />
              Deseja bloquear a saída e registrar a tentativa?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Voltar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleBloquearSaida}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Bloquear Saída
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
