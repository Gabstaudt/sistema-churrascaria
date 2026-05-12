// Tipos do Sistema de Churrascaria

export type UserRole = 'administrador' | 'caixa' | 'garcom' | 'porteiro' | 'balanca'

export interface User {
  id: string
  codigo: string
  nome: string
  senha: string
  perfil: UserRole
  ativo: boolean
  criadoEm: string
  avatar?: string
}

export type ComandaStatus = 'aberta' | 'paga' | 'pendente' | 'bloqueada'

export interface ItemComanda {
  id: string
  nome: string
  quantidade: number
  precoUnitario: number
  total: number
  usuarioId: string
  usuarioNome: string
  tipo: 'balanca' | 'avulso' | 'bebida' | 'sobremesa'
  cancelado: boolean
  motivoCancelamento?: string
  criadoEm: string
  peso?: number // em kg para itens da balança
}

export interface Comanda {
  id: string
  numero: string
  qrCode: string
  codigoBarras: string
  status: ComandaStatus
  itens: ItemComanda[]
  total: number
  criadoEm: string
  fechadoEm?: string
  usuarioResponsavel: string
  mesa?: string
}

export type FormaPagamento = 'dinheiro' | 'credito' | 'debito' | 'pix' | 'voucher'

export interface Pagamento {
  id: string
  comandaIds: string[]
  valor: number
  formaPagamento: FormaPagamento
  troco?: number
  usuarioId: string
  usuarioNome: string
  criadoEm: string
  comprovante: 'fiscal' | 'nao-fiscal'
}

export type AcaoAuditoria = 
  | 'login'
  | 'logout'
  | 'criar_comanda'
  | 'adicionar_item'
  | 'remover_item'
  | 'cancelar_item'
  | 'lancar_peso'
  | 'juntar_comandas'
  | 'pagamento_parcial'
  | 'pagamento_total'
  | 'liberar_saida'
  | 'bloquear_saida'
  | 'criar_usuario'
  | 'editar_usuario'
  | 'desativar_usuario'

export interface RegistroAuditoria {
  id: string
  usuarioId: string
  usuarioNome: string
  usuarioCodigo: string
  perfil: UserRole
  acao: AcaoAuditoria
  descricao: string
  comandaId?: string
  comandaNumero?: string
  valorAnterior?: string
  valorNovo?: string
  motivoCancelamento?: string
  criadoEm: string
}

export interface ItemCardapio {
  id: string
  nome: string
  categoria: 'buffet' | 'bebida' | 'sobremesa' | 'avulso'
  preco: number
  precoKg?: number
  ativo: boolean
}

export interface Boleto {
  id: string
  numero: string
  valor: number
  dataVencimento: string
  dataPagamento?: string
  status: 'pendente' | 'pago' | 'vencido'
  descricao: string
}

export interface ContatoAgenda {
  id: string
  nome: string
  telefone: string
  email?: string
  empresa?: string
  observacao?: string
}

export interface TarefaDia {
  id: string
  titulo: string
  descricao?: string
  concluida: boolean
  prioridade: 'baixa' | 'media' | 'alta'
  data: string
}

export interface EventoCalendario {
  id: string
  titulo: string
  descricao?: string
  dataInicio: string
  dataFim?: string
  tipo: 'reserva' | 'evento' | 'lembrete'
}

export interface VendaDia {
  data: string
  total: number
  quantidade: number
  formaPagamento: Record<FormaPagamento, number>
}

export interface DashboardData {
  totalVendasDia: number
  comandasAbertas: number
  comandasPagas: number
  itensCancelados: number
  usuariosAtivos: number
  vendasPorFormaPagamento: Record<FormaPagamento, number>
  vendasUltimos7Dias: VendaDia[]
}
