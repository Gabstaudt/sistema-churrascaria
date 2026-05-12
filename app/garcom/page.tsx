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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  UtensilsCrossed,
  Plus,
  Minus,
  Trash2,
  Receipt,
  GlassWater,
  Cake,
  Package,
} from 'lucide-react'
import type { Comanda } from '@/lib/types'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

export default function GarcomPage() {
  const router = useRouter()
  const { user, isAuthenticated } = useAuth()
  const {
    buscarComanda,
    adicionarItem,
    removerItem,
    registrarAuditoria,
  } = useComanda()

  const [comandaAtual, setComandaAtual] = useState<Comanda | null>(null)
  const [showAddItem, setShowAddItem] = useState(false)
  const [categoria, setCategoria] = useState<'bebida' | 'sobremesa' | 'avulso'>('bebida')
  const [itemSelecionado, setItemSelecionado] = useState('')
  const [quantidade, setQuantidade] = useState(1)

  const itensDisponiveis = mockCardapio.filter(
    (i) => i.ativo && i.categoria === categoria
  )

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/')
      return
    }
    if (user?.perfil !== 'garcom' && user?.perfil !== 'administrador') {
      router.push('/')
    }
  }, [isAuthenticated, user, router])

  if (!isAuthenticated || (user?.perfil !== 'garcom' && user?.perfil !== 'administrador')) {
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
    if (!comandaAtual || !itemSelecionado) return

    const item = itensDisponiveis.find((i) => i.id === itemSelecionado)
    if (!item || !user) return

    if (comandaAtual.status === 'paga' || comandaAtual.status === 'bloqueada') {
      toast.error('Não é possível adicionar itens a esta comanda')
      return
    }

    adicionarItem(comandaAtual.id, {
      nome: item.nome,
      quantidade,
      precoUnitario: item.preco,
      total: item.preco * quantidade,
      usuarioId: user.id,
      usuarioNome: user.nome,
      tipo: categoria,
    })

    registrarAuditoria(
      user.id,
      user.nome,
      user.codigo,
      user.perfil,
      'adicionar_item',
      `Item adicionado: ${quantidade}x ${item.nome}`,
      comandaAtual.id,
      comandaAtual.numero,
      formatCurrency(comandaAtual.total),
      formatCurrency(comandaAtual.total + item.preco * quantidade)
    )

    // Atualizar comanda atual
    const novaComanda = buscarComanda(comandaAtual.numero)
    if (novaComanda) setComandaAtual(novaComanda)

    setShowAddItem(false)
    setItemSelecionado('')
    setQuantidade(1)
    toast.success('Item adicionado!')
  }

  const handleRemoverItem = (itemId: string) => {
    if (!comandaAtual || !user) return

    const item = comandaAtual.itens.find((i) => i.id === itemId)
    if (!item) return

    removerItem(comandaAtual.id, itemId)

    registrarAuditoria(
      user.id,
      user.nome,
      user.codigo,
      user.perfil,
      'remover_item',
      `Item removido: ${item.nome}`,
      comandaAtual.id,
      comandaAtual.numero,
      formatCurrency(comandaAtual.total),
      formatCurrency(comandaAtual.total - item.total)
    )

    // Atualizar comanda atual
    const novaComanda = buscarComanda(comandaAtual.numero)
    if (novaComanda) setComandaAtual(novaComanda)

    toast.success('Item removido!')
  }

  const itensAtivos = comandaAtual?.itens.filter((i) => !i.cancelado) || []

  const categoriaIcons = {
    bebida: <GlassWater className="h-5 w-5" />,
    sobremesa: <Cake className="h-5 w-5" />,
    avulso: <Package className="h-5 w-5" />,
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <AppHeader title="Pedidos - Garçom" />

      <div className="flex-1 p-4 md:p-6">
        <div className="mx-auto max-w-4xl space-y-6">
          {/* Search */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Receipt className="h-5 w-5" />
                Buscar Comanda
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ComandaSearch onSearch={handleBuscarComanda} />
            </CardContent>
          </Card>

          {/* Current Order */}
          {comandaAtual ? (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    Comanda #{comandaAtual.numero}
                    <ComandaStatusBadge status={comandaAtual.status} />
                  </CardTitle>
                  <CardDescription>
                    Mesa: {comandaAtual.mesa || '-'} | Total: {formatCurrency(comandaAtual.total)}
                  </CardDescription>
                </div>
                {comandaAtual.status === 'aberta' && (
                  <Button onClick={() => setShowAddItem(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Adicionar Pedido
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
                          <TableHead className="text-right">Ações</TableHead>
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
                              <span className="text-xs text-muted-foreground">
                                {item.usuarioNome} - {formatDateTime(item.criadoEm)}
                              </span>
                            </TableCell>
                            <TableCell className="text-center">{item.quantidade}</TableCell>
                            <TableCell className="text-right font-medium">
                              {formatCurrency(item.total)}
                            </TableCell>
                            <TableCell className="text-right">
                              {comandaAtual.status === 'aberta' && item.tipo !== 'balanca' && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleRemoverItem(item.id)}
                                  className="text-destructive hover:text-destructive"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <div className="flex h-32 flex-col items-center justify-center text-muted-foreground">
                    <UtensilsCrossed className="mb-2 h-8 w-8 opacity-50" />
                    <p>Nenhum item nesta comanda</p>
                  </div>
                )}

                {/* Summary */}
                <div className="mt-4 flex items-center justify-between rounded-lg bg-muted p-4">
                  <span className="font-medium">Total da Comanda</span>
                  <span className="text-xl font-bold text-primary">
                    {formatCurrency(comandaAtual.total)}
                  </span>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="flex h-64 flex-col items-center justify-center text-muted-foreground">
                <Receipt className="mb-4 h-12 w-12 opacity-50" />
                <p>Busque uma comanda para visualizar ou adicionar pedidos</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Add Item Dialog */}
      <Dialog open={showAddItem} onOpenChange={setShowAddItem}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Adicionar Pedido</DialogTitle>
            <DialogDescription>
              Comanda #{comandaAtual?.numero} - Mesa {comandaAtual?.mesa || '-'}
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="bebida" onValueChange={(v) => setCategoria(v as 'bebida' | 'sobremesa' | 'avulso')}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="bebida" className="gap-2">
                <GlassWater className="h-4 w-4" />
                Bebidas
              </TabsTrigger>
              <TabsTrigger value="sobremesa" className="gap-2">
                <Cake className="h-4 w-4" />
                Sobremesas
              </TabsTrigger>
              <TabsTrigger value="avulso" className="gap-2">
                <Package className="h-4 w-4" />
                Avulsos
              </TabsTrigger>
            </TabsList>

            {['bebida', 'sobremesa', 'avulso'].map((cat) => (
              <TabsContent key={cat} value={cat} className="space-y-4">
                <div className="grid grid-cols-2 gap-2">
                  {mockCardapio
                    .filter((i) => i.ativo && i.categoria === cat)
                    .map((item) => (
                      <button
                        key={item.id}
                        onClick={() => setItemSelecionado(item.id)}
                        className={cn(
                          'flex flex-col items-center gap-1 rounded-lg border-2 p-3 text-center transition-colors',
                          itemSelecionado === item.id
                            ? 'border-primary bg-primary/10'
                            : 'border-border hover:border-muted-foreground'
                        )}
                      >
                        <span className="text-sm font-medium">{item.nome}</span>
                        <span className="text-lg font-bold text-primary">
                          {formatCurrency(item.preco)}
                        </span>
                      </button>
                    ))}
                </div>
              </TabsContent>
            ))}
          </Tabs>

          {itemSelecionado && (
            <div className="space-y-2">
              <Label>Quantidade</Label>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantidade(Math.max(1, quantidade - 1))}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <Input
                  type="number"
                  min={1}
                  value={quantidade}
                  onChange={(e) => setQuantidade(parseInt(e.target.value) || 1)}
                  className="w-20 text-center"
                />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantidade(quantidade + 1)}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddItem(false)}>
              Cancelar
            </Button>
            <Button onClick={handleAdicionarItem} disabled={!itemSelecionado}>
              <Plus className="mr-2 h-4 w-4" />
              Adicionar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
