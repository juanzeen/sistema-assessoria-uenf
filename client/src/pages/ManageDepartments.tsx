import { useAuth } from "@/_core/hooks/useAuth";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { Loader2, Shield, Building2, Plus, Edit, Trash2, Power, ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";

export default function ManageDepartments() {
  const { user, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState<{ id: number; name: string; description?: string | null } | null>(null);
  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");

  const { data: departments, isLoading, refetch } = trpc.departments.list.useQuery({ activeOnly: false });
  const createMutation = trpc.departments.create.useMutation();
  const updateMutation = trpc.departments.update.useMutation();
  const toggleStatusMutation = trpc.departments.toggleStatus.useMutation();
  const deleteMutation = trpc.departments.delete.useMutation();

  if (authLoading || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <Shield className="h-16 w-16 text-gray-400" />
        <h1 className="text-2xl font-bold">Acesso Restrito</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Apenas administradores podem acessar esta página
        </p>
        <Button onClick={() => setLocation("/")}>Voltar para Início</Button>
      </div>
    );
  }

  const handleCreate = async () => {
    if (!newName.trim()) {
      toast.error("Nome do departamento é obrigatório");
      return;
    }

    try {
      await createMutation.mutateAsync({
        name: newName,
        description: newDescription || undefined,
      });
      toast.success("Departamento criado com sucesso!");
      setIsCreateDialogOpen(false);
      setNewName("");
      setNewDescription("");
      refetch();
    } catch (error) {
      toast.error("Erro ao criar departamento");
      console.error(error);
    }
  };

  const handleUpdate = async () => {
    if (!editingDepartment || !newName.trim()) {
      toast.error("Nome do departamento é obrigatório");
      return;
    }

    try {
      await updateMutation.mutateAsync({
        id: editingDepartment.id,
        name: newName,
        description: newDescription || undefined,
      });
      toast.success("Departamento atualizado com sucesso!");
      setIsEditDialogOpen(false);
      setEditingDepartment(null);
      setNewName("");
      setNewDescription("");
      refetch();
    } catch (error) {
      toast.error("Erro ao atualizar departamento");
      console.error(error);
    }
  };

  const handleToggleStatus = async (id: number) => {
    try {
      await toggleStatusMutation.mutateAsync({ id });
      toast.success("Status alterado com sucesso!");
      refetch();
    } catch (error) {
      toast.error("Erro ao alterar status");
      console.error(error);
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Tem certeza que deseja excluir o departamento "${name}"? Esta ação não pode ser desfeita.`)) {
      return;
    }

    try {
      await deleteMutation.mutateAsync({ id });
      toast.success("Departamento excluído com sucesso!");
      refetch();
    } catch (error) {
      toast.error("Erro ao excluir departamento");
      console.error(error);
    }
  };

  const activeDepartments = departments?.filter(d => d.active === 1) || [];
  const inactiveDepartments = departments?.filter(d => d.active === 0) || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <Header />
      <div className="container mx-auto py-8 px-4">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={() => setLocation("/admin/usuarios")}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Voltar
            </Button>
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-2">
                <Building2 className="h-8 w-8" />
                Gerenciar Departamentos
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Configure os departamentos/setores da instituição
              </p>
            </div>
          </div>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Novo Departamento
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Criar Novo Departamento</DialogTitle>
                <DialogDescription>
                  Adicione um novo departamento/setor à lista
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">Nome *</Label>
                  <Input
                    id="name"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Ex: Assessoria de Comunicação"
                  />
                </div>
                <div>
                  <Label htmlFor="description">Descrição</Label>
                  <Textarea
                    id="description"
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    placeholder="Descrição opcional do departamento"
                    rows={3}
                  />
                </div>
                <Button
                  onClick={handleCreate}
                  disabled={createMutation.isPending || !newName.trim()}
                  className="w-full"
                >
                  {createMutation.isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  Criar Departamento
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Departamentos Ativos */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Departamentos Ativos ({activeDepartments.length})
            </CardTitle>
            <CardDescription>
              Departamentos disponíveis para seleção nos formulários
            </CardDescription>
          </CardHeader>
          <CardContent>
            {activeDepartments.length === 0 ? (
              <p className="text-center text-gray-500 dark:text-gray-400 py-8">
                Nenhum departamento ativo cadastrado
              </p>
            ) : (
              <div className="space-y-3">
                {activeDepartments.map((dept) => (
                  <div
                    key={dept.id}
                    className="flex items-start justify-between p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold">{dept.name}</h3>
                        <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                          Ativo
                        </Badge>
                      </div>
                      {dept.description && (
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {dept.description}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-2 ml-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setEditingDepartment(dept);
                          setNewName(dept.name);
                          setNewDescription(dept.description || "");
                          setIsEditDialogOpen(true);
                        }}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleToggleStatus(dept.id)}
                        disabled={toggleStatusMutation.isPending}
                      >
                        <Power className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(dept.id, dept.name)}
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Departamentos Inativos */}
        {inactiveDepartments.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-gray-400" />
                Departamentos Inativos ({inactiveDepartments.length})
              </CardTitle>
              <CardDescription>
                Departamentos desativados não aparecem nos formulários
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {inactiveDepartments.map((dept) => (
                  <div
                    key={dept.id}
                    className="flex items-start justify-between p-4 border rounded-lg bg-gray-50 dark:bg-gray-800/50"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-gray-600 dark:text-gray-400">
                          {dept.name}
                        </h3>
                        <Badge className="bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300">
                          Inativo
                        </Badge>
                      </div>
                      {dept.description && (
                        <p className="text-sm text-gray-500 dark:text-gray-500">
                          {dept.description}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-2 ml-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setEditingDepartment(dept);
                          setNewName(dept.name);
                          setNewDescription(dept.description || "");
                          setIsEditDialogOpen(true);
                        }}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleToggleStatus(dept.id)}
                        disabled={toggleStatusMutation.isPending}
                      >
                        <Power className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(dept.id, dept.name)}
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Dialog de Edição */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Editar Departamento</DialogTitle>
              <DialogDescription>
                Atualize as informações do departamento
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="edit-name">Nome *</Label>
                <Input
                  id="edit-name"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Ex: Assessoria de Comunicação"
                />
              </div>
              <div>
                <Label htmlFor="edit-description">Descrição</Label>
                <Textarea
                  id="edit-description"
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Descrição opcional do departamento"
                  rows={3}
                />
              </div>
              <Button
                onClick={handleUpdate}
                disabled={updateMutation.isPending || !newName.trim()}
                className="w-full"
              >
                {updateMutation.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : null}
                Atualizar Departamento
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
