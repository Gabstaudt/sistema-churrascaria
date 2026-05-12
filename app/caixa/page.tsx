'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import { useComanda } from '@/contexts/comanda-context'
import { mockCardapio, PRECO_KG } from '@/lib/mock-data'
import { formatCurrency, formatDateTime } from '@/lib/formatters'
import { AppHeader } from '@/components/app-header'
import { ComandaSearch } from '@/components/comanda-search'
import { ComandaStatusBadge } from '@/components/comanda-status-badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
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
  Receipt,
  Plus,
  Minus,
  Trash2,
  CreditCard,
  Banknote,
  QrCode,
  Ticket,
  CheckCircle,
  XCircle,
  Merge,
  Printer,
  FileText,
} from 'lucide-react'
import type { Comanda, FormaPagamento, ItemComanda } from '@/lib/types'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

const formaPagamentoOptions: { value: FormaPagamento; label: string; icon: React.ReactNode }[] = [
  { value: 'dinheiro', label: 'Dinheiro', icon: <Banknote className="h-5 w-5" /> },
  { value: 'credito', label: 'Crédito', icon: <CreditCard className="h-5 w-5" /> },
  { value: 'debito', label: 'Débito', icon: <CreditCard className="h-5 w-5" /> },
  { value: 'pix', label: 'PIX', icon: <QrCode className="h-5 w-5" /> },
  { value: 'voucher', label: 'Voucher', icon: <Ticket className="h-5 w-5" /> },
]

export default function CaixaPage() {
  const router = useRouter()
  const { user, isAuthenticated } = useAuth()
  const {
    buscarComanda,
    adicionarItem,
    cancelarItem,
    juntarComandas,
    realizarPagamento,
    registrarAuditoria,
    getComandasAbertas,
  } = useComanda()

  const [comandaAtual, setComandaAtual] = useState<Comanda | null>(null)
  const [comandasParaJuntar, setComandasParaJuntar] = useState<Comanda[]>([])
  const [showAddItem, setShowAddItem] = useState(false)
  const [showPagamento, setShowPagamento] = useState(false)
  const [showJuntarComandas, setShowJuntarComandas] = useState(false)
  const [itemSelecionado, setItemSelecionado] = useState('')
  const [quantidade, setQuantidade] = useState(1)
  const [formaPagamento, setFormaPagamento] = useState<FormaPagamento>('dinheiro')
  const [valorPago, setValorPago] = useState('')
  const [comprovante, setComprovante] = useState<'fiscal' | 'nao-fiscal'>('fiscal')
  const [motivoCancelamento, setMotivoCancelamento] = useState('')
  const [itemParaCancelar, setItemParaCancelar] = useState<ItemComanda | null>(null)

  const comandasAbertas = getComandasAbertas()
  const itensDisponiveis = mockCardapio.filter((i) => i.ativo && i.categoria !== 'buffet')

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/')
      return
    }
    if (user?.perfil !== 'caixa' && user?.perfil !== 'administrador') {
      router.push('/')
    }
  }, [isAuthenticated, user, router])

  if (!isAuthenticated || (user?.perfil !== 'caixa' && user?.perfil !== 'administrador')) {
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
      tipo: item.categoria === 'bebida' ? 'bebida' : item.categoria === 'sobremesa' ? 'sobremesa' : 'avulso',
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

  const handleCancelarItem = () => {
    if (!comandaAtual || !itemParaCancelar || !user || !motivoCancelamento) {
      toast.error('Informe o motivo do cancelamento')
      return
    }

    cancelarItem(comandaAtual.id, itemParaCancelar.id, motivoCancelamento)

    registrarAuditoria(
      user.id,
      user.nome,
      user.codigo,
      user.perfil,
      'cancelar_item',
      `Item cancelado: ${itemParaCancelar.nome}`,
      comandaAtual.id,
      comandaAtual.numero,
      formatCurrency(comandaAtual.total),
      formatCurrency(comandaAtual.total - itemParaCancelar.total),
      motivoCancelamento
    )

    // Atualizar comanda atual
    const novaComanda = buscarComanda(comandaAtual.numero)
    if (novaComanda) setComandaAtual(novaComanda)

    setItemParaCancelar(null)
    setMotivoCancelamento('')
    toast.success('Item cancelado!')
  }

  const handleJuntarComandas = () => {
    if (comandasParaJuntar.length < 2) {
      toast.error('Selecione pelo menos 2 comandas')
      return
    }

    const comandaJunta = juntarComandas(comandasParaJuntar.map((c) => c.id))
    setComandaAtual(comandaJunta)
    setComandasParaJuntar([])
    setShowJuntarComandas(false)
    toast.success('Comandas unificadas!')
  }

  const handlePagamento = () => {
    if (!comandaAtual || !user) return

    const valor = parseFloat(valorPago) || 0
    const total = comandaAtual.total

    if (formaPagamento === 'dinheiro' && valor < total) {
      toast.error('Valor pago insuficiente')
      return
    }

    const resultado = realizarPagamento(
      [comandaAtual.id],
      formaPagamento,
      valor || total,
      user.id,
      user.nome,
      comprovante
    )

    if (resultado.success) {
      registrarAuditoria(
        user.id,
        user.nome,
        user.codigo,
        user.perfil,
        'pagamento_total',
        `Pagamento realizado - ${formaPagamentoOptions.find((f) => f.value === formaPagamento)?.label}`,
        comandaAtual.id,
        comandaAtual.numero,
        `${formatCurrency(comandaAtual.total)} (aberta)`,
        'R$ 0,00 (paga)'
      )

      toast.success(
        <div>
          <p className="font-semibold">Pagamento realizado!</p>
          {resultado.troco && resultado.troco > 0 && (
            <p>Troco: {formatCurrency(resultado.troco)}</p>
          )}
        </div>
      )

      // Atualizar comanda atual
      const novaComanda = buscarComanda(comandaAtual.numero)
      if (novaComanda) setComandaAtual(novaComanda)

      setShowPagamento(false)
      setValorPago('')
    }
  }

  const itensAtivos = comandaAtual?.itens.filter((i) => !i.cancelado) || []
  const totalComanda = itensAtivos.reduce((sum, i) => sum + i.total, 0)

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <AppHeader title="Operação de Caixa" />

      <div className="flex-1 p-4 md:p-6">
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left Panel - Search and Order List */}
          <div className="space-y-4 lg:col-span-2">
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
                      Mesa: {comandaAtual.mesa || '-'} | Aberta em: {formatDateTime(comandaAtual.criadoEm)}
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    {comandaAtual.status === 'aberta' && (
                      <>
                        <Button variant="outline" size="sm" onClick={() => setShowAddItem(true)}>
                          <Plus className="mr-2 h-4 w-4" />
                          Adicionar
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setShowJuntarComandas(true)}
                        >
                          <Merge className="mr-2 h-4 w-4" />
                          Juntar
                        </Button>
                      </>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="rounded-lg border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Item</TableHead>
                          <TableHead className="text-center">Qtd</TableHead>
                          <TableHead className="text-right">Preço</TableHead>
                          <TableHead className="text-right">Total</TableHead>
                          <TableHead className="text-right">Ações</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {comandaAtual.itens.map((item) => (
                          <TableRow
                            key={item.id}
                            className={item.cancelado ? 'bg-destructive/5 opacity-50' : ''}
                          >
                            <TableCell>
                              <div>
                                <span className={item.cancelado ? 'line-through' : ''}>
                                  {item.nome}
                                </span>
                                {item.cancelado && (
                                  <Badge variant="destructive" className="ml-2 text-xs">
                                    Cancelado
                                  </Badge>
                                )}
                                {item.peso && (
                                  <Badge variant="outline" className="ml-2 text-xs">
                                    {item.peso.toFixed(3)} kg
                                  </Badge>
                                )}
                              </div>
                              <span className="text-xs text-muted-foreground">
                                {item.usuarioNome}
                              </span>
                            </TableCell>
                            <TableCell className="text-center">{item.quantidade}</TableCell>
                            <TableCell className="text-right">
                              {formatCurrency(item.precoUnitario)}
                            </TableCell>
                            <TableCell className="text-right font-medium">
                              {formatCurrency(item.total)}
                            </TableCell>
                            <TableCell className="text-right">
                              {!item.cancelado && comandaAtual.status === 'aberta' && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => setItemParaCancelar(item)}
                                  className="text-destructive hover:text-destructive"
                                >
                                  <XCircle className="h-4 w-4" />
                                </Button>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="flex h-64 flex-col items-center justify-center text-muted-foreground">
                  <Receipt className="mb-4 h-12 w-12 opacity-50" />
                  <p>Busque uma comanda para começar</p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Panel - Payment */}
          <div className="space-y-4">
            {/* Total */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Resumo</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Itens</span>
                  <span>{itensAtivos.length}</span>
                </div>
                <Separator />
                <div className="flex items-center justify-between text-2xl font-bold">
                  <span>Total</span>
                  <span className="text-primary">{formatCurrency(totalComanda)}</span>
                </div>

                {comandaAtual && comandaAtual.status === 'aberta' && (
                  <Button
                    className="w-full"
                    size="lg"
                    onClick={() => setShowPagamento(true)}
                    disabled={totalComanda === 0}
                  >
                    <CreditCard className="mr-2 h-5 w-5" />
                    Finalizar Pagamento
                  </Button>
                )}

                {comandaAtual && comandaAtual.status === 'paga' && (
                  <div className="flex flex-col items-center gap-2 rounded-lg bg-success/10 p-4 text-success">
                    <CheckCircle className="h-8 w-8" />
                    <span className="font-semibold">Comanda Paga</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Open Orders */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Comandas Abertas</CardTitle>
                <CardDescription>{comandasAbertas.length} comanda(s)</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="max-h-64 space-y-2 overflow-y-auto">
                  {comandasAbertas.slice(0, 10).map((comanda) => (
                    <button
                      key={comanda.id}
                      onClick={() => setComandaAtual(comanda)}
                      className={cn(
                        'flex w-full items-center justify-between rounded-lg border p-3 text-left transition-colors hover:bg-muted/50',
                        comandaAtual?.id === comanda.id && 'border-primary bg-primary/5'
                      )}
                    >
                      <div>
                        <span className="font-mono font-semibold">#{comanda.numero}</span>
                        <span className="ml-2 text-sm text-muted-foreground">
                          Mesa {comanda.mesa || '-'}
                        </span>
                      </div>
                      <span className="font-medium">{formatCurrency(comanda.total)}</span>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Add Item Dialog */}
      <Dialog open={showAddItem} onOpenChange={setShowAddItem}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adicionar Item</DialogTitle>
            <DialogDescription>Selecione o item e a quantidade</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Item</Label>
              <Select value={itemSelecionado} onValueChange={setItemSelecionado}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um item" />
                </SelectTrigger>
                <SelectContent>
                  {itensDisponiveis.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.nome} - {formatCurrency(item.preco)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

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
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddItem(false)}>
              Cancelar
            </Button>
            <Button onClick={handleAdicionarItem}>Adicionar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancel Item Dialog */}
      <Dialog open={!!itemParaCancelar} onOpenChange={() => setItemParaCancelar(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancelar Item</DialogTitle>
            <DialogDescription>
              Informe o motivo do cancelamento de &quot;{itemParaCancelar?.nome}&quot;
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Motivo do Cancelamento</Label>
              <Input
                value={motivoCancelamento}
                onChange={(e) => setMotivoCancelamento(e.target.value)}
                placeholder="Ex: Cliente desistiu"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setItemParaCancelar(null)}>
              Voltar
            </Button>
            <Button variant="destructive" onClick={handleCancelarItem}>
              Confirmar Cancelamento
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Join Commands Dialog */}
      <Dialog open={showJuntarComandas} onOpenChange={setShowJuntarComandas}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Juntar Comandas</DialogTitle>
            <DialogDescription>Selecione as comandas para unificar</DialogDescription>
          </DialogHeader>

          <div className="max-h-64 space-y-2 overflow-y-auto py-4">
            {comandasAbertas.map((comanda) => (
              <label
                key={comanda.id}
                className={cn(
                  'flex cursor-pointer items-center justify-between rounded-lg border p-3 transition-colors hover:bg-muted/50',
                  comandasParaJuntar.includes(comanda) && 'border-primary bg-primary/5'
                )}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={comandasParaJuntar.includes(comanda)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setComandasParaJuntar([...comandasParaJuntar, comanda])
                      } else {
                        setComandasParaJuntar(comandasParaJuntar.filter((c) => c.id !== comanda.id))
                      }
                    }}
                    className="h-4 w-4"
                  />
                  <div>
                    <span className="font-mono font-semibold">#{comanda.numero}</span>
                    <span className="ml-2 text-sm text-muted-foreground">
                      Mesa {comanda.mesa || '-'}
                    </span>
                  </div>
                </div>
                <span className="font-medium">{formatCurrency(comanda.total)}</span>
              </label>
            ))}
          </div>

          <div className="rounded-lg bg-muted p-3">
            <p className="text-sm text-muted-foreground">
              Total selecionado:{' '}
              <span className="font-semibold text-foreground">
                {formatCurrency(comandasParaJuntar.reduce((sum, c) => sum + c.total, 0))}
              </span>
            </p>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowJuntarComandas(false)}>
              Cancelar
            </Button>
            <Button onClick={handleJuntarComandas}>Juntar Comandas</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Payment Dialog */}
      <Dialog open={showPagamento} onOpenChange={setShowPagamento}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Finalizar Pagamento</DialogTitle>
            <DialogDescription>
              Total: {formatCurrency(totalComanda)}
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="forma" className="py-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="forma">Forma de Pagamento</TabsTrigger>
              <TabsTrigger value="comprovante">Comprovante</TabsTrigger>
            </TabsList>

            <TabsContent value="forma" className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                {formaPagamentoOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setFormaPagamento(option.value)}
                    className={cn(
                      'flex flex-col items-center gap-2 rounded-lg border-2 p-4 transition-colors',
                      formaPagamento === option.value
                        ? 'border-primary bg-primary/10'
                        : 'border-border hover:border-muted-foreground'
                    )}
                  >
                    {option.icon}
                    <span className="text-sm font-medium">{option.label}</span>
                  </button>
                ))}
              </div>

              {formaPagamento === 'dinheiro' && (
                <div className="space-y-2">
                  <Label>Valor Recebido</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={valorPago}
                    onChange={(e) => setValorPago(e.target.value)}
                    placeholder={formatCurrency(totalComanda)}
                  />
                  {valorPago && parseFloat(valorPago) >= totalComanda && (
                    <p className="text-sm text-muted-foreground">
                      Troco: {formatCurrency(parseFloat(valorPago) - totalComanda)}
                    </p>
                  )}
                </div>
              )}
            </TabsContent>

            <TabsContent value="comprovante" className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setComprovante('fiscal')}
                  className={cn(
                    'flex flex-col items-center gap-2 rounded-lg border-2 p-4 transition-colors',
                    comprovante === 'fiscal'
                      ? 'border-primary bg-primary/10'
                      : 'border-border hover:border-muted-foreground'
                  )}
                >
                  <FileText className="h-6 w-6" />
                  <span className="text-sm font-medium">NFC-e</span>
                  <span className="text-xs text-muted-foreground">Fiscal</span>
                </button>
                <button
                  onClick={() => setComprovante('nao-fiscal')}
                  className={cn(
                    'flex flex-col items-center gap-2 rounded-lg border-2 p-4 transition-colors',
                    comprovante === 'nao-fiscal'
                      ? 'border-primary bg-primary/10'
                      : 'border-border hover:border-muted-foreground'
                  )}
                >
                  <Printer className="h-6 w-6" />
                  <span className="text-sm font-medium">Não Fiscal</span>
                  <span className="text-xs text-muted-foreground">Cupom</span>
                </button>
              </div>
            </TabsContent>
          </Tabs>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPagamento(false)}>
              Cancelar
            </Button>
            <Button onClick={handlePagamento} className="gap-2">
              <CheckCircle className="h-4 w-4" />
              Confirmar Pagamento
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
