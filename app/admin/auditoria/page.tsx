'use client'

import { useState } from 'react'
import { useComanda } from '@/contexts/comanda-context'
import { formatDateTime } from '@/lib/formatters'
import { AppHeader } from '@/components/app-header'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  History,
  Filter,
  User,
  LogIn,
  LogOut,
  Plus,
  Minus,
  XCircle,
  Scale,
  CreditCard,
  Merge,
  DoorOpen,
} from 'lucide-react'
import type { AcaoAuditoria, UserRole } from '@/lib/types'

const acaoIcons: Record<AcaoAuditoria, React.ReactNode> = {
  login: <LogIn className="h-4 w-4" />,
  logout: <LogOut className="h-4 w-4" />,
  criar_comanda: <Plus className="h-4 w-4" />,
  adicionar_item: <Plus className="h-4 w-4" />,
  remover_item: <Minus className="h-4 w-4" />,
  cancelar_item: <XCircle className="h-4 w-4" />,
  lancar_peso: <Scale className="h-4 w-4" />,
  juntar_comandas: <Merge className="h-4 w-4" />,
  pagamento_parcial: <CreditCard className="h-4 w-4" />,
  pagamento_total: <CreditCard className="h-4 w-4" />,
  liberar_saida: <DoorOpen className="h-4 w-4" />,
  bloquear_saida: <DoorOpen className="h-4 w-4" />,
  criar_usuario: <User className="h-4 w-4" />,
  editar_usuario: <User className="h-4 w-4" />,
  desativar_usuario: <User className="h-4 w-4" />,
}

const acaoLabels: Record<AcaoAuditoria, string> = {
  login: 'Login',
  logout: 'Logout',
  criar_comanda: 'Criar Comanda',
  adicionar_item: 'Adicionar Item',
  remover_item: 'Remover Item',
  cancelar_item: 'Cancelar Item',
  lancar_peso: 'Lançar Peso',
  juntar_comandas: 'Juntar Comandas',
  pagamento_parcial: 'Pagamento Parcial',
  pagamento_total: 'Pagamento Total',
  liberar_saida: 'Liberar Saída',
  bloquear_saida: 'Bloquear Saída',
  criar_usuario: 'Criar Usuário',
  editar_usuario: 'Editar Usuário',
  desativar_usuario: 'Desativar Usuário',
}

const perfilLabels: Record<UserRole, string> = {
  administrador: 'Administrador',
  caixa: 'Caixa',
  garcom: 'Garçom',
  porteiro: 'Porteiro',
  balanca: 'Balança',
}

export default function AuditoriaPage() {
  const { auditoria } = useComanda()
  const [filtroAcao, setFiltroAcao] = useState<AcaoAuditoria | 'todas'>('todas')
  const [filtroPerfil, setFiltroPerfil] = useState<UserRole | 'todos'>('todos')
  const [buscaUsuario, setBuscaUsuario] = useState('')

  const auditoriaFiltrada = auditoria.filter((r) => {
    const matchAcao = filtroAcao === 'todas' || r.acao === filtroAcao
    const matchPerfil = filtroPerfil === 'todos' || r.perfil === filtroPerfil
    const matchUsuario =
      !buscaUsuario ||
      r.usuarioNome.toLowerCase().includes(buscaUsuario.toLowerCase()) ||
      r.usuarioCodigo.toLowerCase().includes(buscaUsuario.toLowerCase())
    return matchAcao && matchPerfil && matchUsuario
  })

  return (
    <div className="flex flex-col">
      <AppHeader title="Auditoria do Sistema" />

      <div className="flex-1 space-y-6 p-6">
        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filtros
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap items-end gap-4">
              <div className="space-y-2">
                <Label>Ação</Label>
                <Select
                  value={filtroAcao}
                  onValueChange={(v) => setFiltroAcao(v as AcaoAuditoria | 'todas')}
                >
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="Todas as ações" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todas">Todas as ações</SelectItem>
                    {Object.entries(acaoLabels).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        <div className="flex items-center gap-2">
                          {acaoIcons[value as AcaoAuditoria]}
                          {label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Perfil</Label>
                <Select
                  value={filtroPerfil}
                  onValueChange={(v) => setFiltroPerfil(v as UserRole | 'todos')}
                >
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Todos os perfis" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todos">Todos os perfis</SelectItem>
                    {Object.entries(perfilLabels).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Usuário</Label>
                <Input
                  placeholder="Nome ou código..."
                  value={buscaUsuario}
                  onChange={(e) => setBuscaUsuario(e.target.value)}
                  className="w-[200px]"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Audit Log */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="h-5 w-5" />
              Registro de Auditoria
            </CardTitle>
            <CardDescription>
              {auditoriaFiltrada.length} registro(s) encontrado(s)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data/Hora</TableHead>
                  <TableHead>Usuário</TableHead>
                  <TableHead>Perfil</TableHead>
                  <TableHead>Ação</TableHead>
                  <TableHead>Descrição</TableHead>
                  <TableHead>Comanda</TableHead>
                  <TableHead>Valor Anterior</TableHead>
                  <TableHead>Valor Novo</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {auditoriaFiltrada.map((registro) => (
                  <TableRow key={registro.id}>
                    <TableCell className="whitespace-nowrap text-muted-foreground">
                      {formatDateTime(registro.criadoEm)}
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{registro.usuarioNome}</p>
                        <code className="text-xs text-muted-foreground">
                          {registro.usuarioCodigo}
                        </code>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {perfilLabels[registro.perfil]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {acaoIcons[registro.acao]}
                        <span>{acaoLabels[registro.acao]}</span>
                      </div>
                    </TableCell>
                    <TableCell className="max-w-[300px]">
                      <p className="truncate text-sm">{registro.descricao}</p>
                      {registro.motivoCancelamento && (
                        <p className="text-xs text-destructive">
                          Motivo: {registro.motivoCancelamento}
                        </p>
                      )}
                    </TableCell>
                    <TableCell>
                      {registro.comandaNumero ? (
                        <code className="rounded bg-muted px-2 py-1 text-sm">
                          #{registro.comandaNumero}
                        </code>
                      ) : (
                        '-'
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {registro.valorAnterior || '-'}
                    </TableCell>
                    <TableCell>{registro.valorNovo || '-'}</TableCell>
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
