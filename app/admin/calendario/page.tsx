'use client'

import { useState } from 'react'
import { mockEventos } from '@/lib/mock-data'
import { formatDate, formatDateTime, formatTime } from '@/lib/formatters'
import { AppHeader } from '@/components/app-header'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Calendar } from '@/components/ui/calendar'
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  CalendarDays,
  Plus,
  Clock,
  Users,
  Bell,
  Trash2,
} from 'lucide-react'
import type { EventoCalendario } from '@/lib/types'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

const tipoConfig = {
  reserva: { label: 'Reserva', color: 'bg-primary/10 text-primary border-primary', icon: Users },
  evento: { label: 'Evento', color: 'bg-chart-2/10 text-chart-2 border-chart-2', icon: CalendarDays },
  lembrete: { label: 'Lembrete', color: 'bg-warning/10 text-warning-foreground border-warning', icon: Bell },
}

export default function CalendarioPage() {
  const [eventos, setEventos] = useState<EventoCalendario[]>(mockEventos)
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date())
  const [dialogOpen, setDialogOpen] = useState(false)
  const [formData, setFormData] = useState({
    titulo: '',
    descricao: '',
    dataInicio: '',
    horaInicio: '',
    dataFim: '',
    horaFim: '',
    tipo: 'reserva' as 'reserva' | 'evento' | 'lembrete',
  })

  const eventosDoMes = eventos.filter((e) => {
    const eventoDate = new Date(e.dataInicio)
    return (
      selectedDate &&
      eventoDate.getMonth() === selectedDate.getMonth() &&
      eventoDate.getFullYear() === selectedDate.getFullYear()
    )
  })

  const eventosHoje = eventos.filter((e) => {
    const eventoDate = new Date(e.dataInicio)
    const hoje = new Date()
    return (
      eventoDate.getDate() === hoje.getDate() &&
      eventoDate.getMonth() === hoje.getMonth() &&
      eventoDate.getFullYear() === hoje.getFullYear()
    )
  })

  const handleAddEvento = () => {
    if (!formData.titulo || !formData.dataInicio) {
      toast.error('Título e data são obrigatórios')
      return
    }

    const novoEvento: EventoCalendario = {
      id: Date.now().toString(),
      titulo: formData.titulo,
      descricao: formData.descricao || undefined,
      dataInicio: `${formData.dataInicio}T${formData.horaInicio || '00:00'}:00`,
      dataFim: formData.dataFim
        ? `${formData.dataFim}T${formData.horaFim || '23:59'}:00`
        : undefined,
      tipo: formData.tipo,
    }

    setEventos((prev) => [...prev, novoEvento])
    setDialogOpen(false)
    setFormData({
      titulo: '',
      descricao: '',
      dataInicio: '',
      horaInicio: '',
      dataFim: '',
      horaFim: '',
      tipo: 'reserva',
    })
    toast.success('Evento adicionado!')
  }

  const handleDeleteEvento = (id: string) => {
    setEventos((prev) => prev.filter((e) => e.id !== id))
    toast.success('Evento removido!')
  }

  const getDatesWithEvents = () => {
    return eventos.map((e) => new Date(e.dataInicio))
  }

  return (
    <div className="flex flex-col">
      <AppHeader title="Calendário" />

      <div className="flex-1 space-y-6 p-6">
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Calendar */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarDays className="h-5 w-5" />
                Calendário
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                className="rounded-md border"
                modifiers={{
                  hasEvent: getDatesWithEvents(),
                }}
                modifiersStyles={{
                  hasEvent: {
                    backgroundColor: 'hsl(var(--primary) / 0.1)',
                    fontWeight: 'bold',
                  },
                }}
              />
            </CardContent>
          </Card>

          {/* Events */}
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Eventos</CardTitle>
                <CardDescription>
                  {selectedDate
                    ? `${formatDate(selectedDate)} - ${eventosDoMes.length} evento(s)`
                    : 'Selecione uma data'}
                </CardDescription>
              </div>
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Novo Evento
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Novo Evento</DialogTitle>
                    <DialogDescription>
                      Adicione um novo evento ao calendário
                    </DialogDescription>
                  </DialogHeader>

                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="titulo">Título</Label>
                      <Input
                        id="titulo"
                        value={formData.titulo}
                        onChange={(e) =>
                          setFormData({ ...formData, titulo: e.target.value })
                        }
                        placeholder="Nome do evento"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="tipo">Tipo</Label>
                      <Select
                        value={formData.tipo}
                        onValueChange={(v) =>
                          setFormData({
                            ...formData,
                            tipo: v as 'reserva' | 'evento' | 'lembrete',
                          })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione o tipo" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="reserva">Reserva</SelectItem>
                          <SelectItem value="evento">Evento</SelectItem>
                          <SelectItem value="lembrete">Lembrete</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="dataInicio">Data Início</Label>
                        <Input
                          id="dataInicio"
                          type="date"
                          value={formData.dataInicio}
                          onChange={(e) =>
                            setFormData({ ...formData, dataInicio: e.target.value })
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="horaInicio">Hora Início</Label>
                        <Input
                          id="horaInicio"
                          type="time"
                          value={formData.horaInicio}
                          onChange={(e) =>
                            setFormData({ ...formData, horaInicio: e.target.value })
                          }
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="dataFim">Data Fim (opcional)</Label>
                        <Input
                          id="dataFim"
                          type="date"
                          value={formData.dataFim}
                          onChange={(e) =>
                            setFormData({ ...formData, dataFim: e.target.value })
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="horaFim">Hora Fim</Label>
                        <Input
                          id="horaFim"
                          type="time"
                          value={formData.horaFim}
                          onChange={(e) =>
                            setFormData({ ...formData, horaFim: e.target.value })
                          }
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="descricao">Descrição (opcional)</Label>
                      <Textarea
                        id="descricao"
                        value={formData.descricao}
                        onChange={(e) =>
                          setFormData({ ...formData, descricao: e.target.value })
                        }
                        placeholder="Detalhes do evento"
                      />
                    </div>
                  </div>

                  <DialogFooter>
                    <Button variant="outline" onClick={() => setDialogOpen(false)}>
                      Cancelar
                    </Button>
                    <Button onClick={handleAddEvento}>Adicionar</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              {/* Today's Events */}
              {eventosHoje.length > 0 && (
                <div className="mb-6">
                  <h3 className="mb-3 text-sm font-medium text-muted-foreground">Hoje</h3>
                  <div className="space-y-2">
                    {eventosHoje.map((evento) => {
                      const config = tipoConfig[evento.tipo]
                      const Icon = config.icon
                      return (
                        <div
                          key={evento.id}
                          className="flex items-center justify-between rounded-lg border border-border p-4"
                        >
                          <div className="flex items-center gap-3">
                            <div className={cn('rounded-lg p-2', config.color)}>
                              <Icon className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="font-medium">{evento.titulo}</p>
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Clock className="h-3 w-3" />
                                {formatTime(evento.dataInicio)}
                                {evento.dataFim && ` - ${formatTime(evento.dataFim)}`}
                              </div>
                            </div>
                          </div>
                          <Badge variant="outline" className={config.color}>
                            {config.label}
                          </Badge>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* All Events */}
              <div className="space-y-2">
                <h3 className="text-sm font-medium text-muted-foreground">
                  Todos os Eventos do Mês
                </h3>
                {eventosDoMes.length > 0 ? (
                  <div className="space-y-2">
                    {eventosDoMes.map((evento) => {
                      const config = tipoConfig[evento.tipo]
                      const Icon = config.icon
                      return (
                        <div
                          key={evento.id}
                          className="flex items-center justify-between rounded-lg border border-border p-4"
                        >
                          <div className="flex items-center gap-3">
                            <div className={cn('rounded-lg p-2', config.color)}>
                              <Icon className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="font-medium">{evento.titulo}</p>
                              {evento.descricao && (
                                <p className="text-sm text-muted-foreground">
                                  {evento.descricao}
                                </p>
                              )}
                              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <Clock className="h-3 w-3" />
                                {formatDateTime(evento.dataInicio)}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className={config.color}>
                              {config.label}
                            </Badge>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteEvento(evento.id)}
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <p className="py-8 text-center text-sm text-muted-foreground">
                    Nenhum evento este mês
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
