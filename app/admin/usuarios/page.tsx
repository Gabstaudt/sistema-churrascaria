'use client'

import { useState } from 'react'
import { mockUsers } from '@/lib/mock-data'
import { formatDateTime } from '@/lib/formatters'
import { AppHeader } from '@/components/app-header'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Users,
  Plus,
  MoreHorizontal,
  Pencil,
  UserX,
  UserCheck,
  ShieldCheck,
  CreditCard,
  UtensilsCrossed,
  DoorOpen,
  Scale,
} from 'lucide-react'
import type { User, UserRole } from '@/lib/types'
import { toast } from 'sonner'

const perfilIcons: Record<UserRole, React.ReactNode> = {
  administrador: <ShieldCheck className="h-4 w-4" />,
  caixa: <CreditCard className="h-4 w-4" />,
  garcom: <UtensilsCrossed className="h-4 w-4" />,
  porteiro: <DoorOpen className="h-4 w-4" />,
  balanca: <Scale className="h-4 w-4" />,
}

const perfilLabels: Record<UserRole, string> = {
  administrador: 'Administrador',
  caixa: 'Caixa',
  garcom: 'Garçom',
  porteiro: 'Porteiro',
  balanca: 'Balança',
}

export default function UsuariosPage() {
  const [usuarios, setUsuarios] = useState<User[]>(mockUsers)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [formData, setFormData] = useState({
    nome: '',
    codigo: '',
    senha: '',
    perfil: '' as UserRole | '',
  })

  const handleOpenDialog = (user?: User) => {
    if (user) {
      setEditingUser(user)
      setFormData({
        nome: user.nome,
        codigo: user.codigo,
        senha: '',
        perfil: user.perfil,
      })
    } else {
      setEditingUser(null)
      setFormData({
        nome: '',
        codigo: '',
        senha: '',
        perfil: '',
      })
    }
    setDialogOpen(true)
  }

  const handleSave = () => {
    if (!formData.nome || !formData.codigo || !formData.perfil) {
      toast.error('Preencha todos os campos obrigatórios')
      return
    }

    if (editingUser) {
      setUsuarios((prev) =>
        prev.map((u) =>
          u.id === editingUser.id
            ? {
                ...u,
                nome: formData.nome,
                codigo: formData.codigo,
                perfil: formData.perfil as UserRole,
                ...(formData.senha && { senha: formData.senha }),
              }
            : u
        )
      )
      toast.success('Usuário atualizado com sucesso!')
    } else {
      if (!formData.senha) {
        toast.error('A senha é obrigatória para novos usuários')
        return
      }
      const novoUsuario: User = {
        id: Date.now().toString(),
        nome: formData.nome,
        codigo: formData.codigo,
        senha: formData.senha,
        perfil: formData.perfil as UserRole,
        ativo: true,
        criadoEm: new Date().toISOString(),
      }
      setUsuarios((prev) => [...prev, novoUsuario])
      toast.success('Usuário criado com sucesso!')
    }

    setDialogOpen(false)
  }

  const handleToggleStatus = (userId: string) => {
    setUsuarios((prev) =>
      prev.map((u) =>
        u.id === userId ? { ...u, ativo: !u.ativo } : u
      )
    )
    toast.success('Status do usuário alterado!')
  }

  return (
    <div className="flex flex-col">
      <AppHeader title="Usuários" />

      <div className="flex-1 space-y-6 p-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Gerenciar Usuários
              </CardTitle>
              <CardDescription>
                {usuarios.length} usuário(s) cadastrado(s)
              </CardDescription>
            </div>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => handleOpenDialog()}>
                  <Plus className="mr-2 h-4 w-4" />
                  Novo Usuário
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>
                    {editingUser ? 'Editar Usuário' : 'Novo Usuário'}
                  </DialogTitle>
                  <DialogDescription>
                    {editingUser
                      ? 'Atualize os dados do usuário'
                      : 'Preencha os dados para criar um novo usuário'}
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="nome">Nome Completo</Label>
                    <Input
                      id="nome"
                      value={formData.nome}
                      onChange={(e) =>
                        setFormData({ ...formData, nome: e.target.value })
                      }
                      placeholder="Ex: João da Silva"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="codigo">Código</Label>
                    <Input
                      id="codigo"
                      value={formData.codigo}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          codigo: e.target.value.toUpperCase(),
                        })
                      }
                      placeholder="Ex: CX002"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="senha">
                      Senha {editingUser && '(deixe em branco para manter)'}
                    </Label>
                    <Input
                      id="senha"
                      type="password"
                      value={formData.senha}
                      onChange={(e) =>
                        setFormData({ ...formData, senha: e.target.value })
                      }
                      placeholder="******"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="perfil">Perfil</Label>
                    <Select
                      value={formData.perfil}
                      onValueChange={(value) =>
                        setFormData({ ...formData, perfil: value as UserRole })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o perfil" />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(perfilLabels).map(([value, label]) => (
                          <SelectItem key={value} value={value}>
                            <div className="flex items-center gap-2">
                              {perfilIcons[value as UserRole]}
                              {label}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <DialogFooter>
                  <Button variant="outline" onClick={() => setDialogOpen(false)}>
                    Cancelar
                  </Button>
                  <Button onClick={handleSave}>Salvar</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Usuário</TableHead>
                  <TableHead>Código</TableHead>
                  <TableHead>Perfil</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Criado em</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {usuarios.map((usuario) => (
                  <TableRow key={usuario.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="bg-primary/10 text-primary">
                            {usuario.nome
                              .split(' ')
                              .map((n) => n[0])
                              .join('')
                              .slice(0, 2)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium">{usuario.nome}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <code className="rounded bg-muted px-2 py-1 text-sm">
                        {usuario.codigo}
                      </code>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {perfilIcons[usuario.perfil]}
                        <span>{perfilLabels[usuario.perfil]}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={usuario.ativo ? 'default' : 'secondary'}
                        className={
                          usuario.ativo
                            ? 'bg-success text-success-foreground'
                            : ''
                        }
                      >
                        {usuario.ativo ? 'Ativo' : 'Inativo'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDateTime(usuario.criadoEm)}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleOpenDialog(usuario)}>
                            <Pencil className="mr-2 h-4 w-4" />
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleToggleStatus(usuario.id)}>
                            {usuario.ativo ? (
                              <>
                                <UserX className="mr-2 h-4 w-4" />
                                Desativar
                              </>
                            ) : (
                              <>
                                <UserCheck className="mr-2 h-4 w-4" />
                                Ativar
                              </>
                            )}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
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
