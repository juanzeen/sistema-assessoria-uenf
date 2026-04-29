import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, CheckCircle2, User, Phone, Briefcase, Building2, UserCheck } from "lucide-react";
import { toast } from "sonner";

const FUNCAO_OPTIONS = [
  { value: "docente", label: "Docente" },
  { value: "servidor", label: "Servidor" },
  { value: "funcionario", label: "Funcionário" },
  { value: "bolsista", label: "Bolsista" },
  { value: "estagiario", label: "Estagiário" },
];

export default function CompleteProfile() {
  const [, navigate] = useLocation();
  const utils = trpc.useUtils();

  const [form, setForm] = useState({
    name: "",
    whatsapp: "",
    funcao: "" as "docente" | "servidor" | "funcionario" | "bolsista" | "estagiario" | "",
    setor: "",
    chefiaImediataName: "",
    chefiaImediataEmail: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const completeProfileMutation = trpc.auth.completeProfile.useMutation({
    onSuccess: async () => {
      toast.success("Perfil completado! Bem-vindo ao sistema.");
      // Invalidar cache do usuário para recarregar dados atualizados
      await utils.auth.me.invalidate();
      navigate("/");
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao salvar perfil");
    },
  });

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!form.name.trim() || form.name.trim().length < 3)
      newErrors.name = "Nome deve ter no mínimo 3 caracteres";
    if (!form.whatsapp.trim() || form.whatsapp.replace(/\D/g, "").length < 10)
      newErrors.whatsapp = "WhatsApp inválido (mínimo 10 dígitos)";
    if (!form.funcao)
      newErrors.funcao = "Selecione sua função";
    if (!form.setor.trim() || form.setor.trim().length < 2)
      newErrors.setor = "Informe o setor ao qual está vinculado";
    if (!form.chefiaImediataName.trim() || form.chefiaImediataName.trim().length < 3)
      newErrors.chefiaImediataName = "Informe o nome da chefia imediata";
    if (!form.chefiaImediataEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.chefiaImediataEmail))
      newErrors.chefiaImediataEmail = "E-mail da chefia inválido";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    completeProfileMutation.mutate({
      name: form.name.trim(),
      whatsapp: form.whatsapp.trim(),
      funcao: form.funcao as "docente" | "servidor" | "funcionario" | "bolsista" | "estagiario",
      setor: form.setor.trim(),
      chefiaImediataName: form.chefiaImediataName.trim(),
      chefiaImediataEmail: form.chefiaImediataEmail.trim(),
    });
  };

  const formatWhatsapp = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 11);
    if (digits.length <= 2) return digits;
    if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    if (digits.length <= 11) return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
    return value;
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-600 text-white mb-4">
            <User className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Complete seu Cadastro</h1>
          <p className="text-gray-500 mt-1">
            Preencha seus dados para acessar o sistema e solicitar serviços
          </p>
        </div>

        {/* Progresso */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center">
              <CheckCircle2 className="h-5 w-5 text-white" />
            </div>
            <span className="text-sm font-medium text-green-700">E-mail verificado</span>
          </div>
          <div className="h-px w-12 bg-gray-300" />
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-bold">
              2
            </div>
            <span className="text-sm font-medium text-blue-700">Dados do perfil</span>
          </div>
          <div className="h-px w-12 bg-gray-300" />
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 text-sm font-bold">
              3
            </div>
            <span className="text-sm text-gray-400">Acesso liberado</span>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Dados do Perfil</CardTitle>
            <CardDescription>
              Estas informações serão usadas para identificação nas solicitações de serviços da Assessoria de Comunicação UENF.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">

              {/* Nome completo */}
              <div className="space-y-2">
                <Label htmlFor="name" className="flex items-center gap-2">
                  <User className="h-4 w-4 text-gray-400" />
                  Nome Completo <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="name"
                  placeholder="Seu nome completo"
                  value={form.name}
                  onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))}
                  className={errors.name ? "border-red-500" : ""}
                />
                {errors.name && <p className="text-xs text-red-500">{errors.name}</p>}
              </div>

              {/* WhatsApp */}
              <div className="space-y-2">
                <Label htmlFor="whatsapp" className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-gray-400" />
                  WhatsApp <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="whatsapp"
                  placeholder="(22) 99999-9999"
                  value={form.whatsapp}
                  onChange={(e) => setForm(f => ({ ...f, whatsapp: formatWhatsapp(e.target.value) }))}
                  className={errors.whatsapp ? "border-red-500" : ""}
                />
                {errors.whatsapp && <p className="text-xs text-red-500">{errors.whatsapp}</p>}
              </div>

              {/* Função */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-gray-400" />
                  Função <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={form.funcao}
                  onValueChange={(v) => setForm(f => ({ ...f, funcao: v as typeof form.funcao }))}
                >
                  <SelectTrigger className={errors.funcao ? "border-red-500" : ""}>
                    <SelectValue placeholder="Selecione sua função" />
                  </SelectTrigger>
                  <SelectContent>
                    {FUNCAO_OPTIONS.map(opt => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.funcao && <p className="text-xs text-red-500">{errors.funcao}</p>}
              </div>

              {/* Setor */}
              <div className="space-y-2">
                <Label htmlFor="setor" className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-gray-400" />
                  Setor ao qual está vinculado <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  id="setor"
                  placeholder="Ex.: Laboratório de Física, Núcleo de Pesquisa, Unidade Administrativa, Projeto de Extensão..."
                  value={form.setor}
                  onChange={(e) => setForm(f => ({ ...f, setor: e.target.value }))}
                  className={`resize-none ${errors.setor ? "border-red-500" : ""}`}
                  rows={2}
                />
                {errors.setor && <p className="text-xs text-red-500">{errors.setor}</p>}
              </div>

              {/* Chefia imediata */}
              <div className="space-y-3">
                <Label className="flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-gray-400" />
                  Chefia Imediata <span className="text-red-500">*</span>
                </Label>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label htmlFor="chefiaName" className="text-xs text-gray-500">Nome</Label>
                    <Input
                      id="chefiaName"
                      placeholder="Nome da chefia imediata"
                      value={form.chefiaImediataName}
                      onChange={(e) => setForm(f => ({ ...f, chefiaImediataName: e.target.value }))}
                      className={errors.chefiaImediataName ? "border-red-500" : ""}
                    />
                    {errors.chefiaImediataName && (
                      <p className="text-xs text-red-500">{errors.chefiaImediataName}</p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="chefiaEmail" className="text-xs text-gray-500">E-mail</Label>
                    <Input
                      id="chefiaEmail"
                      type="email"
                      placeholder="email.chefia@uenf.br"
                      value={form.chefiaImediataEmail}
                      onChange={(e) => setForm(f => ({ ...f, chefiaImediataEmail: e.target.value }))}
                      className={errors.chefiaImediataEmail ? "border-red-500" : ""}
                    />
                    {errors.chefiaImediataEmail && (
                      <p className="text-xs text-red-500">{errors.chefiaImediataEmail}</p>
                    )}
                  </div>
                </div>
              </div>

              {completeProfileMutation.error && (
                <Alert variant="destructive">
                  <AlertDescription>{completeProfileMutation.error.message}</AlertDescription>
                </Alert>
              )}

              <Button
                type="submit"
                className="w-full"
                disabled={completeProfileMutation.isPending}
              >
                {completeProfileMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="mr-2 h-4 w-4" />
                    Concluir Cadastro e Acessar o Sistema
                  </>
                )}
              </Button>

              <p className="text-xs text-center text-gray-400">
                Ao concluir, você terá acesso imediato a todos os serviços da Assessoria de Comunicação UENF.
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
