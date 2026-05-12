'use client'

import { useState } from 'react'
import { mockBoletos } from '@/lib/mock-data'
import { formatCurrency, formatDate } from '@/lib/formatters'
import { AppHeader } from '@/components/app-header'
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
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  FileText,
  Plus,
  CheckCircle,
  Clock,
  AlertTriangle,
  DollarSign,
} from 'lucide-react'
import type { Boleto } from '@/lib/types'
import { toast } from 'sonner'

export default function FinanceiroPage() {
  const [boletos, setBoletos] = useState<Boleto[]>(mockBoletos)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [formData, setFormData] = useState({
    numero: '',
    valor: '',
    dataVencimento: '',
    descricao: '',
  })

  const totalPendente = boletos
    .filter((b) => b.status === 'pendente')
    .reduce((sum, b) => sum + b.valor, 0)

  const totalVencido = boletos
    .filter((b) => b.status === 'vencido')
    .reduce((sum, b) => sum + b.valor, 0)

  const totalPago = boletos
    .filter((b) => b.status === 'pago')
    .reduce((sum, b) => sum + b.valor, 0)

  const handleAddBoleto = () => {
    if (!formData.numero || !formData.valor || !formData.dataVencimento) {
      toast.error('Preencha todos os campos obrigatórios')
      return
    }

    const novoBoleto: Boleto = {
      id: Date.now().toString(),
      numero: formData.numero,
      valor: parseFloat(formData.valor),
      dataVencimento: formData.dataVencimento,
      status: 'pendente',
      descricao: formData.descricao,
    }

    setBoletos((prev) => [...prev, novoBoleto])
    setDialogOpen(false)
    setFormData({ numero: '', valor: '', dataVencimento: '', descricao: '' })
    toast.success('Boleto cadastrado com sucesso!')
  }

  const handlePagarBoleto = (id: string) => {
    setBoletos((prev) =>
      prev.map((b) =>
        b.id === id
          ? { ...b, status: 'pago' as const, dataPagamento: new Date().toISOString().split('T')[0] }
          : b
      )
    )
    toast.success('Boleto marcado como pago!')
  }

  const statusIcons = {
    pendente: <Clock className="h-4 w-4" />,
    pago: <CheckCircle className="h-4 w-4" />,
    vencido: <AlertTriangle className="h-4 w-4" />,
  }

  const statusColors = {
    pendente: 'bg-warning/10 text-warning-foreground border-warning',
    pago: 'bg-success/10 text-success border-success',
    vencido: 'bg-destructive/10 text-destructive border-destructive',
  }

  return (
    <div className="flex flex-col">
      <AppHeader title="Financeiro" />

      <div className="flex-1 space-y-6 p-6">
        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Pendente
              </CardTitle>
              <Clock className="h-5 w-5 text-warning" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-warning">
                {formatCurrency(totalPendente)}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Vencido
              </CardTitle>
              <AlertTriangle className="h-5 w-5 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-destructive">
                {formatCurrency(totalVencido)}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Pago (Mês)
              </CardTitle>
              <CheckCircle className="h-5 w-5 text-success" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-success">
                {formatCurrency(totalPago)}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Boletos Table */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Boletos e Contas a Pagar
              </CardTitle>
              <CardDescription>
                Gerencie seus boletos e contas
              </CardDescription>
            </div>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Novo Boleto
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Cadastrar Boleto</DialogTitle>
                  <DialogDescription>
                    Adicione um novo boleto ou conta a pagar
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="numero">Número do Boleto</Label>
                    <Input
                      id="numero"
                      value={formData.numero}
                      onChange={(e) =>
                        setFormData({ ...formData, numero: e.target.value })
                      }
                      placeholder="Ex: BOL-2024-004"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="valor">Valor</Label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="valor"
                        type="number"
                        step="0.01"
                        value={formData.valor}
                        onChange={(e) =>
                          setFormData({ ...formData, valor: e.target.value })
                        }
                        className="pl-10"
                        placeholder="0,00"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="vencimento">Data de Vencimento</Label>
                    <Input
                      id="vencimento"
                      type="date"
                      value={formData.dataVencimento}
                      onChange={(e) =>
                        setFormData({ ...formData, dataVencimento: e.target.value })
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="descricao">Descrição</Label>
                    <Input
                      id="descricao"
                      value={formData.descricao}
                      onChange={(e) =>
                        setFormData({ ...formData, descricao: e.target.value })
                      }
                      placeholder="Ex: Conta de luz"
                    />
                  </div>
                </div>

                <DialogFooter>
                  <Button variant="outline" onClick={() => setDialogOpen(false)}>
                    Cancelar
                  </Button>
                  <Button onClick={handleAddBoleto}>Cadastrar</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Número</TableHead>
                  <TableHead>Descrição</TableHead>
                  <TableHead>Vencimento</TableHead>
                  <TableHead>Pagamento</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Valor</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {boletos.map((boleto) => (
                  <TableRow key={boleto.id}>
                    <TableCell className="font-mono">{boleto.numero}</TableCell>
                    <TableCell>{boleto.descricao}</TableCell>
                    <TableCell>{formatDate(boleto.dataVencimento)}</TableCell>
                    <TableCell>
                      {boleto.dataPagamento
                        ? formatDate(boleto.dataPagamento)
                        : '-'}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={statusColors[boleto.status]}
                      >
                        <span className="mr-1">{statusIcons[boleto.status]}</span>
                        {boleto.status === 'pendente'
                          ? 'Pendente'
                          : boleto.status === 'pago'
                          ? 'Pago'
                          : 'Vencido'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-semibold">
                      {formatCurrency(boleto.valor)}
                    </TableCell>
                    <TableCell className="text-right">
                      {boleto.status !== 'pago' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handlePagarBoleto(boleto.id)}
                        >
                          <CheckCircle className="mr-2 h-4 w-4" />
                          Pagar
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
