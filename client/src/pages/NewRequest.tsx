import { useAuth } from "@/_core/hooks/useAuth";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { SERVICE_TYPES } from "@shared/serviceTypes";

import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { FileUpload } from "@/components/FileUpload";

export default function NewRequest() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [serviceType, setServiceType] = useState<string>("");
  const [description, setDescription] = useState("");
  const [answers, setAnswers] = useState<Record<number, string>>({});

  // Carregar permissões de serviços do usuário
  const { data: userPermissions, isLoading: loadingPermissions } = trpc.users.getServicePermissions.useQuery(
    { userId: user?.id || 0 },
    { enabled: !!user?.id && user?.role === 'user' }
  );

  // Filtrar serviços disponíveis baseado nas permissões
  const availableServices = user?.role === 'user' && userPermissions
    ? SERVICE_TYPES.filter(type => (userPermissions as string[]).includes(type.value))
    : SERVICE_TYPES;

  // Carregar perguntas customizadas para o tipo de serviço selecionado
  const { data: questions = [] } = trpc.serviceQuestions.list.useQuery(
    { serviceType: serviceType as any },
    { enabled: !!serviceType }
  );


  const [requestId, setRequestId] = useState<number | null>(null);
  const [showFileUpload, setShowFileUpload] = useState(false);

  const createMutation = trpc.requests.create.useMutation({
    onSuccess: (data) => {
      toast.success("Solicitação criada com sucesso!");
      setRequestId(data.requestId);
      setShowFileUpload(true);
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao criar solicitação");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!serviceType) {
      toast.error("Por favor, selecione um tipo de serviço");
      return;
    }

    if (description.length < 10) {
      toast.error("A descrição deve ter pelo menos 10 caracteres");
      return;
    }

    // Validar perguntas obrigatórias
    const requiredQuestions = questions.filter(q => q.required === 1);
    for (const question of requiredQuestions) {
      if (!answers[question.id] || answers[question.id].trim() === "") {
        toast.error(`Por favor, responda: ${question.question}`);
        return;
      }
    }

    createMutation.mutate({
      serviceType: serviceType as any,
      description: description.trim(),
      answers: Object.entries(answers).map(([questionId, answer]) => ({
        questionId: parseInt(questionId),
        answer: answer.trim(),
      })),
    });
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
      <Header />
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Acesso Restrito</CardTitle>
            <CardDescription>
              Você precisa estar autenticado para criar uma solicitação.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <Header />
      <div className="container py-8">
        <div className="max-w-3xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Nova Solicitação de Serviço
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Preencha o formulário abaixo para solicitar um serviço da Assessoria de Comunicação da UENF
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Dados da Solicitação</CardTitle>
              <CardDescription>
                Todas as informações são obrigatórias
              </CardDescription>
            </CardHeader>
            <CardContent>
              {user?.role === 'user' && availableServices.length === 0 && !loadingPermissions && (
                <div className="mb-4 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                  <p className="text-sm text-yellow-800 dark:text-yellow-200">
                    <strong>Atenção:</strong> Você ainda não possui permissão para solicitar nenhum serviço. 
                    Entre em contato com a administração para solicitar acesso.
                  </p>
                </div>
              )}
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="serviceType">Tipo de Serviço *</Label>
                  <Select value={serviceType} onValueChange={setServiceType}>
                    <SelectTrigger id="serviceType">
                      <SelectValue placeholder="Selecione o tipo de serviço" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableServices.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Descrição / Observações *</Label>
                  <Textarea
                    id="description"
                    placeholder="Descreva detalhadamente sua solicitação, incluindo datas, locais, objetivos e quaisquer informações relevantes..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={8}
                    className="resize-none"
                  />
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Mínimo de 10 caracteres ({description.length}/10)
                  </p>
                </div>

                {/* Perguntas Customizadas */}
                {serviceType && questions.length > 0 && (
                  <div className="space-y-4 border-t pt-4">
                    <h3 className="font-semibold text-lg">Informações Adicionais</h3>
                    {questions.map((question) => (
                      <div key={question.id} className="space-y-2">
                        <Label htmlFor={`question-${question.id}`}>
                          {question.question}
                          {question.required === 1 && <span className="text-red-500 ml-1">*</span>}
                        </Label>
                        <Textarea
                          id={`question-${question.id}`}
                          value={answers[question.id] || ""}
                          onChange={(e) => setAnswers(prev => ({
                            ...prev,
                            [question.id]: e.target.value
                          }))}
                          rows={3}
                          className="resize-none"
                          placeholder="Digite sua resposta..."
                        />
                      </div>
                    ))}
                  </div>
                )}

                {showFileUpload && requestId && (
                  <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                    <h3 className="font-semibold text-green-900 dark:text-green-100 mb-3">
                      Adicionar Anexos (Opcional)
                    </h3>
                    <FileUpload requestId={requestId} />
                    <div className="mt-4 flex gap-3">
                      <Button
                        type="button"
                        onClick={() => setLocation(`/solicitacao/${requestId}`)}
                        className="flex-1"
                      >
                        Ver Solicitação
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setLocation("/minhas-solicitacoes")}
                        className="flex-1"
                      >
                        Minhas Solicitações
                      </Button>
                    </div>
                  </div>
                )}

                {!showFileUpload && (
                  <>
                    <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                      <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
                        Informações Importantes
                      </h3>
                      <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                        <li>• Sua solicitação será enviada automaticamente para a equipe especializada</li>
                        <li>• Você receberá atualizações por e-mail sobre o andamento</li>
                        <li>• Um responsável será atribuído em breve para atender sua solicitação</li>
                        <li>• Após criar, você poderá adicionar anexos (documentos, imagens, etc.)</li>
                      </ul>
                    </div>
                  </>
                )}

                {!showFileUpload && (
                  <div className="flex gap-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setLocation("/")}
                      className="flex-1"
                    >
                      Cancelar
                    </Button>
                    <Button
                      type="submit"
                      disabled={createMutation.isPending || (user?.role === 'user' && availableServices.length === 0)}
                      className="flex-1"
                    >
                      {createMutation.isPending && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      Enviar Solicitação
                    </Button>
                  </div>
                )}
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
