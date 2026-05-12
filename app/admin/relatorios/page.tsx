'use client'

import { useState } from 'react'
import { mockDashboardData, mockPagamentos, mockComandas } from '@/lib/mock-data'
import { formatCurrency, formatDate, formatDateTime } from '@/lib/formatters'
import { AppHeader } from '@/components/app-header'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  FileSpreadsheet,
  Download,
  DollarSign,
  CreditCard,
  Receipt,
  XCircle,
  FileText,
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'
import { toast } from 'sonner'

const formaPagamentoLabels: Record<string, string> = {
  dinheiro: 'Dinheiro',
  credito: 'Crédito',
  debito: 'Débito',
  pix: 'PIX',
  voucher: 'Voucher',
}

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))']

export default function RelatoriosPage() {
  const [activeTab, setActiveTab] = useState('vendas')

  const handleExport = (tipo: string) => {
    toast.success(`Exportando relatório de ${tipo}...`, {
      description: 'O arquivo será baixado em instantes (simulado)',
    })
  }

  const vendasData = mockDashboardData.vendasUltimos7Dias.map((d) => ({
    data: formatDate(d.data).slice(0, 5),
    total: d.total,
    quantidade: d.quantidade,
  }))

  const pagamentosData = Object.entries(mockDashboardData.vendasPorFormaPagamento).map(
    ([key, value]) => ({
      name: formaPagamentoLabels[key],
      value,
    })
  )

  const itensCancelados = mockComandas
    .flatMap((c) => c.itens)
    .filter((i) => i.cancelado)

  return (
    <div className="flex flex-col">
      <AppHeader title="Relatórios" />

      <div className="flex-1 space-y-6 p-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="vendas" className="flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Vendas
            </TabsTrigger>
            <TabsTrigger value="pagamentos" className="flex items-center gap-2">
              <CreditCard className="h-4 w-4" />
              Pagamentos
            </TabsTrigger>
            <TabsTrigger value="comandas" className="flex items-center gap-2">
              <Receipt className="h-4 w-4" />
              Comandas
            </TabsTrigger>
            <TabsTrigger value="cancelamentos" className="flex items-center gap-2">
              <XCircle className="h-4 w-4" />
              Cancelamentos
            </TabsTrigger>
            <TabsTrigger value="fiscal" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Fiscal
            </TabsTrigger>
            <TabsTrigger value="nao-fiscal" className="flex items-center gap-2">
              <FileSpreadsheet className="h-4 w-4" />
              Não Fiscal
            </TabsTrigger>
          </TabsList>

          {/* Vendas */}
          <TabsContent value="vendas" className="space-y-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Relatório de Vendas</CardTitle>
                  <CardDescription>Vendas dos últimos 7 dias</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => handleExport('vendas PDF')}>
                    <Download className="mr-2 h-4 w-4" />
                    PDF
                  </Button>
                  <Button variant="outline" onClick={() => handleExport('vendas Excel')}>
                    <Download className="mr-2 h-4 w-4" />
                    Excel
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-[400px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={vendasData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="data" />
                      <YAxis tickFormatter={(v) => `R$${v}`} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          borderColor: 'hsl(var(--border))',
                          borderRadius: '8px',
                        }}
                        formatter={(value: number) => [formatCurrency(value), 'Total']}
                      />
                      <Bar dataKey="total" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <Table className="mt-6">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Data</TableHead>
                      <TableHead>Quantidade</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockDashboardData.vendasUltimos7Dias.map((venda, index) => (
                      <TableRow key={index}>
                        <TableCell>{formatDate(venda.data)}</TableCell>
                        <TableCell>{venda.quantidade} vendas</TableCell>
                        <TableCell className="text-right font-semibold">
                          {formatCurrency(venda.total)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Pagamentos */}
          <TabsContent value="pagamentos" className="space-y-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Relatório por Forma de Pagamento</CardTitle>
                  <CardDescription>Distribuição dos pagamentos</CardDescription>
                </div>
                <Button variant="outline" onClick={() => handleExport('pagamentos')}>
                  <Download className="mr-2 h-4 w-4" />
                  Exportar
                </Button>
              </CardHeader>
              <CardContent>
                <div className="grid gap-6 lg:grid-cols-2">
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pagamentosData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          outerRadius={100}
                          dataKey="value"
                          label={({ name, percent }) =>
                            `${name}: ${(percent * 100).toFixed(0)}%`
                          }
                        >
                          {pagamentosData.map((_, index) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={COLORS[index % COLORS.length]}
                            />
                          ))}
                        </Pie>
                        <Legend />
                        <Tooltip
                          formatter={(value: number) => [formatCurrency(value), '']}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Forma de Pagamento</TableHead>
                        <TableHead className="text-right">Valor</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {Object.entries(mockDashboardData.vendasPorFormaPagamento).map(
                        ([key, value]) => (
                          <TableRow key={key}>
                            <TableCell>{formaPagamentoLabels[key]}</TableCell>
                            <TableCell className="text-right font-semibold">
                              {formatCurrency(value)}
                            </TableCell>
                          </TableRow>
                        )
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Comandas */}
          <TabsContent value="comandas" className="space-y-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Relatório de Comandas</CardTitle>
                  <CardDescription>Todas as comandas do período</CardDescription>
                </div>
                <Button variant="outline" onClick={() => handleExport('comandas')}>
                  <Download className="mr-2 h-4 w-4" />
                  Exportar
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Número</TableHead>
                      <TableHead>Mesa</TableHead>
                      <TableHead>Itens</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Criado em</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockComandas.map((comanda) => (
                      <TableRow key={comanda.id}>
                        <TableCell className="font-mono">#{comanda.numero}</TableCell>
                        <TableCell>{comanda.mesa || '-'}</TableCell>
                        <TableCell>
                          {comanda.itens.filter((i) => !i.cancelado).length} itens
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              comanda.status === 'paga'
                                ? 'secondary'
                                : comanda.status === 'aberta'
                                ? 'default'
                                : 'outline'
                            }
                          >
                            {comanda.status}
                          </Badge>
                        </TableCell>
                        <TableCell>{formatDateTime(comanda.criadoEm)}</TableCell>
                        <TableCell className="text-right font-semibold">
                          {formatCurrency(comanda.total)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Cancelamentos */}
          <TabsContent value="cancelamentos" className="space-y-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Relatório de Cancelamentos</CardTitle>
                  <CardDescription>Itens cancelados</CardDescription>
                </div>
                <Button variant="outline" onClick={() => handleExport('cancelamentos')}>
                  <Download className="mr-2 h-4 w-4" />
                  Exportar
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Item</TableHead>
                      <TableHead>Quantidade</TableHead>
                      <TableHead>Valor</TableHead>
                      <TableHead>Motivo</TableHead>
                      <TableHead>Responsável</TableHead>
                      <TableHead>Data</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {itensCancelados.length > 0 ? (
                      itensCancelados.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell>{item.nome}</TableCell>
                          <TableCell>{item.quantidade}</TableCell>
                          <TableCell>{formatCurrency(item.total)}</TableCell>
                          <TableCell>
                            {item.motivoCancelamento || 'Não informado'}
                          </TableCell>
                          <TableCell>{item.usuarioNome}</TableCell>
                          <TableCell>{formatDateTime(item.criadoEm)}</TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center text-muted-foreground">
                          Nenhum item cancelado
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Fiscal */}
          <TabsContent value="fiscal" className="space-y-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Relatório Fiscal (NFC-e)</CardTitle>
                  <CardDescription>Comprovantes fiscais emitidos</CardDescription>
                </div>
                <Button variant="outline" onClick={() => handleExport('fiscal')}>
                  <Download className="mr-2 h-4 w-4" />
                  Exportar
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Comandas</TableHead>
                      <TableHead>Forma de Pagamento</TableHead>
                      <TableHead>Operador</TableHead>
                      <TableHead>Data</TableHead>
                      <TableHead className="text-right">Valor</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockPagamentos
                      .filter((p) => p.comprovante === 'fiscal')
                      .map((pagamento) => (
                        <TableRow key={pagamento.id}>
                          <TableCell className="font-mono">#{pagamento.id}</TableCell>
                          <TableCell>
                            {pagamento.comandaIds.map((id) => `#${id}`).join(', ')}
                          </TableCell>
                          <TableCell>
                            {formaPagamentoLabels[pagamento.formaPagamento]}
                          </TableCell>
                          <TableCell>{pagamento.usuarioNome}</TableCell>
                          <TableCell>{formatDateTime(pagamento.criadoEm)}</TableCell>
                          <TableCell className="text-right font-semibold">
                            {formatCurrency(pagamento.valor)}
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Não Fiscal */}
          <TabsContent value="nao-fiscal" className="space-y-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Relatório Não Fiscal</CardTitle>
                  <CardDescription>Comprovantes não fiscais emitidos</CardDescription>
                </div>
                <Button variant="outline" onClick={() => handleExport('não fiscal')}>
                  <Download className="mr-2 h-4 w-4" />
                  Exportar
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Comandas</TableHead>
                      <TableHead>Forma de Pagamento</TableHead>
                      <TableHead>Operador</TableHead>
                      <TableHead>Data</TableHead>
                      <TableHead className="text-right">Valor</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockPagamentos
                      .filter((p) => p.comprovante === 'nao-fiscal')
                      .map((pagamento) => (
                        <TableRow key={pagamento.id}>
                          <TableCell className="font-mono">#{pagamento.id}</TableCell>
                          <TableCell>
                            {pagamento.comandaIds.map((id) => `#${id}`).join(', ')}
                          </TableCell>
                          <TableCell>
                            {formaPagamentoLabels[pagamento.formaPagamento]}
                          </TableCell>
                          <TableCell>{pagamento.usuarioNome}</TableCell>
                          <TableCell>{formatDateTime(pagamento.criadoEm)}</TableCell>
                          <TableCell className="text-right font-semibold">
                            {formatCurrency(pagamento.valor)}
                          </TableCell>
                        </TableRow>
                      )) || (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center text-muted-foreground">
                          Nenhum comprovante não fiscal
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
