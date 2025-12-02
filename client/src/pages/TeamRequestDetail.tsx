import { useAuth } from "@/_core/hooks/useAuth";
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
import { Loader2, ArrowLeft, Calendar, User, MessageSquare, Send, UserPlus, Edit } from "lucide-react";
import { useLocation, useRoute } from "wouter";
import { useState } from "react";
import { toast } from "sonner";
import { AttachmentList } from "@/components/FileUpload";

export default function TeamRequestDetail() {
  const { user } = useAuth();
  const [, params] = useRoute("/equipe/solicitacao/:id");
  const [, setLocation] = useLocation();
  const [comment, setComment] = useState("");
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("");
  
  const { data: templates } = trpc.templates.list.useQuery();
  const [statusComment, setStatusComment] = useState("");
  const [newStatus, setNewStatus] = useState("");
  const [selectedCoResponsible, setSelectedCoResponsible] = useState("");
  const [newPriority, setNewPriority] = useState("");
  const [isPriorityDialogOpen, setIsPriorityDialogOpen] = useState(false);
  const [isStatusDialogOpen, setIsStatusDialogOpen] = useState(false);
  const [isCoResponsibleDialogOpen, setIsCoResponsibleDialogOpen] = useState(false);

  const requestId = params?.id ? parseInt(params.id) : 0;
  
  const { data: request, isLoading, refetch } = trpc.requests.getById.useQuery(
    { id: requestId },
    { enabled: requestId > 0 }
  );

  const { data: teamMembers } = trpc.team.members.useQuery();

  const addCommentMutation = trpc.requests.addComment.useMutation({
    onSuccess: () => {
      toast.success("Comentário adicionado com sucesso!");
      setComment("");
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

  const getServiceLabel = (value: string) => {
    return SERVICE_TYPES.find(t => t.value === value)?.label || value;
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (comment.trim().length === 0) {
      toast.error("Por favor, digite um comentário");
      return;
    }
    addCommentMutation.mutate({ requestId, comment: comment.trim() });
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

  if (!user || (user.role !== 'team' && user.role !== 'admin')) {
    return (
      <div className="min-h-screen flex items-center justify-center">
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

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (!request) {
    return (
      <div className="min-h-screen flex items-center justify-center">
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container py-8">
        <div className="max-w-5xl mx-auto">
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
                <div className="flex items-start justify-between">
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-3 flex-wrap">
                      <CardTitle className="text-2xl">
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
                  <div className="flex gap-2 flex-wrap">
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
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-500 dark:text-gray-400">Solicitante</Label>
                    <p className="font-medium">{request.requester?.name || request.requester?.email}</p>
                    {request.requester?.email && (
                      <p className="text-sm text-gray-600 dark:text-gray-400">{request.requester.email}</p>
                    )}
                    {request.requester?.department && (
                      <p className="text-sm text-gray-600 dark:text-gray-400">{request.requester.department}</p>
                    )}
                  </div>
                  <div>
                    <Label className="text-gray-500 dark:text-gray-400">Data de Criação</Label>
                    <p className="font-medium flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      {new Date(request.createdAt).toLocaleString('pt-BR')}
                    </p>
                  </div>
                </div>

                {primaryAssignment && (
                  <div>
                    <Label className="text-gray-500 dark:text-gray-400">Responsável Principal</Label>
                    <p className="font-medium flex items-center gap-2">
                      <User className="h-4 w-4" />
                      {primaryAssignment.user?.name || primaryAssignment.user?.email}
                    </p>
                  </div>
                )}

                {coResponsibles && coResponsibles.length > 0 && (
                  <div>
                    <Label className="text-gray-500 dark:text-gray-400">Co-responsáveis</Label>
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
                  <Label className="text-gray-500 dark:text-gray-400">Descrição</Label>
                  <p className="mt-2 whitespace-pre-wrap text-gray-700 dark:text-gray-300">
                    {request.description}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Anexos */}
            <Card>
              <CardHeader>
                <CardTitle>Anexos</CardTitle>
              </CardHeader>
              <CardContent>
                <AttachmentList requestId={request.id} />
              </CardContent>
            </Card>

            {/* Histórico de Atividades */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Histórico de Atividades
                </CardTitle>
              </CardHeader>
              <CardContent>
                {request.activityLog && request.activityLog.length > 0 ? (
                  <div className="space-y-4">
                    {request.activityLog.map((log) => (
                      <div key={log.id} className="border-l-2 border-gray-200 dark:border-gray-700 pl-4 pb-4">
                        <div className="flex items-start justify-between mb-1">
                          <p className="font-medium text-sm">
                            {log.user?.name || log.user?.email}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {new Date(log.createdAt).toLocaleString('pt-BR')}
                          </p>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {log.actionType === 'created' && 'Criou a solicitação'}
                          {log.actionType === 'assigned' && 'Aceitou como responsável principal'}
                          {log.actionType === 'co_assigned' && 'Foi adicionado como co-responsável'}
                          {log.actionType === 'status_changed' && `Alterou o status para "${STATUS_LABELS[log.newStatus || '']}"`}
                          {log.actionType === 'completed' && 'Concluiu a solicitação'}
                          {log.actionType === 'comment_added' && 'Adicionou um comentário'}
                        </p>
                        {log.comment && (
                          <p className="mt-2 text-sm bg-gray-50 dark:bg-gray-800 p-3 rounded">
                            {log.comment}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                    Nenhuma atividade registrada ainda.
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Adicionar Comentário */}
            <Card>
              <CardHeader>
                <CardTitle>Adicionar Comentário</CardTitle>
                <CardDescription>
                  Todos os envolvidos receberão uma notificação por e-mail
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAddComment} className="space-y-4">
                  {templates && templates.length > 0 && (
                    <div>
                      <Label htmlFor="template-select">Usar Template (opcional)</Label>
                      <Select 
                        value={selectedTemplateId} 
                        onValueChange={(value) => {
                          setSelectedTemplateId(value);
                          if (value) {
                            const template = templates.find(t => t.id.toString() === value);
                            if (template) {
                              setComment(template.body);
                            }
                          }
                        }}
                      >
                        <SelectTrigger id="template-select">
                          <SelectValue placeholder="Selecione um template..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">
                            <span className="text-gray-500">Nenhum template</span>
                          </SelectItem>
                          {templates.map((template) => (
                            <SelectItem key={template.id} value={template.id.toString()}>
                              <div className="flex items-center gap-2">
                                <FileText className="h-4 w-4" />
                                {template.name}
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-gray-500 mt-1">
                        Selecione um template para preencher automaticamente o comentário
                      </p>
                    </div>
                  )}
                  <div>
                    <Label htmlFor="comment-textarea">Comentário</Label>
                    <Textarea
                      id="comment-textarea"
                      placeholder="Digite seu comentário..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      rows={4}
                      className="resize-none"
                    />
                  </div>
                  <Button 
                    type="submit" 
                    disabled={addCommentMutation.isPending || comment.trim().length === 0}
                  >
                    {addCommentMutation.isPending ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="mr-2 h-4 w-4" />
                    )}
                    Enviar Comentário
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
