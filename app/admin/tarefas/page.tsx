'use client'

import { useState } from 'react'
import { mockTarefas } from '@/lib/mock-data'
import { AppHeader } from '@/components/app-header'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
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
import { CheckSquare, Plus, Trash2, AlertCircle, Clock, CheckCircle } from 'lucide-react'
import type { TarefaDia } from '@/lib/types'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

const prioridadeConfig = {
  baixa: { label: 'Baixa', color: 'bg-muted text-muted-foreground' },
  media: { label: 'Média', color: 'bg-warning/10 text-warning-foreground border-warning' },
  alta: { label: 'Alta', color: 'bg-destructive/10 text-destructive border-destructive' },
}

export default function TarefasPage() {
  const [tarefas, setTarefas] = useState<TarefaDia[]>(mockTarefas)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [formData, setFormData] = useState({
    titulo: '',
    descricao: '',
    prioridade: 'media' as 'baixa' | 'media' | 'alta',
  })

  const tarefasPendentes = tarefas.filter((t) => !t.concluida)
  const tarefasConcluidas = tarefas.filter((t) => t.concluida)

  const handleAddTarefa = () => {
    if (!formData.titulo) {
      toast.error('Título é obrigatório')
      return
    }

    const novaTarefa: TarefaDia = {
      id: Date.now().toString(),
      titulo: formData.titulo,
      descricao: formData.descricao || undefined,
      concluida: false,
      prioridade: formData.prioridade,
      data: new Date().toISOString().split('T')[0],
    }

    setTarefas((prev) => [novaTarefa, ...prev])
    setDialogOpen(false)
    setFormData({ titulo: '', descricao: '', prioridade: 'media' })
    toast.success('Tarefa adicionada!')
  }

  const handleToggleTarefa = (id: string) => {
    setTarefas((prev) =>
      prev.map((t) => (t.id === id ? { ...t, concluida: !t.concluida } : t))
    )
  }

  const handleDeleteTarefa = (id: string) => {
    setTarefas((prev) => prev.filter((t) => t.id !== id))
    toast.success('Tarefa removida!')
  }

  return (
    <div className="flex flex-col">
      <AppHeader title="Tarefas do Dia" />

      <div className="flex-1 space-y-6 p-6">
        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Pendentes
              </CardTitle>
              <Clock className="h-5 w-5 text-warning" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{tarefasPendentes.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Concluídas
              </CardTitle>
              <CheckCircle className="h-5 w-5 text-success" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{tarefasConcluidas.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Alta Prioridade
              </CardTitle>
              <AlertCircle className="h-5 w-5 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {tarefasPendentes.filter((t) => t.prioridade === 'alta').length}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tasks */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <CheckSquare className="h-5 w-5" />
                Lista de Tarefas
              </CardTitle>
              <CardDescription>
                Gerencie suas tarefas do dia
              </CardDescription>
            </div>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Nova Tarefa
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Nova Tarefa</DialogTitle>
                  <DialogDescription>
                    Adicione uma nova tarefa à sua lista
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
                      placeholder="O que precisa ser feito?"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="descricao">Descrição (opcional)</Label>
                    <Textarea
                      id="descricao"
                      value={formData.descricao}
                      onChange={(e) =>
                        setFormData({ ...formData, descricao: e.target.value })
                      }
                      placeholder="Detalhes adicionais"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="prioridade">Prioridade</Label>
                    <Select
                      value={formData.prioridade}
                      onValueChange={(v) =>
                        setFormData({
                          ...formData,
                          prioridade: v as 'baixa' | 'media' | 'alta',
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione a prioridade" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="baixa">Baixa</SelectItem>
                        <SelectItem value="media">Média</SelectItem>
                        <SelectItem value="alta">Alta</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <DialogFooter>
                  <Button variant="outline" onClick={() => setDialogOpen(false)}>
                    Cancelar
                  </Button>
                  <Button onClick={handleAddTarefa}>Adicionar</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Pending Tasks */}
              <div className="space-y-2">
                <h3 className="text-sm font-medium text-muted-foreground">Pendentes</h3>
                {tarefasPendentes.length > 0 ? (
                  <div className="space-y-2">
                    {tarefasPendentes.map((tarefa) => (
                      <div
                        key={tarefa.id}
                        className="flex items-start gap-3 rounded-lg border border-border p-4"
                      >
                        <Checkbox
                          id={`tarefa-${tarefa.id}`}
                          checked={tarefa.concluida}
                          onCheckedChange={() => handleToggleTarefa(tarefa.id)}
                          className="mt-1"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <label
                              htmlFor={`tarefa-${tarefa.id}`}
                              className="font-medium cursor-pointer"
                            >
                              {tarefa.titulo}
                            </label>
                            <Badge
                              variant="outline"
                              className={cn(prioridadeConfig[tarefa.prioridade].color)}
                            >
                              {prioridadeConfig[tarefa.prioridade].label}
                            </Badge>
                          </div>
                          {tarefa.descricao && (
                            <p className="mt-1 text-sm text-muted-foreground">
                              {tarefa.descricao}
                            </p>
                          )}
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteTarefa(tarefa.id)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="py-4 text-center text-sm text-muted-foreground">
                    Nenhuma tarefa pendente
                  </p>
                )}
              </div>

              {/* Completed Tasks */}
              {tarefasConcluidas.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-sm font-medium text-muted-foreground">Concluídas</h3>
                  <div className="space-y-2">
                    {tarefasConcluidas.map((tarefa) => (
                      <div
                        key={tarefa.id}
                        className="flex items-start gap-3 rounded-lg border border-border bg-muted/30 p-4 opacity-60"
                      >
                        <Checkbox
                          id={`tarefa-${tarefa.id}`}
                          checked={tarefa.concluida}
                          onCheckedChange={() => handleToggleTarefa(tarefa.id)}
                          className="mt-1"
                        />
                        <div className="flex-1">
                          <label
                            htmlFor={`tarefa-${tarefa.id}`}
                            className="font-medium line-through cursor-pointer"
                          >
                            {tarefa.titulo}
                          </label>
                          {tarefa.descricao && (
                            <p className="mt-1 text-sm text-muted-foreground line-through">
                              {tarefa.descricao}
                            </p>
                          )}
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteTarefa(tarefa.id)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
