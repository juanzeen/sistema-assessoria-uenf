import { useState } from "react";
import { trpc } from "@/lib/trpc";
import {
  Loader2,
  CheckCircle2,
  User,
  Phone,
  Briefcase,
  Building2,
  UserCheck,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";

const FUNCAO_OPTIONS = [
  { value: "", label: "Selecione sua função..." },
  { value: "docente", label: "Docente" },
  { value: "servidor", label: "Servidor" },
  { value: "funcionario", label: "Funcionário" },
  { value: "bolsista", label: "Bolsista" },
  { value: "estagiario", label: "Estagiário" },
];

export default function CompleteProfile() {
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [funcao, setFuncao] = useState("");
  const [setor, setSetor] = useState("");
  const [chefiaName, setChefiaName] = useState("");
  const [chefiaEmail, setChefiaEmail] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const completeProfileMutation = trpc.auth.completeProfile.useMutation({
    onSuccess: async () => {
      toast.success("Perfil completado! Bem-vindo ao sistema.");
      // Usar reload completo para evitar conflito de DOM durante remontagem
      window.location.href = "/";
    },
    onError: error => {
      toast.error(error.message || "Erro ao salvar perfil");
    },
  });

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!name.trim() || name.trim().length < 3)
      newErrors.name = "Nome deve ter no mínimo 3 caracteres";
    if (!whatsapp.trim() || whatsapp.replace(/\D/g, "").length < 10)
      newErrors.whatsapp = "WhatsApp inválido (mínimo 10 dígitos com DDD)";
    if (!funcao) newErrors.funcao = "Selecione sua função";
    if (!setor.trim() || setor.trim().length < 2)
      newErrors.setor = "Informe o setor ao qual está vinculado";
    if (!chefiaName.trim() || chefiaName.trim().length < 3)
      newErrors.chefiaName = "Informe o nome da chefia imediata";
    if (!chefiaEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(chefiaEmail))
      newErrors.chefiaEmail = "E-mail da chefia inválido";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    completeProfileMutation.mutate({
      name: name.trim(),
      whatsapp: whatsapp.trim(),
      funcao: funcao as
        | "docente"
        | "servidor"
        | "funcionario"
        | "bolsista"
        | "estagiario",
      setor: setor.trim(),
      chefiaImediataName: chefiaName.trim(),
      chefiaImediataEmail: chefiaEmail.trim(),
    });
  };

  const inputClass = (field: string) =>
    `w-full px-3 py-2 border rounded-md text-sm bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
      errors[field] ? "border-red-400 bg-red-50" : "border-gray-300"
    }`;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-600 text-white mb-4">
            <User className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">
            Complete seu Cadastro
          </h1>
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
            <span className="text-sm font-medium text-green-700">
              E-mail verificado
            </span>
          </div>
          <div className="h-px w-12 bg-gray-300" />
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-bold">
              2
            </div>
            <span className="text-sm font-medium text-blue-700">
              Dados do perfil
            </span>
          </div>
          <div className="h-px w-12 bg-gray-300" />
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 text-sm font-bold">
              3
            </div>
            <span className="text-sm text-gray-400">Acesso liberado</span>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="mb-5">
            <h2 className="text-lg font-semibold text-gray-900">
              Dados do Perfil
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Estas informações serão usadas para identificação nas solicitações
              de serviços da Assessoria de Comunicação UENF.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Nome completo */}
            <div>
              <label
                htmlFor="cp-name"
                className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1"
              >
                <User className="h-4 w-4 text-gray-400" />
                Nome Completo <span className="text-red-500">*</span>
              </label>
              <input
                id="cp-name"
                type="text"
                placeholder="Seu nome completo"
                value={name}
                onChange={e => setName(e.target.value)}
                className={inputClass("name")}
                autoComplete="name"
              />
              {errors.name && (
                <p className="flex items-center gap-1 text-xs text-red-500 mt-1">
                  <AlertCircle className="h-3 w-3" />
                  {errors.name}
                </p>
              )}
            </div>

            {/* WhatsApp */}
            <div>
              <label
                htmlFor="cp-whatsapp"
                className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1"
              >
                <Phone className="h-4 w-4 text-gray-400" />
                WhatsApp <span className="text-red-500">*</span>
              </label>
              <input
                id="cp-whatsapp"
                type="tel"
                placeholder="(22) 99999-9999"
                value={whatsapp}
                onChange={e => setWhatsapp(e.target.value)}
                className={inputClass("whatsapp")}
                autoComplete="tel"
              />
              {errors.whatsapp && (
                <p className="flex items-center gap-1 text-xs text-red-500 mt-1">
                  <AlertCircle className="h-3 w-3" />
                  {errors.whatsapp}
                </p>
              )}
            </div>

            {/* Função */}
            <div>
              <label
                htmlFor="cp-funcao"
                className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1"
              >
                <Briefcase className="h-4 w-4 text-gray-400" />
                Função <span className="text-red-500">*</span>
              </label>
              <select
                id="cp-funcao"
                value={funcao}
                onChange={e => setFuncao(e.target.value)}
                className={inputClass("funcao")}
              >
                {FUNCAO_OPTIONS.map(opt => (
                  <option
                    key={opt.value}
                    value={opt.value}
                    disabled={opt.value === ""}
                  >
                    {opt.label}
                  </option>
                ))}
              </select>
              {errors.funcao && (
                <p className="flex items-center gap-1 text-xs text-red-500 mt-1">
                  <AlertCircle className="h-3 w-3" />
                  {errors.funcao}
                </p>
              )}
            </div>

            {/* Setor */}
            <div>
              <label
                htmlFor="cp-setor"
                className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1"
              >
                <Building2 className="h-4 w-4 text-gray-400" />
                Setor ao qual está vinculado{" "}
                <span className="text-red-500">*</span>
              </label>
              <textarea
                id="cp-setor"
                placeholder="Ex.: Laboratório de Física, Núcleo de Pesquisa, Unidade Administrativa, Projeto de Extensão..."
                value={setor}
                onChange={e => setSetor(e.target.value)}
                rows={2}
                className={`${inputClass("setor")} resize-none`}
              />
              {errors.setor && (
                <p className="flex items-center gap-1 text-xs text-red-500 mt-1">
                  <AlertCircle className="h-3 w-3" />
                  {errors.setor}
                </p>
              )}
            </div>

            {/* Chefia imediata */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <UserCheck className="h-4 w-4 text-gray-400" />
                Chefia Imediata <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="cp-chefia-name"
                    className="text-xs text-gray-500 mb-1 block"
                  >
                    Nome
                  </label>
                  <input
                    id="cp-chefia-name"
                    type="text"
                    placeholder="Nome da chefia imediata"
                    value={chefiaName}
                    onChange={e => setChefiaName(e.target.value)}
                    className={inputClass("chefiaName")}
                  />
                  {errors.chefiaName && (
                    <p className="flex items-center gap-1 text-xs text-red-500 mt-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.chefiaName}
                    </p>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="cp-chefia-email"
                    className="text-xs text-gray-500 mb-1 block"
                  >
                    E-mail
                  </label>
                  <input
                    id="cp-chefia-email"
                    type="email"
                    placeholder="email.chefia@uenf.br"
                    value={chefiaEmail}
                    onChange={e => setChefiaEmail(e.target.value)}
                    className={inputClass("chefiaEmail")}
                    autoComplete="email"
                  />
                  {errors.chefiaEmail && (
                    <p className="flex items-center gap-1 text-xs text-red-500 mt-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.chefiaEmail}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {completeProfileMutation.error && (
              <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-700">
                <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                {completeProfileMutation.error.message}
              </div>
            )}

            <button
              type="submit"
              disabled={completeProfileMutation.isPending}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
            >
              {completeProfileMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Salvando...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Concluir Cadastro e Acessar o Sistema
                </>
              )}
            </button>

            <p className="text-xs text-center text-gray-400">
              Ao concluir, você terá acesso imediato a todos os serviços da
              Assessoria de Comunicação UENF.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
