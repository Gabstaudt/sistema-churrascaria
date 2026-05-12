'use client'

import { useState } from 'react'
import { useComanda } from '@/contexts/comanda-context'
import { formatCurrency, formatDateTime } from '@/lib/formatters'
import { AppHeader } from '@/components/app-header'
import { ComandaSearch } from '@/components/comanda-search'
import { ComandaStatusBadge } from '@/components/comanda-status-badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Eye, Filter, Receipt } from 'lucide-react'
import type { Comanda, ComandaStatus } from '@/lib/types'

export default function ComandasPage() {
  const { comandas, buscarComanda } = useComanda()
  const [filtroStatus, setFiltroStatus] = useState<ComandaStatus | 'todas'>('todas')
  const [busca, setBusca] = useState('')
  const [comandaSelecionada, setComandaSelecionada] = useState<Comanda | null>(null)

  const comandasFiltradas = comandas.filter((c) => {
    const matchStatus = filtroStatus === 'todas' || c.status === filtroStatus
    const matchBusca =
      !busca ||
      c.numero.includes(busca) ||
      c.qrCode.toLowerCase().includes(busca.toLowerCase()) ||
      c.codigoBarras.includes(busca)
    return matchStatus && matchBusca
  })

  const handleSearch = (termo: string) => {
    const comanda = buscarComanda(termo)
    if (comanda) {
      setComandaSelecionada(comanda)
    }
  }

  return (
    <div className="flex flex-col">
      <AppHeader title="Comandas" />

      <div className="flex-1 space-y-6 p-6">
        {/* Search and Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Receipt className="h-5 w-5" />
              Buscar Comanda
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <ComandaSearch onSearch={handleSearch} />

            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <Label>Filtrar por status:</Label>
              </div>
              <Select
                value={filtroStatus}
                onValueChange={(value) => setFiltroStatus(value as ComandaStatus | 'todas')}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todas">Todas</SelectItem>
                  <SelectItem value="aberta">Abertas</SelectItem>
                  <SelectItem value="paga">Pagas</SelectItem>
                  <SelectItem value="pendente">Pendentes</SelectItem>
                  <SelectItem value="bloqueada">Bloqueadas</SelectItem>
                </SelectContent>
              </Select>

              <Input
                placeholder="Buscar por número..."
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                className="w-[200px]"
              />
            </div>
          </CardContent>
        </Card>

        {/* Commands Table */}
        <Card>
          <CardHeader>
            <CardTitle>Lista de Comandas</CardTitle>
            <CardDescription>
              {comandasFiltradas.length} comanda(s) encontrada(s)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Número</TableHead>
                  <TableHead>Mesa</TableHead>
                  <TableHead>Itens</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Criado em</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {comandasFiltradas.map((comanda) => (
                  <TableRow key={comanda.id}>
                    <TableCell>
                      <span className="font-mono font-semibold">#{comanda.numero}</span>
                    </TableCell>
                    <TableCell>{comanda.mesa || '-'}</TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {comanda.itens.filter((i) => !i.cancelado).length} itens
                      </Badge>
                    </TableCell>
                    <TableCell className="font-semibold">
                      {formatCurrency(comanda.total)}
                    </TableCell>
                    <TableCell>
                      <ComandaStatusBadge status={comanda.status} />
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDateTime(comanda.criadoEm)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setComandaSelecionada(comanda)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Comanda Detail Dialog */}
        <Dialog open={!!comandaSelecionada} onOpenChange={() => setComandaSelecionada(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Receipt className="h-5 w-5" />
                Comanda #{comandaSelecionada?.numero}
              </DialogTitle>
              <DialogDescription>
                Detalhes da comanda
              </DialogDescription>
            </DialogHeader>

            {comandaSelecionada && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Mesa</p>
                    <p className="font-semibold">{comandaSelecionada.mesa || '-'}</p>
                  </div>
                  <ComandaStatusBadge status={comandaSelecionada.status} />
                </div>

                <div className="rounded-lg border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Item</TableHead>
                        <TableHead>Qtd</TableHead>
                        <TableHead>Preço</TableHead>
                        <TableHead>Total</TableHead>
                        <TableHead>Responsável</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {comandaSelecionada.itens.map((item) => (
                        <TableRow
                          key={item.id}
                          className={item.cancelado ? 'opacity-50' : ''}
                        >
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {item.nome}
                              {item.cancelado && (
                                <Badge variant="destructive" className="text-xs">
                                  Cancelado
                                </Badge>
                              )}
                              {item.peso && (
                                <Badge variant="outline" className="text-xs">
                                  {item.peso.toFixed(3)} kg
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>{item.quantidade}</TableCell>
                          <TableCell>{formatCurrency(item.precoUnitario)}</TableCell>
                          <TableCell className={item.cancelado ? 'line-through' : ''}>
                            {formatCurrency(item.total)}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {item.usuarioNome}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                <div className="flex items-center justify-between rounded-lg bg-muted p-4">
                  <span className="text-lg font-semibold">Total</span>
                  <span className="text-2xl font-bold">
                    {formatCurrency(comandaSelecionada.total)}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Criado em</p>
                    <p>{formatDateTime(comandaSelecionada.criadoEm)}</p>
                  </div>
                  {comandaSelecionada.fechadoEm && (
                    <div>
                      <p className="text-muted-foreground">Fechado em</p>
                      <p>{formatDateTime(comandaSelecionada.fechadoEm)}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
