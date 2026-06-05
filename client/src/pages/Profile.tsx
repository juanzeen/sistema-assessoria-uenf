import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { Loader2, User, Mail, Calendar, Shield, Building2, Lock, Phone, Briefcase, UserCheck } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const FUNCAO_OPTIONS = [
  { value: "docente", label: "Docente" },
  { value: "servidor", label: "Servidor" },
  { value: "funcionario", label: "Funcionário" },
  { value: "bolsista", label: "Bolsista" },
  { value: "estagiario", label: "Estagiário" },
];

export default function Profile() {
  const { user } = useAuth();
  const utils = trpc.useUtils();

  // Buscar dados completos do perfil diretamente do me endpoint
  const { data: meData, isLoading: meLoading } = trpc.auth.me.useQuery(undefined, {
    refetchOnWindowFocus: true,
  });

  // Campos básicos
  const [name, setName] = useState("");
  const [department, setDepartment] = useState("");
  const [showOtherDepartment, setShowOtherDepartment] = useState(false);
  const [otherDepartment, setOtherDepartment] = useState("");

  // Campos institucionais (todos os usuários com role=user)
  const [whatsapp, setWhatsapp] = useState("");
  const [funcao, setFuncao] = useState("");
  const [setor, setSetor] = useState("");
  const [chefiaName, setChefiaName] = useState("");
  const [chefiaEmail, setChefiaEmail] = useState("");

  // Senha
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Sincronizar estado com dados do me endpoint (que inclui todos os campos do banco)
  useEffect(() => {
    if (meData) {
      const u = meData as any;
      setName(u.name || "");
      setDepartment(u.department || "");
      setWhatsapp(u.whatsapp || "");
      setFuncao(u.funcao || "");
      setSetor(u.setor || "");
      setChefiaName(u.chefiaImediataName || "");
      setChefiaEmail(u.chefiaImediataEmail || "");
    }
  }, [meData]);

  const { data: departments } = trpc.departments.list.useQuery({ activeOnly: true });

  const updateProfileMutation = trpc.auth.updateProfile.useMutation({
    onSuccess: () => {
      toast.success("Perfil atualizado com sucesso!");
      utils.auth.me.invalidate();
    },
    onError: (error) => {
      toast.error(`Erro ao atualizar perfil: ${error.message}`);
    },
  });

  const changePasswordMutation = trpc.auth.changePassword.useMutation({
    onSuccess: () => {
      toast.success("Senha alterada com sucesso!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    },
    onError: (error) => {
      toast.error(`Erro ao alterar senha: ${error.message}`);
    },
  });

  const formatWhatsapp = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 11);
    if (digits.length <= 2) return digits;
    if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    if (digits.length <= 11) return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
    return value;
  };

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Por favor, preencha seu nome.");
      return;
    }
    const payload: Record<string, string> = { name };
    if (department) payload.department = department;
    if (whatsapp) payload.whatsapp = whatsapp;
    if (funcao) payload.funcao = funcao;
    if (setor) payload.setor = setor;
    if (chefiaName) payload.chefiaImediataName = chefiaName;
    if (chefiaEmail) payload.chefiaImediataEmail = chefiaEmail;
    updateProfileMutation.mutate(payload as any);
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Por favor, preencha todos os campos de senha.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("A nova senha e a confirmação devem ser iguais.");
      return;
    }
    if (newPassword.length < 8) {
      toast.error("A senha deve ter no mínimo 8 caracteres.");
      return;
    }
    changePasswordMutation.mutate({ currentPassword, newPassword });
  };

  if (!user || meLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const roleLabels: Record<string, string> = {
    admin: "Administrador",
    team: "Membro de Equipe",
    user: "Solicitante",
  };

  const isRequestor = user.role === "user";

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <Header />
      <div className="container max-w-4xl py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Meu Perfil</h1>
        <p className="text-muted-foreground">
          Gerencie suas informações pessoais e configurações de conta
        </p>
      </div>
      <div className="space-y-6">
        {/* Informações da Conta */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Informações da Conta
            </CardTitle>
            <CardDescription>
              Dados básicos da sua conta no sistema
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">E-mail</p>
                  <p className="text-sm text-muted-foreground">{user.email || "Não informado"}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Shield className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Nível de Acesso</p>
                  <p className="text-sm text-muted-foreground">{roleLabels[user.role]}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Membro desde</p>
                  <p className="text-sm text-muted-foreground">
                    {user.createdAt ? new Date(user.createdAt).toLocaleDateString("pt-BR") : "Não informado"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Lock className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Método de Login</p>
                  <p className="text-sm text-muted-foreground">
                    {user.loginMethod === "google" ? "OAuth Google" : "E-mail e Senha"}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Editar Informações Pessoais */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Informações Pessoais
            </CardTitle>
            <CardDescription>
              Atualize seu nome, departamento e dados de contato
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUpdateProfile} className="space-y-5">
              {/* Nome */}
              <div className="space-y-2">
                <Label htmlFor="name">Nome Completo *</Label>
                <Input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Seu nome completo"
                  required
                />
              </div>

              {/* Departamento (campo legado) */}
              <div className="space-y-2">
                <Label htmlFor="department">
                  <Building2 className="inline h-4 w-4 mr-1" />
                  Departamento / Setor (legado)
                </Label>
                <Select
                  value={showOtherDepartment ? "__other__" : department}
                  onValueChange={(value) => {
                    if (value === "__other__") {
                      setShowOtherDepartment(true);
                      setDepartment("");
                    } else {
                      setShowOtherDepartment(false);
                      setOtherDepartment("");
                      setDepartment(value);
                    }
                  }}
                >
                  <SelectTrigger id="department">
                    <SelectValue placeholder="Selecione seu departamento" />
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
                      setDepartment(e.target.value);
                    }}
                    placeholder="Digite o nome do departamento"
                    className="mt-2"
                  />
                )}
              </div>

              {/* Dados Institucionais — visíveis para solicitantes (role=user) */}
              {isRequestor && (
                <>
                  <Separator />
                  <div className="space-y-1">
                    <p className="text-sm font-semibold">Dados Institucionais</p>
                    <p className="text-xs text-muted-foreground">
                      Informações necessárias para o atendimento das solicitações
                    </p>
                  </div>

                  {/* WhatsApp */}
                  <div className="space-y-2">
                    <Label htmlFor="whatsapp" className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      WhatsApp
                    </Label>
                    <Input
                      id="whatsapp"
                      type="text"
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(formatWhatsapp(e.target.value))}
                      placeholder="(22) 99999-9999"
                    />
                  </div>

                  {/* Função */}
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <Briefcase className="h-4 w-4 text-muted-foreground" />
                      Função
                    </Label>
                    <Select value={funcao} onValueChange={setFuncao}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione sua função" />
                      </SelectTrigger>
                      <SelectContent>
                        {FUNCAO_OPTIONS.map(opt => (
                          <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Setor */}
                  <div className="space-y-2">
                    <Label htmlFor="setor" className="flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-muted-foreground" />
                      Setor ao qual está vinculado
                    </Label>
                    <Textarea
                      id="setor"
                      value={setor}
                      onChange={(e) => setSetor(e.target.value)}
                      placeholder="Ex.: Laboratório de Física, Núcleo de Pesquisa, Unidade Administrativa, Projeto de Extensão..."
                      className="resize-none"
                      rows={2}
                    />
                  </div>

                  {/* Chefia Imediata */}
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <UserCheck className="h-4 w-4 text-muted-foreground" />
                      Chefia Imediata
                    </Label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label htmlFor="chefiaName" className="text-xs text-muted-foreground">Nome</Label>
                        <Input
                          id="chefiaName"
                          type="text"
                          value={chefiaName}
                          onChange={(e) => setChefiaName(e.target.value)}
                          placeholder="Nome da chefia imediata"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="chefiaEmail" className="text-xs text-muted-foreground">E-mail</Label>
                        <Input
                          id="chefiaEmail"
                          type="email"
                          value={chefiaEmail}
                          onChange={(e) => setChefiaEmail(e.target.value)}
                          placeholder="email.chefia@uenf.br"
                        />
                      </div>
                    </div>
                  </div>
                </>
              )}

              <Button
                type="submit"
                disabled={updateProfileMutation.isPending}
                className="w-full sm:w-auto"
              >
                {updateProfileMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  "Salvar Alterações"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Alterar Senha (apenas para usuários de e-mail/senha) */}
        {(user as any).passwordHash !== null && (user as any).loginMethod !== "oauth" && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-5 w-5" />
                Alterar Senha
              </CardTitle>
              <CardDescription>
                Atualize sua senha de acesso ao sistema
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleChangePassword} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="currentPassword">Senha Atual *</Label>
                  <Input
                    id="currentPassword"
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Digite sua senha atual"
                    required
                  />
                </div>
                <Separator />
                <div className="space-y-2">
                  <Label htmlFor="newPassword">Nova Senha *</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Mínimo 8 caracteres"
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    A senha deve ter no mínimo 8 caracteres, incluindo letras maiúsculas, minúsculas e números.
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirmar Nova Senha *</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Digite novamente a nova senha"
                    required
                  />
                </div>
                <Button
                  type="submit"
                  disabled={changePasswordMutation.isPending}
                  className="w-full sm:w-auto"
                >
                  {changePasswordMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Alterando...
                    </>
                  ) : (
                    "Alterar Senha"
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Aviso para usuários OAuth */}
        {user.loginMethod === "oauth" && (
          <Card className="border-blue-200 bg-blue-50 dark:bg-blue-950 dark:border-blue-800">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <Shield className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                    Autenticação via OAuth Manus
                  </p>
                  <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                    Você faz login através do sistema OAuth Manus. Para alterar sua senha,
                    acesse as configurações da sua conta Manus.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
      </div>
    </div>
  );
}
