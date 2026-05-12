'use client'

import { useAuth } from '@/contexts/auth-context'
import { useComanda } from '@/contexts/comanda-context'
import { mockDashboardData, mockUsers } from '@/lib/mock-data'
import { formatCurrency, formatDate } from '@/lib/formatters'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { AppHeader } from '@/components/app-header'
import { ComandaStatusBadge } from '@/components/comanda-status-badge'
import {
  DollarSign,
  Receipt,
  Users,
  XCircle,
  TrendingUp,
  CreditCard,
  Banknote,
  QrCode,
  Ticket,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts'

const formaPagamentoLabels: Record<string, string> = {
  dinheiro: 'Dinheiro',
  credito: 'Crédito',
  debito: 'Débito',
  pix: 'PIX',
  voucher: 'Voucher',
}

const formaPagamentoIcons: Record<string, React.ReactNode> = {
  dinheiro: <Banknote className="h-4 w-4" />,
  credito: <CreditCard className="h-4 w-4" />,
  debito: <CreditCard className="h-4 w-4" />,
  pix: <QrCode className="h-4 w-4" />,
  voucher: <Ticket className="h-4 w-4" />,
}

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))']

export default function AdminDashboard() {
  const { user } = useAuth()
  const { comandas, getComandasAbertas, getComandasPagas } = useComanda()

  const comandasAbertas = getComandasAbertas()
  const comandasPagas = getComandasPagas()
  const usuariosAtivos = mockUsers.filter((u) => u.ativo).length

  const totalVendasDia = comandasPagas.reduce((sum, c) => sum + c.total, 0)
  const itensCancelados = comandas.flatMap((c) => c.itens).filter((i) => i.cancelado).length

  const chartData = mockDashboardData.vendasUltimos7Dias.map((d) => ({
    data: formatDate(d.data).slice(0, 5),
    total: d.total,
    quantidade: d.quantidade,
  }))

  const pieData = Object.entries(mockDashboardData.vendasPorFormaPagamento).map(([key, value]) => ({
    name: formaPagamentoLabels[key],
    value,
  }))

  const stats = [
    {
      title: 'Vendas do Dia',
      value: formatCurrency(totalVendasDia || mockDashboardData.totalVendasDia),
      icon: <DollarSign className="h-5 w-5" />,
      trend: '+12.5%',
      trendUp: true,
    },
    {
      title: 'Comandas Abertas',
      value: comandasAbertas.length.toString(),
      icon: <Receipt className="h-5 w-5" />,
      description: 'Em andamento',
    },
    {
      title: 'Comandas Pagas',
      value: comandasPagas.length.toString(),
      icon: <Receipt className="h-5 w-5" />,
      trend: '+8.2%',
      trendUp: true,
    },
    {
      title: 'Itens Cancelados',
      value: itensCancelados.toString(),
      icon: <XCircle className="h-5 w-5" />,
      trend: '-3.1%',
      trendUp: false,
    },
    {
      title: 'Usuários Ativos',
      value: usuariosAtivos.toString(),
      icon: <Users className="h-5 w-5" />,
      description: 'No sistema',
    },
  ]

  return (
    <div className="flex flex-col">
      <AppHeader title={`Olá, ${user?.nome.split(' ')[0]}!`} />

      <div className="flex-1 space-y-6 p-6">
        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          {stats.map((stat, index) => (
            <Card key={index}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <div className="rounded-lg bg-primary/10 p-2 text-primary">
                  {stat.icon}
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                {stat.trend && (
                  <p className={`flex items-center text-xs ${stat.trendUp ? 'text-success' : 'text-destructive'}`}>
                    {stat.trendUp ? (
                      <ArrowUpRight className="mr-1 h-3 w-3" />
                    ) : (
                      <ArrowDownRight className="mr-1 h-3 w-3" />
                    )}
                    {stat.trend} vs ontem
                  </p>
                )}
                {stat.description && (
                  <p className="text-xs text-muted-foreground">{stat.description}</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Sales Chart */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Vendas dos Últimos 7 Dias
              </CardTitle>
              <CardDescription>Total de vendas por dia</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="data" className="text-xs" />
                    <YAxis className="text-xs" tickFormatter={(value) => `R$${value}`} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        borderColor: 'hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                      formatter={(value: number) => [formatCurrency(value), 'Total']}
                    />
                    <Area
                      type="monotone"
                      dataKey="total"
                      stroke="hsl(var(--primary))"
                      fillOpacity={1}
                      fill="url(#colorTotal)"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Payment Methods Pie Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Formas de Pagamento</CardTitle>
              <CardDescription>Distribuição do dia</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {pieData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        borderColor: 'hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                      formatter={(value: number) => [formatCurrency(value), '']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 space-y-2">
                {Object.entries(mockDashboardData.vendasPorFormaPagamento).map(([key, value], index) => (
                  <div key={key} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                      />
                      <span className="flex items-center gap-1 text-muted-foreground">
                        {formaPagamentoIcons[key]}
                        {formaPagamentoLabels[key]}
                      </span>
                    </div>
                    <span className="font-medium">{formatCurrency(value)}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Orders */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Comandas Abertas</CardTitle>
              <CardDescription>Comandas em andamento</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {comandasAbertas.slice(0, 5).map((comanda) => (
                  <div
                    key={comanda.id}
                    className="flex items-center justify-between rounded-lg border border-border p-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 font-mono text-sm font-bold text-primary">
                        #{comanda.numero}
                      </div>
                      <div>
                        <p className="text-sm font-medium">Mesa {comanda.mesa || '-'}</p>
                        <p className="text-xs text-muted-foreground">
                          {comanda.itens.filter((i) => !i.cancelado).length} itens
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{formatCurrency(comanda.total)}</p>
                      <ComandaStatusBadge status={comanda.status} />
                    </div>
                  </div>
                ))}
                {comandasAbertas.length === 0 && (
                  <p className="py-8 text-center text-sm text-muted-foreground">
                    Nenhuma comanda aberta
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Comandas Recentes</CardTitle>
              <CardDescription>Últimas comandas pagas</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {comandasPagas.slice(0, 5).map((comanda) => (
                  <div
                    key={comanda.id}
                    className="flex items-center justify-between rounded-lg border border-border p-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10 font-mono text-sm font-bold text-success">
                        #{comanda.numero}
                      </div>
                      <div>
                        <p className="text-sm font-medium">Mesa {comanda.mesa || '-'}</p>
                        <p className="text-xs text-muted-foreground">
                          {comanda.itens.filter((i) => !i.cancelado).length} itens
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{formatCurrency(comanda.total)}</p>
                      <ComandaStatusBadge status={comanda.status} />
                    </div>
                  </div>
                ))}
                {comandasPagas.length === 0 && (
                  <p className="py-8 text-center text-sm text-muted-foreground">
                    Nenhuma comanda paga
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
