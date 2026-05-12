'use client'

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import type {
  Comanda,
  ItemComanda,
  ComandaStatus,
  RegistroAuditoria,
  AcaoAuditoria,
  UserRole,
  FormaPagamento,
  Pagamento,
} from '@/lib/types'
import { mockComandas, mockAuditoria, mockPagamentos, PRECO_KG } from '@/lib/mock-data'

interface ComandaContextType {
  comandas: Comanda[]
  auditoria: RegistroAuditoria[]
  pagamentos: Pagamento[]
  getComandaByNumero: (numero: string) => Comanda | undefined
  getComandaByQrCode: (qrCode: string) => Comanda | undefined
  getComandaByCodigoBarras: (codigo: string) => Comanda | undefined
  buscarComanda: (termo: string) => Comanda | undefined
  adicionarItem: (
    comandaId: string,
    item: Omit<ItemComanda, 'id' | 'criadoEm' | 'cancelado'>
  ) => void
  removerItem: (comandaId: string, itemId: string) => void
  cancelarItem: (comandaId: string, itemId: string, motivo: string) => void
  lancarPeso: (
    comandaId: string,
    pesoBruto: number,
    tara: number,
    usuarioId: string,
    usuarioNome: string
  ) => { pesoLiquido: number; valor: number }
  juntarComandas: (comandaIds: string[]) => Comanda
  realizarPagamento: (
    comandaIds: string[],
    formaPagamento: FormaPagamento,
    valorPago: number,
    usuarioId: string,
    usuarioNome: string,
    comprovante: 'fiscal' | 'nao-fiscal'
  ) => { success: boolean; troco?: number }
  atualizarStatusComanda: (comandaId: string, status: ComandaStatus) => void
  registrarAuditoria: (
    usuarioId: string,
    usuarioNome: string,
    usuarioCodigo: string,
    perfil: UserRole,
    acao: AcaoAuditoria,
    descricao: string,
    comandaId?: string,
    comandaNumero?: string,
    valorAnterior?: string,
    valorNovo?: string,
    motivoCancelamento?: string
  ) => void
  getComandaStatusLabel: (status: ComandaStatus) => string
  getComandasAbertas: () => Comanda[]
  getComandasPagas: () => Comanda[]
}

const ComandaContext = createContext<ComandaContextType | undefined>(undefined)

export function ComandaProvider({ children }: { children: ReactNode }) {
  const [comandas, setComandas] = useState<Comanda[]>(mockComandas)
  const [auditoria, setAuditoria] = useState<RegistroAuditoria[]>(mockAuditoria)
  const [pagamentos, setPagamentos] = useState<Pagamento[]>(mockPagamentos)

  const getComandaByNumero = useCallback(
    (numero: string) => comandas.find((c) => c.numero === numero),
    [comandas]
  )

  const getComandaByQrCode = useCallback(
    (qrCode: string) => comandas.find((c) => c.qrCode === qrCode),
    [comandas]
  )

  const getComandaByCodigoBarras = useCallback(
    (codigo: string) => comandas.find((c) => c.codigoBarras === codigo),
    [comandas]
  )

  const buscarComanda = useCallback(
    (termo: string) => {
      const termoLower = termo.toLowerCase().trim()
      return comandas.find(
        (c) =>
          c.numero === termoLower ||
          c.numero.padStart(3, '0') === termoLower.padStart(3, '0') ||
          c.qrCode.toLowerCase() === termoLower ||
          c.codigoBarras === termoLower
      )
    },
    [comandas]
  )

  const calcularTotalComanda = (itens: ItemComanda[]) => {
    return itens
      .filter((item) => !item.cancelado)
      .reduce((sum, item) => sum + item.total, 0)
  }

  const adicionarItem = useCallback(
    (comandaId: string, item: Omit<ItemComanda, 'id' | 'criadoEm' | 'cancelado'>) => {
      setComandas((prev) =>
        prev.map((comanda) => {
          if (comanda.id === comandaId && comanda.status !== 'paga' && comanda.status !== 'bloqueada') {
            const novoItem: ItemComanda = {
              ...item,
              id: Date.now().toString(),
              criadoEm: new Date().toISOString(),
              cancelado: false,
            }
            const novosItens = [...comanda.itens, novoItem]
            return {
              ...comanda,
              itens: novosItens,
              total: calcularTotalComanda(novosItens),
            }
          }
          return comanda
        })
      )
    },
    []
  )

  const removerItem = useCallback((comandaId: string, itemId: string) => {
    setComandas((prev) =>
      prev.map((comanda) => {
        if (comanda.id === comandaId && comanda.status !== 'paga' && comanda.status !== 'bloqueada') {
          const novosItens = comanda.itens.filter((item) => item.id !== itemId)
          return {
            ...comanda,
            itens: novosItens,
            total: calcularTotalComanda(novosItens),
          }
        }
        return comanda
      })
    )
  }, [])

  const cancelarItem = useCallback((comandaId: string, itemId: string, motivo: string) => {
    setComandas((prev) =>
      prev.map((comanda) => {
        if (comanda.id === comandaId) {
          const novosItens = comanda.itens.map((item) =>
            item.id === itemId
              ? { ...item, cancelado: true, motivoCancelamento: motivo }
              : item
          )
          return {
            ...comanda,
            itens: novosItens,
            total: calcularTotalComanda(novosItens),
          }
        }
        return comanda
      })
    )
  }, [])

  const lancarPeso = useCallback(
    (
      comandaId: string,
      pesoBruto: number,
      tara: number,
      usuarioId: string,
      usuarioNome: string
    ) => {
      const pesoLiquido = pesoBruto - tara
      const valor = pesoLiquido * PRECO_KG

      const novoItem: ItemComanda = {
        id: Date.now().toString(),
        nome: 'Buffet por Kg',
        quantidade: 1,
        precoUnitario: valor,
        total: valor,
        usuarioId,
        usuarioNome,
        tipo: 'balanca',
        cancelado: false,
        criadoEm: new Date().toISOString(),
        peso: pesoLiquido,
      }

      setComandas((prev) =>
        prev.map((comanda) => {
          if (comanda.id === comandaId && comanda.status !== 'paga' && comanda.status !== 'bloqueada') {
            const novosItens = [...comanda.itens, novoItem]
            return {
              ...comanda,
              itens: novosItens,
              total: calcularTotalComanda(novosItens),
            }
          }
          return comanda
        })
      )

      return { pesoLiquido, valor }
    },
    []
  )

  const juntarComandas = useCallback(
    (comandaIds: string[]) => {
      const comandasParaJuntar = comandas.filter((c) => comandaIds.includes(c.id))
      const todosItens = comandasParaJuntar.flatMap((c) => c.itens)
      const totalJunto = calcularTotalComanda(todosItens)

      const comandaJunta: Comanda = {
        id: Date.now().toString(),
        numero: (parseInt(comandas[comandas.length - 1]?.numero || '0') + 1)
          .toString()
          .padStart(3, '0'),
        qrCode: `COMANDA${Date.now()}`,
        codigoBarras: `789${Date.now()}`,
        status: 'aberta',
        itens: todosItens,
        total: totalJunto,
        criadoEm: new Date().toISOString(),
        usuarioResponsavel: 'Sistema',
      }

      setComandas((prev) => [
        ...prev.filter((c) => !comandaIds.includes(c.id)),
        comandaJunta,
      ])

      return comandaJunta
    },
    [comandas]
  )

  const realizarPagamento = useCallback(
    (
      comandaIds: string[],
      formaPagamento: FormaPagamento,
      valorPago: number,
      usuarioId: string,
      usuarioNome: string,
      comprovante: 'fiscal' | 'nao-fiscal'
    ) => {
      const comandasParaPagar = comandas.filter((c) => comandaIds.includes(c.id))
      const totalAPagar = comandasParaPagar.reduce((sum, c) => sum + c.total, 0)

      if (valorPago < totalAPagar && formaPagamento === 'dinheiro') {
        return { success: false }
      }

      const troco = formaPagamento === 'dinheiro' ? valorPago - totalAPagar : undefined

      const novoPagamento: Pagamento = {
        id: Date.now().toString(),
        comandaIds,
        valor: totalAPagar,
        formaPagamento,
        troco,
        usuarioId,
        usuarioNome,
        criadoEm: new Date().toISOString(),
        comprovante,
      }

      setPagamentos((prev) => [...prev, novoPagamento])

      setComandas((prev) =>
        prev.map((comanda) =>
          comandaIds.includes(comanda.id)
            ? {
                ...comanda,
                status: 'paga' as ComandaStatus,
                fechadoEm: new Date().toISOString(),
              }
            : comanda
        )
      )

      return { success: true, troco }
    },
    [comandas]
  )

  const atualizarStatusComanda = useCallback((comandaId: string, status: ComandaStatus) => {
    setComandas((prev) =>
      prev.map((comanda) =>
        comanda.id === comandaId ? { ...comanda, status } : comanda
      )
    )
  }, [])

  const registrarAuditoria = useCallback(
    (
      usuarioId: string,
      usuarioNome: string,
      usuarioCodigo: string,
      perfil: UserRole,
      acao: AcaoAuditoria,
      descricao: string,
      comandaId?: string,
      comandaNumero?: string,
      valorAnterior?: string,
      valorNovo?: string,
      motivoCancelamento?: string
    ) => {
      const novoRegistro: RegistroAuditoria = {
        id: Date.now().toString(),
        usuarioId,
        usuarioNome,
        usuarioCodigo,
        perfil,
        acao,
        descricao,
        comandaId,
        comandaNumero,
        valorAnterior,
        valorNovo,
        motivoCancelamento,
        criadoEm: new Date().toISOString(),
      }

      setAuditoria((prev) => [novoRegistro, ...prev])
    },
    []
  )

  const getComandaStatusLabel = useCallback((status: ComandaStatus) => {
    const labels: Record<ComandaStatus, string> = {
      aberta: 'Aberta',
      paga: 'Paga',
      pendente: 'Pendente',
      bloqueada: 'Bloqueada',
    }
    return labels[status]
  }, [])

  const getComandasAbertas = useCallback(
    () => comandas.filter((c) => c.status === 'aberta' || c.status === 'pendente'),
    [comandas]
  )

  const getComandasPagas = useCallback(
    () => comandas.filter((c) => c.status === 'paga'),
    [comandas]
  )

  return (
    <ComandaContext.Provider
      value={{
        comandas,
        auditoria,
        pagamentos,
        getComandaByNumero,
        getComandaByQrCode,
        getComandaByCodigoBarras,
        buscarComanda,
        adicionarItem,
        removerItem,
        cancelarItem,
        lancarPeso,
        juntarComandas,
        realizarPagamento,
        atualizarStatusComanda,
        registrarAuditoria,
        getComandaStatusLabel,
        getComandasAbertas,
        getComandasPagas,
      }}
    >
      {children}
    </ComandaContext.Provider>
  )
}

export function useComanda() {
  const context = useContext(ComandaContext)
  if (context === undefined) {
    throw new Error('useComanda must be used within a ComandaProvider')
  }
  return context
}
