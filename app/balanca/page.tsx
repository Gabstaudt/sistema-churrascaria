'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import { useComanda } from '@/contexts/comanda-context'
import { PRECO_KG } from '@/lib/mock-data'
import { formatCurrency, formatDateTime, formatWeight } from '@/lib/formatters'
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
  Scale,
  Receipt,
  Plus,
  Wifi,
  WifiOff,
  RotateCcw,
  CheckCircle,
  Trash2,
} from 'lucide-react'
import type { Comanda } from '@/lib/types'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

export default function BalancaPage() {
  const router = useRouter()
  const { user, isAuthenticated } = useAuth()
  const {
    buscarComanda,
    lancarPeso,
    removerItem,
    registrarAuditoria,
  } = useComanda()

  const [comandaAtual, setComandaAtual] = useState<Comanda | null>(null)
  const [pesoBruto, setPesoBruto] = useState('')
  const [tara, setTara] = useState('0.250')
  const [pesoCalculado, setPesoCalculado] = useState<{ pesoLiquido: number; valor: number } | null>(null)
  const [ultimoLancamentoId, setUltimoLancamentoId] = useState<string | null>(null)
  const [lancamentoConfirmado, setLancamentoConfirmado] = useState(false)
  const [showConfirmDelete, setShowConfirmDelete] = useState(false)
  const [isConnected, setIsConnected] = useState(true)

  // Simulação de status da balança
  useEffect(() => {
    const interval = setInterval(() => {
      setIsConnected(Math.random() > 0.1) // 90% uptime simulado
    }, 10000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/')
      return
    }
    if (user?.perfil !== 'balanca' && user?.perfil !== 'administrador') {
      router.push('/')
    }
  }, [isAuthenticated, user, router])

  if (!isAuthenticated || (user?.perfil !== 'balanca' && user?.perfil !== 'administrador')) {
    return null
  }

  const handleBuscarComanda = (termo: string) => {
    const comanda = buscarComanda(termo)
    if (comanda) {
      setComandaAtual(comanda)
      setPesoCalculado(null)
      setUltimoLancamentoId(null)
      setLancamentoConfirmado(false)
      toast.success(`Comanda #${comanda.numero} encontrada!`)
    } else {
      toast.error('Comanda não encontrada')
    }
  }

  const handleSimularLeitura = () => {
    // Simular leitura automática de peso
    const pesoSimulado = (Math.random() * 1.5 + 0.3).toFixed(3)
    setPesoBruto(pesoSimulado)
    toast.info(`Peso lido: ${pesoSimulado} kg`)
  }

  const handleCalcular = () => {
    const pb = parseFloat(pesoBruto) || 0
    const t = parseFloat(tara) || 0

    if (pb <= 0) {
      toast.error('Informe o peso bruto')
      return
    }

    if (pb <= t) {
      toast.error('Peso bruto deve ser maior que a tara')
      return
    }

    const pesoLiquido = pb - t
    const valor = pesoLiquido * PRECO_KG

    setPesoCalculado({ pesoLiquido, valor })
  }

  const handleLancarPeso = () => {
    if (!comandaAtual || !pesoCalculado || !user) return

    if (comandaAtual.status === 'paga' || comandaAtual.status === 'bloqueada') {
      toast.error('Não é possível lançar peso nesta comanda')
      return
    }

    const pb = parseFloat(pesoBruto)
    const t = parseFloat(tara)

    const resultado = lancarPeso(comandaAtual.id, pb, t, user.id, user.nome)

    registrarAuditoria(
      user.id,
      user.nome,
      user.codigo,
      user.perfil,
      'lancar_peso',
      `Peso lançado: ${formatWeight(resultado.pesoLiquido)} = ${formatCurrency(resultado.valor)}`,
      comandaAtual.id,
      comandaAtual.numero,
      formatCurrency(comandaAtual.total),
      formatCurrency(comandaAtual.total + resultado.valor)
    )

    // Atualizar comanda e pegar ID do último lançamento
    const novaComanda = buscarComanda(comandaAtual.numero)
    if (novaComanda) {
      setComandaAtual(novaComanda)
      const ultimoItem = novaComanda.itens[novaComanda.itens.length - 1]
      setUltimoLancamentoId(ultimoItem?.id || null)
    }

    setLancamentoConfirmado(false)
    toast.success('Peso lançado na comanda!')
  }

  const handleConfirmarLancamento = () => {
    setLancamentoConfirmado(true)
    setUltimoLancamentoId(null)
    setPesoBruto('')
    setPesoCalculado(null)
    toast.success('Lançamento confirmado!')
  }

  const handleRemoverUltimoLancamento = () => {
    if (!comandaAtual || !ultimoLancamentoId || !user) return

    const item = comandaAtual.itens.find((i) => i.id === ultimoLancamentoId)
    if (!item) return

    removerItem(comandaAtual.id, ultimoLancamentoId)

    registrarAuditoria(
      user.id,
      user.nome,
      user.codigo,
      user.perfil,
      'remover_item',
      `Lançamento de peso removido: ${formatWeight(item.peso || 0)}`,
      comandaAtual.id,
      comandaAtual.numero
    )

    // Atualizar comanda
    const novaComanda = buscarComanda(comandaAtual.numero)
    if (novaComanda) setComandaAtual(novaComanda)

    setUltimoLancamentoId(null)
    setPesoCalculado(null)
    setPesoBruto('')
    setShowConfirmDelete(false)
    toast.success('Lançamento removido!')
  }

  const itensBalanca = comandaAtual?.itens.filter((i) => i.tipo === 'balanca' && !i.cancelado) || []

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <AppHeader title="Operação de Balança" />

      <div className="flex-1 p-4 md:p-6">
        <div className="mx-auto max-w-5xl">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Left Panel - Scale Operation */}
            <div className="space-y-4">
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

              {/* Scale Input */}
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Scale className="h-5 w-5" />
                      Balança Prix 4
                    </CardTitle>
                    <Badge
                      variant={isConnected ? 'default' : 'destructive'}
                      className={cn(
                        'gap-1',
                        isConnected && 'bg-success text-success-foreground'
                      )}
                    >
                      {isConnected ? (
                        <>
                          <Wifi className="h-3 w-3" />
                          Conectada
                        </>
                      ) : (
                        <>
                          <WifiOff className="h-3 w-3" />
                          Desconectada
                        </>
                      )}
                    </Badge>
                  </div>
                  <CardDescription>
                    Preço por kg: {formatCurrency(PRECO_KG)}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="pesoBruto">Peso Bruto (kg)</Label>
                      <div className="flex gap-2">
                        <Input
                          id="pesoBruto"
                          type="number"
                          step="0.001"
                          value={pesoBruto}
                          onChange={(e) => setPesoBruto(e.target.value)}
                          placeholder="0.000"
                          className="text-lg font-mono"
                        />
                        <Button
                          variant="outline"
                          onClick={handleSimularLeitura}
                          title="Simular leitura automática"
                        >
                          <RotateCcw className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="tara">Tara (kg)</Label>
                      <Input
                        id="tara"
                        type="number"
                        step="0.001"
                        value={tara}
                        onChange={(e) => setTara(e.target.value)}
                        placeholder="0.250"
                        className="text-lg font-mono"
                      />
                    </div>
                  </div>

                  <Button
                    className="w-full"
                    variant="outline"
                    onClick={handleCalcular}
                    disabled={!pesoBruto}
                  >
                    Calcular
                  </Button>

                  {pesoCalculado && (
                    <div className="rounded-lg border-2 border-primary bg-primary/5 p-4 space-y-3">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Peso Bruto</p>
                          <p className="font-mono font-semibold">{pesoBruto} kg</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Tara</p>
                          <p className="font-mono font-semibold">{tara} kg</p>
                        </div>
                      </div>
                      <Separator />
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-muted-foreground">Peso Líquido</p>
                          <p className="text-xl font-bold font-mono">
                            {pesoCalculado.pesoLiquido.toFixed(3)} kg
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Valor</p>
                          <p className="text-xl font-bold text-primary">
                            {formatCurrency(pesoCalculado.valor)}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button
                      className="flex-1"
                      onClick={handleLancarPeso}
                      disabled={!comandaAtual || !pesoCalculado || comandaAtual.status !== 'aberta'}
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Lançar Peso
                    </Button>
                  </div>

                  {ultimoLancamentoId && !lancamentoConfirmado && (
                    <div className="flex gap-2 rounded-lg bg-warning/10 p-3">
                      <Button
                        variant="outline"
                        className="flex-1"
                        onClick={() => setShowConfirmDelete(true)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Apagar
                      </Button>
                      <Button className="flex-1" onClick={handleConfirmarLancamento}>
                        <CheckCircle className="mr-2 h-4 w-4" />
                        Confirmar
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Right Panel - Order Info */}
            <div className="space-y-4">
              {comandaAtual ? (
                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2">
                        Comanda #{comandaAtual.numero}
                        <ComandaStatusBadge status={comandaAtual.status} />
                      </CardTitle>
                    </div>
                    <CardDescription>
                      Mesa: {comandaAtual.mesa || '-'}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {itensBalanca.length > 0 ? (
                      <div className="rounded-lg border">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Peso</TableHead>
                              <TableHead>Valor</TableHead>
                              <TableHead>Operador</TableHead>
                              <TableHead>Hora</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {itensBalanca.map((item) => (
                              <TableRow
                                key={item.id}
                                className={cn(
                                  item.id === ultimoLancamentoId &&
                                    !lancamentoConfirmado &&
                                    'bg-warning/10'
                                )}
                              >
                                <TableCell className="font-mono">
                                  {formatWeight(item.peso || 0)}
                                </TableCell>
                                <TableCell className="font-semibold">
                                  {formatCurrency(item.total)}
                                </TableCell>
                                <TableCell className="text-sm text-muted-foreground">
                                  {item.usuarioNome}
                                </TableCell>
                                <TableCell className="text-sm text-muted-foreground">
                                  {formatDateTime(item.criadoEm).split(' ')[1]}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    ) : (
                      <div className="flex h-32 flex-col items-center justify-center text-muted-foreground">
                        <Scale className="mb-2 h-8 w-8 opacity-50" />
                        <p>Nenhum peso lançado</p>
                      </div>
                    )}

                    {/* Summary */}
                    <div className="mt-4 space-y-2">
                      <div className="flex items-center justify-between rounded-lg bg-muted p-3">
                        <span className="text-sm">Total Buffet</span>
                        <span className="font-semibold">
                          {formatCurrency(itensBalanca.reduce((sum, i) => sum + i.total, 0))}
                        </span>
                      </div>
                      <div className="flex items-center justify-between rounded-lg bg-primary/10 p-3">
                        <span className="font-medium">Total Comanda</span>
                        <span className="text-xl font-bold text-primary">
                          {formatCurrency(comandaAtual.total)}
                        </span>
                      </div>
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
          </div>
        </div>
      </div>

      {/* Confirm Delete Dialog */}
      <AlertDialog open={showConfirmDelete} onOpenChange={setShowConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover Lançamento?</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja remover o último lançamento de peso?
              Esta ação não pode ser desfeita após a confirmação.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleRemoverUltimoLancamento}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
