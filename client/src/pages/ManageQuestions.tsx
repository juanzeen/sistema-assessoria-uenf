import { useState } from "react";
import { Header } from "@/components/Header";
import { trpc } from "../lib/trpc";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Checkbox } from "../components/ui/checkbox";
import { toast } from "sonner";
import { Plus, Trash2, Edit, ArrowUp, ArrowDown } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import {Loader2} from "lucide-react"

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

export default function ManageQuestions() {
  const { user } = useAuth();
  const [selectedService, setSelectedService] = useState<string>(
    "cobertura_jornalistica"
  );
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<any>(null);
  const [questionText, setQuestionText] = useState("");
  const [isRequired, setIsRequired] = useState(false);

  const utils = trpc.useUtils();

  const { data: questions = [], isLoading } =
    trpc.serviceQuestions.listAll.useQuery({
      serviceType: selectedService as any,
    });

  const createMutation = trpc.serviceQuestions.create.useMutation({
    onSuccess: () => {
      toast.success("Pergunta criada com sucesso!");
      utils.serviceQuestions.listAll.invalidate();
      setIsDialogOpen(false);
      setQuestionText("");
      setIsRequired(false);
    },
    onError: error => {
      toast.error("Erro ao criar pergunta: " + error.message);
    },
  });

  const updateMutation = trpc.serviceQuestions.update.useMutation({
    onSuccess: () => {
      toast.success("Pergunta atualizada com sucesso!");
      utils.serviceQuestions.listAll.invalidate();
      setIsDialogOpen(false);
      setEditingQuestion(null);
      setQuestionText("");
      setIsRequired(false);
    },
    onError: error => {
      toast.error("Erro ao atualizar pergunta: " + error.message);
    },
  });

  const deleteMutation = trpc.serviceQuestions.delete.useMutation({
    onSuccess: () => {
      toast.success("Pergunta excluída com sucesso!");
      utils.serviceQuestions.listAll.invalidate();
    },
    onError: error => {
      toast.error("Erro ao excluir pergunta: " + error.message);
    },
  });

  const reorderMutation = trpc.serviceQuestions.reorder.useMutation({
    onSuccess: () => {
      utils.serviceQuestions.listAll.invalidate();
    },
  });

  const handleSave = () => {
    if (!questionText.trim()) {
      toast.error("Digite o texto da pergunta");
      return;
    }

    if (editingQuestion) {
      updateMutation.mutate({
        id: editingQuestion.id,
        question: questionText,
        required: isRequired ? 1 : 0,
      });
    } else {
      const maxOrder =
        questions.length > 0 ? Math.max(...questions.map(q => q.order)) : -1;
      createMutation.mutate({
        serviceType: selectedService as any,
        question: questionText,
        order: maxOrder + 1,
        required: isRequired ? 1 : 0,
      });
    }
  };

  const handleEdit = (question: any) => {
    setEditingQuestion(question);
    setQuestionText(question.question);
    setIsRequired(question.required === 1);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm("Tem certeza que deseja excluir esta pergunta?")) {
      deleteMutation.mutate({ id });
    }
  };

  const handleMoveUp = (question: any, index: number) => {
    if (index === 0) return;
    const prevQuestion = questions[index - 1];
    reorderMutation.mutate({
      updates: [
        { id: question.id, order: prevQuestion.order },
        { id: prevQuestion.id, order: question.order },
      ],
    });
  };

  const handleMoveDown = (question: any, index: number) => {
    if (index === questions.length - 1) return;
    const nextQuestion = questions[index + 1];
    reorderMutation.mutate({
      updates: [
        { id: question.id, order: nextQuestion.order },
        { id: nextQuestion.id, order: question.order },
      ],
    });
  };

  const handleToggleActive = (question: any) => {
    updateMutation.mutate({
      id: question.id,
      active: question.active === 1 ? 0 : 1,
    });
  };

  const openNewDialog = () => {
    setEditingQuestion(null);
    setQuestionText("");
    setIsRequired(false);
    setIsDialogOpen(true);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (!user || (user.role !== "team" && user.role !== "admin")) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <Header />
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Acesso Restrito</CardTitle>
            <CardDescription>
              Esta área é restrita aos membros da equipe da Assessoria de
              Comunicação.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <Header />
      <div className="container py-8 mx-auto">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">
              Gerenciar Perguntas Customizadas
            </h1>
            <p className="text-muted-foreground">
              Configure perguntas específicas para cada tipo de serviço que
              serão respondidas pelos solicitantes
            </p>
          </div>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Selecione o Tipo de Serviço</CardTitle>
              <CardDescription>
                Escolha o tipo de serviço para gerenciar suas perguntas
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Select
                value={selectedService}
                onValueChange={setSelectedService}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SERVICE_TYPES.map(type => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          <div className="flex flex-col gap-5 sm:flex-row justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">
              Perguntas para{" "}
              {SERVICE_TYPES.find(t => t.value === selectedService)?.label}
            </h2>
            <Button onClick={openNewDialog}>
              <Plus className="mr-2 h-4 w-4" />
              Nova Pergunta
            </Button>
          </div>

          {isLoading ? (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                Carregando perguntas...
              </CardContent>
            </Card>
          ) : questions.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                Nenhuma pergunta cadastrada para este tipo de serviço.
                <br />
                Clique em "Nova Pergunta" para adicionar.
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {questions.map((question, index) => (
                <Card
                  key={question.id}
                  className={question.active === 0 ? "opacity-50" : ""}
                >
                  <CardContent className="py-4">
                    <div className="flex items-start gap-4">
                      <div className="flex flex-col gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleMoveUp(question, index)}
                          disabled={index === 0}
                        >
                          <ArrowUp className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleMoveDown(question, index)}
                          disabled={index === questions.length - 1}
                        >
                          <ArrowDown className="h-4 w-4" />
                        </Button>
                      </div>

                      <div className="flex-1">
                        <div className="flex flex-col gap-2 sm:flex-row items-start justify-between">
                          <div>
                            <p className="font-medium">{question.question}</p>
                            <div className="flex gap-2 mt-1">
                              {question.required === 1 && (
                                <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded">
                                  Obrigatória
                                </span>
                              )}
                              {question.active === 0 && (
                                <span className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded">
                                  Inativa
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleToggleActive(question)}
                            >
                              {question.active === 1 ? "Desativar" : "Ativar"}
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEdit(question)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(question.id)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {editingQuestion ? "Editar Pergunta" : "Nova Pergunta"}
                </DialogTitle>
                <DialogDescription>
                  {editingQuestion
                    ? "Edite o texto e as configurações da pergunta"
                    : "Adicione uma nova pergunta para este tipo de serviço"}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="question">Texto da Pergunta</Label>
                  <Input
                    id="question"
                    value={questionText}
                    onChange={e => setQuestionText(e.target.value)}
                    placeholder="Ex: Qual é a data do evento?"
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="required"
                    checked={isRequired}
                    onCheckedChange={checked =>
                      setIsRequired(checked as boolean)
                    }
                  />
                  <Label htmlFor="required" className="cursor-pointer">
                    Resposta obrigatória
                  </Label>
                </div>
              </div>

              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                >
                  Cancelar
                </Button>
                <Button onClick={handleSave}>
                  {editingQuestion ? "Salvar Alterações" : "Criar Pergunta"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  );
}
