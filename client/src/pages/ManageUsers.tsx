import { useAuth } from "@/_core/hooks/useAuth";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { Loader2, Shield, Users, UserPlus, UserMinus, ArrowLeft, Ban, Trash2, Unlock, Settings } from "lucide-react";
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
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { EditServicePermissionsDialog } from "@/components/EditServicePermissionsDialog";

const ROLE_LABELS: Record<string, string> = {
  admin: "Administrador",
  team: "Membro de Equipe",
  user: "Solicitante",
};

const ROLE_COLORS: Record<string, string> = {
  admin: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  team: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  user: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200",
};

const SERVICE_TYPES = [
  { value: "cobertura_jornalistica", label: "Cobertura Jornalística" },
  { value: "cobertura_fotografica", label: "Cobertura Fotográfica" },
  { value: "gravacao_audiovisual", label: "Gravação Audiovisual" },
  { value: "planejamento_estrategico", label: "Planejamento Estratégico" },
  { value: "criacao_identidade_visual", label: "Criação de Identidade Visual" },
  { value: "divulgacao_redes_sociais", label: "Divulgação em Redes Sociais" },
  { value: "producao_videos", label: "Produção de Vídeos" },
  { value: "publicacao_site", label: "Publicação no Site" },
  { value: "divulgacao_servicos", label: "Divulgação de Serviços" },
  { value: "divulgacao_eventos", label: "Divulgação de Eventos" },
];

export default function ManageUsers() {
  const { user, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [newDepartment, setNewDepartment] = useState("");
  const [showOtherDepartment, setShowOtherDepartment] = useState(false);
  const [otherDepartment, setOtherDepartment] = useState("");
  const [isDepartmentDialogOpen, setIsDepartmentDialogOpen] = useState(false);

  const { data: departments } = trpc.departments.list.useQuery({ activeOnly: true });
  const [isServicesDialogOpen, setIsServicesDialogOpen] = useState(false);
  const [editServicesUserId, setEditServicesUserId] = useState<number | null>(null);
  const [editServicesUserName, setEditServicesUserName] = useState("");

  const { data: users, isLoading, refetch } = trpc.users.list.useQuery();
  const promoteToTeamMutation = trpc.users.promoteToTeam.useMutation();
  const demoteToUserMutation = trpc.users.demoteToUser.useMutation();
  const updateDepartmentMutation = trpc.users.updateDepartment.useMutation();
  const blockUserMutation = trpc.users.blockUser.useMutation();
  const unblockUserMutation = trpc.users.unblockUser.useMutation();
  const deleteUserMutation = trpc.users.deleteUser.useMutation();
  const setServicePermissionsMutation = trpc.users.setServicePermissions.useMutation();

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

  const handlePromoteToTeam = async (userId: number) => {
    try {
      await promoteToTeamMutation.mutateAsync({ userId });
      toast.success("Usuário promovido para Membro de Equipe com sucesso!");
      refetch();
    } catch (error) {
      toast.error("Erro ao promover usuário");
      console.error(error);
    }
  };

  const handleDemoteToUser = async (userId: number) => {
    try {
      await demoteToUserMutation.mutateAsync({ userId });
      toast.success("Usuário rebaixado para Solicitante com sucesso!");
      refetch();
    } catch (error) {
      toast.error("Erro ao rebaixar usuário");
      console.error(error);
    }
  };

  const handleUpdateDepartment = async () => {
    if (!selectedUserId || !newDepartment.trim()) return;

    try {
      await updateDepartmentMutation.mutateAsync({
        userId: selectedUserId,
        department: newDepartment,
      });
      toast.success("Departamento atualizado com sucesso!");
      setIsDepartmentDialogOpen(false);
      setNewDepartment("");
      setSelectedUserId(null);
      refetch();
    } catch (error) {
      toast.error("Erro ao atualizar departamento");
      console.error(error);
    }
  };

  const handleBlockUser = async (userId: number, userName: string) => {
    if (!confirm(`Tem certeza que deseja bloquear o usuário "${userName}"?`)) return;

    try {
      await blockUserMutation.mutateAsync({ userId });
      toast.success("Usuário bloqueado com sucesso!");
      refetch();
    } catch (error) {
      toast.error("Erro ao bloquear usuário");
      console.error(error);
    }
  };

  const handleUnblockUser = async (userId: number, userName: string) => {
    if (!confirm(`Tem certeza que deseja desbloquear o usuário "${userName}"?`)) return;

    try {
      await unblockUserMutation.mutateAsync({ userId });
      toast.success("Usuário desbloqueado com sucesso!");
      refetch();
    } catch (error) {
      toast.error("Erro ao desbloquear usuário");
      console.error(error);
    }
  };

  const handleDeleteUser = async (userId: number, userName: string) => {
    if (!confirm(`TEM CERTEZA que deseja EXCLUIR PERMANENTEMENTE o usuário "${userName}"? Esta ação NÃO PODE SER DESFEITA!`)) return;

    try {
      await deleteUserMutation.mutateAsync({ userId });
      toast.success("Usuário excluído com sucesso!");
      refetch();
    } catch (error) {
      toast.error("Erro ao excluir usuário");
      console.error(error);
    }
  };

  const teamMembers = users?.filter((u) => u.role === "team") || [];
  const regularUsers = users?.filter((u) => u.role === "user") || [];
  const admins = users?.filter((u) => u.role === "admin") || [];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header />
      <div className="container mx-auto py-8 px-4">
        <div className="mb-6">
          <Button variant="ghost" onClick={() => setLocation("/")} className="mb-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Users className="h-8 w-8" />
            Gestão de Usuários
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Gerencie permissões e informações dos usuários do sistema
          </p>
        </div>

        <div className="grid gap-6">
          {/* Administradores */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-red-600" />
                Administradores ({admins.length})
              </CardTitle>
              <CardDescription>
                Usuários com acesso total ao sistema
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {admins.map((admin) => (
                  <div
                    key={admin.id}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-medium">{admin.name || admin.email}</p>
                        <Badge className={ROLE_COLORS[admin.role]}>
                          {ROLE_LABELS[admin.role]}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {admin.email}
                      </p>
                      {admin.department && (
                        <p className="text-sm text-gray-500 dark:text-gray-500">
                          {admin.department}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Membros de Equipe */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-600" />
                Membros de Equipe ({teamMembers.length})
              </CardTitle>
              <CardDescription>
                Usuários com acesso às funcionalidades de gerenciamento
              </CardDescription>
            </CardHeader>
            <CardContent>
              {teamMembers.length === 0 ? (
                <p className="text-center text-gray-500 dark:text-gray-400 py-8">
                  Nenhum membro de equipe cadastrado
                </p>
              ) : (
                <div className="space-y-4">
                  {teamMembers.map((member) => (
                    <div
                      key={member.id}
                      className="flex flex-col md:flex-row items-center justify-between p-4 border rounded-lg"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-medium">{member.name || member.email}</p>
                          <Badge className={ROLE_COLORS[member.role]}>
                            {ROLE_LABELS[member.role]}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {member.email}
                        </p>
                        {member.department && (
                          <p className="text-sm text-gray-500 dark:text-gray-500">
                            {member.department}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Dialog
                          open={isDepartmentDialogOpen && selectedUserId === member.id}
                          onOpenChange={(open) => {
                            setIsDepartmentDialogOpen(open);
                            if (open) {
                              setSelectedUserId(member.id);
                              setNewDepartment(member.department || "");
                            } else {
                              setSelectedUserId(null);
                              setNewDepartment("");
                            }
                          }}
                        >
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm">
                              Editar Depto.
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Atualizar Departamento</DialogTitle>
                              <DialogDescription>
                                Altere o departamento do usuário
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div>
                                <Label htmlFor="department">Departamento</Label>
                                <Select
                                  value={showOtherDepartment ? "__other__" : newDepartment}
                                  onValueChange={(value) => {
                                    if (value === "__other__") {
                                      setShowOtherDepartment(true);
                                      setNewDepartment("");
                                    } else {
                                      setShowOtherDepartment(false);
                                      setOtherDepartment("");
                                      setNewDepartment(value);
                                    }
                                  }}
                                >
                                  <SelectTrigger id="department">
                                    <SelectValue placeholder="Selecione o departamento" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {departments?.map((dept) => (
                                      <SelectItem key={dept.id} value={dept.name}>
                                        {dept.name}
                                      </SelectItem>
                                    ))}
                                    <SelectItem value="__other__">Outro (especificar)</SelectItem>
                                  </SelectContent>
                                </Select>
                                {showOtherDepartment && (
                                  <Input
                                    type="text"
                                    value={otherDepartment}
                                    onChange={(e) => {
                                      setOtherDepartment(e.target.value);
                                      setNewDepartment(e.target.value);
                                    }}
                                    placeholder="Digite o nome do departamento"
                                    className="mt-2"
                                  />
                                )}
                              </div>
                              <Button
                                onClick={handleUpdateDepartment}
                                disabled={updateDepartmentMutation.isPending || !newDepartment.trim()}
                                className="w-full"
                              >
                                {updateDepartmentMutation.isPending ? (
                                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                ) : null}
                                Atualizar
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDemoteToUser(member.id)}
                          disabled={demoteToUserMutation.isPending}
                        >
                          {demoteToUserMutation.isPending ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          ) : (
                            <UserMinus className="mr-2 h-4 w-4" />
                          )}
                          Rebaixar
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDeleteUser(member.id, member.name || member.email || 'Usuário')}
                          disabled={deleteUserMutation.isPending}
                        >
                          {deleteUserMutation.isPending ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="mr-2 h-4 w-4" />
                          )}
                          Excluir
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Solicitantes */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-gray-600" />
                Solicitantes ({regularUsers.length})
              </CardTitle>
              <CardDescription>
                Usuários que podem criar e acompanhar solicitações
              </CardDescription>
            </CardHeader>
            <CardContent>
              {regularUsers.length === 0 ? (
                <p className="text-center text-gray-500 dark:text-gray-400 py-8">
                  Nenhum solicitante cadastrado
                </p>
              ) : (
                <div className="space-y-4">
                  {regularUsers.map((regularUser) => (
                    <div
                      key={regularUser.id}
                      className="flex flex-col md:flex-row items-center justify-between p-4 border rounded-lg"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-medium">{regularUser.name || regularUser.email}</p>
                          <Badge className={ROLE_COLORS[regularUser.role]}>
                            {ROLE_LABELS[regularUser.role]}
                          </Badge>
                          {regularUser.blocked === 1 && (
                            <Badge variant="destructive">Bloqueado</Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {regularUser.email}
                        </p>
                        {regularUser.department && (
                          <p className="text-sm text-gray-500 dark:text-gray-500">
                            {regularUser.department}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Dialog
                          open={isDepartmentDialogOpen && selectedUserId === regularUser.id}
                          onOpenChange={(open) => {
                            setIsDepartmentDialogOpen(open);
                            if (open) {
                              setSelectedUserId(regularUser.id);
                              setNewDepartment(regularUser.department || "");
                            } else {
                              setSelectedUserId(null);
                              setNewDepartment("");
                            }
                          }}
                        >
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm">
                              Editar Depto.
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Atualizar Departamento</DialogTitle>
                              <DialogDescription>
                                Altere o departamento do usuário
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div>
                                <Label htmlFor="department">Departamento</Label>
                                <Select
                                  value={showOtherDepartment ? "__other__" : newDepartment}
                                  onValueChange={(value) => {
                                    if (value === "__other__") {
                                      setShowOtherDepartment(true);
                                      setNewDepartment("");
                                    } else {
                                      setShowOtherDepartment(false);
                                      setOtherDepartment("");
                                      setNewDepartment(value);
                                    }
                                  }}
                                >
                                  <SelectTrigger id="department">
                                    <SelectValue placeholder="Selecione o departamento" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {departments?.map((dept) => (
                                      <SelectItem key={dept.id} value={dept.name}>
                                        {dept.name}
                                      </SelectItem>
                                    ))}
                                    <SelectItem value="__other__">Outro (especificar)</SelectItem>
                                  </SelectContent>
                                </Select>
                                {showOtherDepartment && (
                                  <Input
                                    type="text"
                                    value={otherDepartment}
                                    onChange={(e) => {
                                      setOtherDepartment(e.target.value);
                                      setNewDepartment(e.target.value);
                                    }}
                                    placeholder="Digite o nome do departamento"
                                    className="mt-2"
                                  />
                                )}
                              </div>
                              <Button
                                onClick={handleUpdateDepartment}
                                disabled={updateDepartmentMutation.isPending || !newDepartment.trim()}
                                className="w-full"
                              >
                                {updateDepartmentMutation.isPending ? (
                                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                ) : null}
                                Atualizar
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setEditServicesUserId(regularUser.id);
                            setEditServicesUserName(regularUser.name || regularUser.email || 'Usuário');
                            setIsServicesDialogOpen(true);
                          }}
                        >
                          <Settings className="mr-2 h-4 w-4" />
                          Editar Serviços
                        </Button>
                        <Button
                          variant="default"
                          size="sm"
                          onClick={() => handlePromoteToTeam(regularUser.id)}
                          disabled={promoteToTeamMutation.isPending || regularUser.blocked === 1}
                        >
                          {promoteToTeamMutation.isPending ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          ) : (
                            <UserPlus className="mr-2 h-4 w-4" />
                          )}
                          Promover
                        </Button>
                        {regularUser.blocked === 1 ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleUnblockUser(regularUser.id, regularUser.name || regularUser.email || 'Usuário')}
                            disabled={unblockUserMutation.isPending}
                          >
                            {unblockUserMutation.isPending ? (
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                              <Unlock className="mr-2 h-4 w-4" />
                            )}
                            Desbloquear
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleBlockUser(regularUser.id, regularUser.name || regularUser.email || 'Usuário')}
                            disabled={blockUserMutation.isPending}
                          >
                            {blockUserMutation.isPending ? (
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                              <Ban className="mr-2 h-4 w-4" />
                            )}
                            Bloquear
                          </Button>
                        )}
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDeleteUser(regularUser.id, regularUser.name || regularUser.email || 'Usuário')}
                          disabled={deleteUserMutation.isPending}
                        >
                          {deleteUserMutation.isPending ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="mr-2 h-4 w-4" />
                          )}
                          Excluir
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Modal de Edição de Permissões de Serviços */}
      {editServicesUserId && (
        <EditServicePermissionsDialog
          open={isServicesDialogOpen}
          onOpenChange={setIsServicesDialogOpen}
          userId={editServicesUserId}
          userName={editServicesUserName}
          onSuccess={() => {
            refetch();
            setEditServicesUserId(null);
            setEditServicesUserName("");
          }}
        />
      )}
    </div>
  );
}
