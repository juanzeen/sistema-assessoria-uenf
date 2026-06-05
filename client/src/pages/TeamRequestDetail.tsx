import { useAuth } from "@/_core/hooks/useAuth";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileText } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { SERVICE_TYPES, STATUS_LABELS, STATUS_COLORS } from "@shared/serviceTypes";
import { PRIORITY_LABELS, PRIORITY_COLORS, PRIORITY_LEVELS } from "@shared/priorities";
import { Loader2, ArrowLeft, Calendar, User, UserPlus, Edit } from "lucide-react";
import { useLocation, useRoute } from "wouter";
import { useState } from "react";
import { toast } from "sonner";
import { AttachmentList, FileUpload } from "@/components/FileUpload";
import { RequestTimeline } from "@/components/RequestTimeline";

export default function TeamRequestDetail() {
  const { user } = useAuth();
  const [, params] = useRoute("/equipe/solicitacao/:id");
  const [, setLocation] = useLocation();
  const [statusComment, setStatusComment] = useState("");
  const [newStatus, setNewStatus] = useState("");
  const [selectedCoResponsible, setSelectedCoResponsible] = useState("");
  const [newPriority, setNewPriority] = useState("");
  const [isPriorityDialogOpen, setIsPriorityDialogOpen] = useState(false);
  const [isStatusDialogOpen, setIsStatusDialogOpen] = useState(false);
  const [isCoResponsibleDialogOpen, setIsCoResponsibleDialogOpen] = useState(false);
  const [isDeadlineDialogOpen, setIsDeadlineDialogOpen] = useState(false);
  const [newDeadline, setNewDeadline] = useState("");

  const requestId = params?.id ? parseInt(params.id) : 0;

  const { data: request, isLoading, refetch } = trpc.requests.getById.useQuery(
    { id: requestId },
    { enabled: requestId > 0 }
  );

  const { data: requestAnswers = [] } = trpc.requests.getAnswers.useQuery(
    { requestId },
    { enabled: requestId > 0 }
  );

  const { data: teamMembers } = trpc.team.members.useQuery();

  const addCommentMutation_UNUSED = trpc.requests.addComment.useMutation({
    onSuccess: () => {
      toast.success("Comentário adicionado com sucesso!");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao adicionar comentário");
    },
  });

  const updateStatusMutation = trpc.requests.updateStatus.useMutation({
    onSuccess: () => {
      toast.success("Status atualizado com sucesso!");
      setIsStatusDialogOpen(false);
      setNewStatus("");
      setStatusComment("");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao atualizar status");
    },
  });

  const updatePriorityMutation = trpc.requests.updatePriority.useMutation({
    onSuccess: () => {
      toast.success("Prioridade atualizada com sucesso!");
      setIsPriorityDialogOpen(false);
      setNewPriority("");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao atualizar prioridade");
    },
  });

  const addCoResponsibleMutation = trpc.requests.addCoResponsible.useMutation({
    onSuccess: () => {
      toast.success("Co-responsável adicionado com sucesso!");
      setIsCoResponsibleDialogOpen(false);
      setSelectedCoResponsible("");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao adicionar co-responsável");
    },
  });

  const updateDeadlineMutation = trpc.requests.updateDeadline.useMutation({
    onSuccess: () => {
      toast.success("Prazo atualizado com sucesso!");
      setIsDeadlineDialogOpen(false);
      setNewDeadline("");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao atualizar prazo");
    },
  });

  const getServiceLabel = (value: string) => {
    return SERVICE_TYPES.find(t => t.value === value)?.label || value;
  };



  const handleUpdateStatus = () => {
    if (!newStatus) {
      toast.error("Por favor, selecione um status");
      return;
    }
    updateStatusMutation.mutate({
      requestId,
      status: newStatus as any,
      comment: statusComment.trim() || undefined,
    });
  };

  const handleUpdatePriority = () => {
    if (!newPriority) {
      toast.error("Por favor, selecione uma prioridade");
      return;
    }
    updatePriorityMutation.mutate({
      requestId,
      priority: newPriority as any,
    });
  };

  const handleAddCoResponsible = () => {
    if (!selectedCoResponsible) {
      toast.error("Por favor, selecione um membro da equipe");
      return;
    }
    addCoResponsibleMutation.mutate({
      requestId,
      userId: parseInt(selectedCoResponsible),
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
      <Header />
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (!user || (user.role !== 'team' && user.role !== 'admin')) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-20">
      <Header />
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Acesso Restrito</CardTitle>
            <CardDescription>
              Esta área é restrita aos membros da equipe da Assessoria de Comunicação.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }


  if (!request) {
    return (
      <div className="min-h-screen flex items-center justify-center">
      <Header />
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Solicitação não encontrada</CardTitle>
          </CardHeader>
          <CardContent>
            <Button onClick={() => setLocation("/equipe/solicitacoes")}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Voltar
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const primaryAssignment = request.assignments?.find(a => a.isPrimary === 1);
  const coResponsibles = request.assignments?.filter(a => a.isPrimary === 0);
  const assignedUserIds = request.assignments?.map(a => a.userId) || [];
  const availableTeamMembers = teamMembers?.filter(m => !assignedUserIds.includes(m.id)) || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900" style={{maxWidth: '100vw'}}>
      <Header />
      <div className="container py-4 md:py-8">
        <div className="max-w-5xl mx-auto w-full">
          <Button
            variant="ghost"
            onClick={() => setLocation("/equipe/solicitacoes")}
            className="mb-6"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>

          <div className="grid gap-6">
            {/* Informações Principais e Ações */}
            <Card>
              <CardHeader>
                <div className="flex flex-col md:flex-row items-start justify-between gap-4">
                  <div className="space-y-1 flex-1 w-full">
                    <div className="flex items-center gap-2 md:gap-3 flex-wrap">
                      <CardTitle className="text-xl md:text-2xl">
                        Solicitação #{request.id}
                      </CardTitle>
                      <Badge className={STATUS_COLORS[request.status]}>
                        {STATUS_LABELS[request.status]}
                      </Badge>
                      <Badge className={PRIORITY_COLORS[request.priority]}>
                        {PRIORITY_LABELS[request.priority]}
                      </Badge>
                    </div>
                    <CardDescription className="text-base">
                      {getServiceLabel(request.serviceType)}
                    </CardDescription>
                  </div>
                  <div className="flex gap-2 flex-wrap w-full md:w-auto">
                    <Dialog open={isPriorityDialogOpen} onOpenChange={setIsPriorityDialogOpen}>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm">
                          <Edit className="mr-2 h-4 w-4" />
                          Alterar Prioridade
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Alterar Prioridade da Solicitação</DialogTitle>
                          <DialogDescription>
                            Defina o nível de urgência para priorizar o atendimento
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <Label>Nova Prioridade</Label>
                            <Select value={newPriority} onValueChange={setNewPriority}>
                              <SelectTrigger>
                                <SelectValue placeholder="Selecione a prioridade" />
                              </SelectTrigger>
                              <SelectContent>
                                {PRIORITY_LEVELS.map((level) => (
                                  <SelectItem key={level.value} value={level.value}>
                                    {level.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <Button
                            onClick={handleUpdatePriority}
                            disabled={updatePriorityMutation.isPending || !newPriority}
                            className="w-full"
                          >
                            {updatePriorityMutation.isPending ? (
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : null}
                            Atualizar Prioridade
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>

                    <Dialog open={isStatusDialogOpen} onOpenChange={setIsStatusDialogOpen}>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm">
                          <Edit className="mr-2 h-4 w-4" />
                          Alterar Status
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Alterar Status da Solicitação</DialogTitle>
                          <DialogDescription>
                            Selecione o novo status e adicione uma observação se necessário
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <Label>Novo Status</Label>
                            <Select value={newStatus} onValueChange={setNewStatus}>
                              <SelectTrigger>
                                <SelectValue placeholder="Selecione o status" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="assigned">Atribuída</SelectItem>
                                <SelectItem value="in_progress">Em Andamento</SelectItem>
                                <SelectItem value="completed">Concluída</SelectItem>
                                <SelectItem value="cancelled">Cancelada</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label>Observação (opcional)</Label>
                            <Textarea
                              value={statusComment}
                              onChange={(e) => setStatusComment(e.target.value)}
                              placeholder="Adicione uma observação sobre a mudança de status..."
                              rows={3}
                            />
                          </div>
                          <Button
                            onClick={handleUpdateStatus}
                            disabled={updateStatusMutation.isPending || !newStatus}
                            className="w-full"
                          >
                            {updateStatusMutation.isPending ? (
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : null}
                            Atualizar Status
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>

                    <Dialog open={isDeadlineDialogOpen} onOpenChange={setIsDeadlineDialogOpen}>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm">
                          <Calendar className="mr-2 h-4 w-4" />
                          Definir Prazo
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Definir Prazo da Solicitação</DialogTitle>
                          <DialogDescription>
                            Defina uma data limite para conclusão desta solicitação
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <Label>Data do Prazo</Label>
                            <input
                              type="date"
                              value={newDeadline}
                              onChange={(e) => setNewDeadline(e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                          <Button
                            onClick={() => {
                              if (newDeadline) {
                                const deadlineTimestamp = new Date(newDeadline).setHours(23, 59, 59, 999);
                                updateDeadlineMutation.mutate({
                                  requestId: request.id,
                                  deadline: deadlineTimestamp,
                                });
                              }
                            }}
                            disabled={updateDeadlineMutation.isPending || !newDeadline}
                            className="w-full"
                          >
                            {updateDeadlineMutation.isPending ? (
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : null}
                            Definir Prazo
                          </Button>
                          {request.deadline && (
                            <Button
                              variant="outline"
                              onClick={() => {
                                updateDeadlineMutation.mutate({
                                  requestId: request.id,
                                  deadline: null,
                                });
                              }}
                              disabled={updateDeadlineMutation.isPending}
                              className="w-full"
                            >
                              Remover Prazo
                            </Button>
                          )}
                        </div>
                      </DialogContent>
                    </Dialog>

                    {primaryAssignment && (
                      <Dialog open={isCoResponsibleDialogOpen} onOpenChange={setIsCoResponsibleDialogOpen}>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            <UserPlus className="mr-2 h-4 w-4" />
                            Adicionar Co-responsável
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Adicionar Co-responsável</DialogTitle>
                            <DialogDescription>
                              Selecione um membro da equipe para ajudar nesta solicitação
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div>
                              <Label>Membro da Equipe</Label>
                              <Select value={selectedCoResponsible} onValueChange={setSelectedCoResponsible}>
                                <SelectTrigger>
                                  <SelectValue placeholder="Selecione um membro" />
                                </SelectTrigger>
                                <SelectContent>
                                  {availableTeamMembers.map((member) => (
                                    <SelectItem key={member.id} value={member.id.toString()}>
                                      {member.name || member.email}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <Button
                              onClick={handleAddCoResponsible}
                              disabled={addCoResponsibleMutation.isPending || !selectedCoResponsible}
                              className="w-full"
                            >
                              {addCoResponsibleMutation.isPending ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              ) : null}
                              Adicionar
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2 border rounded-lg p-3 bg-muted/30">
                    <Label className="text-gray-500 dark:text-gray-400 text-sm font-semibold">Dados do Solicitante</Label>
                    <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1">
                      <p className="font-medium text-sm md:text-base" style={{wordBreak: 'break-word', overflowWrap: 'break-word'}}>{request.requester?.name || request.requester?.email}</p>
                      {request.requester?.email && (
                        <p className="text-sm text-gray-600 dark:text-gray-400">{request.requester.email}</p>
                      )}
                      {(request.requester as any)?.whatsapp && (
                        <p className="text-sm text-gray-600 dark:text-gray-400">WhatsApp: {(request.requester as any).whatsapp}</p>
                      )}
                      {(request.requester as any)?.funcao && (
                        <p className="text-sm text-gray-600 dark:text-gray-400">Função: {{
                          docente: 'Docente',
                          servidor: 'Servidor',
                          funcionario: 'Funcionário',
                          bolsista: 'Bolsista',
                          estagiario: 'Estagiário',
                        }[(request.requester as any).funcao as string] || (request.requester as any).funcao}</p>
                      )}
                      {(request.requester as any)?.setor && (
                        <p className="text-sm text-gray-600 dark:text-gray-400">Setor: {(request.requester as any).setor}</p>
                      )}
                      {(request.requester as any)?.chefiaImediataName && (
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Chefia: {(request.requester as any).chefiaImediataName}
                          {(request.requester as any)?.chefiaImediataEmail && (
                            <span className="ml-1 text-xs">({(request.requester as any).chefiaImediataEmail})</span>
                          )}
                        </p>
                      )}
                      {request.requester?.department && (
                        <p className="text-sm text-gray-600 dark:text-gray-400">Departamento: {request.requester.department}</p>
                      )}
                    </div>
                  </div>
                  <div>
                    <Label className="text-gray-500 dark:text-gray-400 text-sm">Data de Criação</Label>
                    <p className="font-medium text-sm md:text-base flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      {new Date(request.createdAt).toLocaleString('pt-BR')}
                    </p>
                  </div>
                  {request.deadline && (
                    <div>
                      <Label className="text-gray-500 dark:text-gray-400 text-sm">Prazo</Label>
                      <p className={`font-medium text-sm md:text-base flex items-center gap-2 ${
                        request.deadline < Date.now() && request.status !== 'completed' && request.status !== 'cancelled'
                          ? 'text-red-600 dark:text-red-400'
                          : ''
                      }`}>
                        <Calendar className="h-4 w-4" />
                        {new Date(request.deadline).toLocaleDateString('pt-BR')}
                        {request.deadline < Date.now() && request.status !== 'completed' && request.status !== 'cancelled' && (
                          <Badge variant="destructive" className="ml-2">Atrasado</Badge>
                        )}
                      </p>
                    </div>
                  )}
                </div>

                {primaryAssignment && (
                  <div>
                    <Label className="text-gray-500 dark:text-gray-400 text-sm">Responsável Principal</Label>
                    <p className="font-medium text-sm md:text-base flex items-center gap-2 break-words">
                      <User className="h-4 w-4" />
                      {primaryAssignment.user?.name || primaryAssignment.user?.email}
                    </p>
                  </div>
                )}

                {coResponsibles && coResponsibles.length > 0 && (
                  <div>
                    <Label className="text-gray-500 dark:text-gray-400 text-sm">Co-responsáveis</Label>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {coResponsibles.map((assignment) => (
                        <Badge key={assignment.id} variant="outline">
                          {assignment.user?.name || assignment.user?.email}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <Label className="text-gray-500 dark:text-gray-400 text-sm">Descrição</Label>
                  <p className="mt-2 whitespace-pre-wrap text-sm md:text-base text-gray-700 dark:text-gray-300" style={{wordBreak: 'break-word', overflowWrap: 'break-word'}}>
                    {request.description}
                  </p>
                </div>

                {/* Perguntas e Respostas */}
                {requestAnswers.length > 0 && (
                  <div className="border-t pt-6">
                    <Label className="text-gray-500 dark:text-gray-400 text-base md:text-lg mb-4 block">
                      Informações Adicionais
                    </Label>
                    <div className="space-y-4">
                      {requestAnswers.map((answer) => (
                        <div key={answer.id} className="bg-gray-50 dark:bg-gray-800 p-3 md:p-4 rounded-lg">
                          <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                            {answer.question}
                          </Label>
                          <p className="mt-2 text-sm md:text-base text-gray-900 dark:text-gray-100 whitespace-pre-wrap" style={{wordBreak: 'break-word', overflowWrap: 'break-word'}}>
                            {answer.answer}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Anexos */}
            <Card>
              <CardHeader>
                <CardTitle>Anexos</CardTitle>
                <CardDescription>Adicione arquivos relacionados à solicitação</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <FileUpload
                  requestId={request.id}
                  onUploadComplete={() => refetch()}
                />
                <div className="border-t pt-6">
                  <h4 className="text-sm font-medium mb-4">Arquivos Anexados</h4>
                  <AttachmentList requestId={request.id} />
                </div>
              </CardContent>
            </Card>

            {/* Timeline de Comentários e Histórico */}
            <RequestTimeline requestId={request.id} />
          </div>
        </div>
      </div>
    </div>
  );
}
