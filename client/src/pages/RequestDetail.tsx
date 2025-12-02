import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { SERVICE_TYPES, STATUS_LABELS, STATUS_COLORS } from "@shared/serviceTypes";
import { PRIORITY_LABELS, PRIORITY_COLORS } from "@shared/priorities";
import { Loader2, ArrowLeft, Calendar, User, MessageSquare, Send } from "lucide-react";
import { useLocation, useRoute } from "wouter";
import { useState } from "react";
import { toast } from "sonner";
import { FileUpload, AttachmentList } from "@/components/FileUpload";

export default function RequestDetail() {
  const { user } = useAuth();
  const [, params] = useRoute("/solicitacao/:id");
  const [, setLocation] = useLocation();
  const [comment, setComment] = useState("");

  const requestId = params?.id ? parseInt(params.id) : 0;
  
  const { data: request, isLoading, refetch } = trpc.requests.getById.useQuery(
    { id: requestId },
    { enabled: requestId > 0 }
  );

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

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Acesso Restrito</CardTitle>
            <CardDescription>
              Você precisa estar autenticado para visualizar esta solicitação.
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
            <CardDescription>
              A solicitação que você está procurando não existe.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => setLocation("/minhas-solicitacoes")}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Voltar
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isTeamMember = user.role === 'team' || user.role === 'admin';
  const primaryAssignment = request.assignments?.find(a => a.isPrimary === 1);
  const coResponsibles = request.assignments?.filter(a => a.isPrimary === 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container py-8">
        <div className="max-w-5xl mx-auto">
          <Button 
            variant="ghost" 
            onClick={() => setLocation(isTeamMember ? "/equipe/solicitacoes" : "/minhas-solicitacoes")}
            className="mb-6"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>

          <div className="grid gap-6">
            {/* Informações Principais */}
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
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-500 dark:text-gray-400">Solicitante</Label>
                    <p className="font-medium">{request.requester?.name || request.requester?.email}</p>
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
                
                <div className="mt-6 pt-6 border-t">
                  <h3 className="text-sm font-semibold mb-3">Adicionar Novo Anexo</h3>
                  <FileUpload requestId={request.id} onUploadComplete={() => {
                    // Recarregar anexos
                    window.location.reload();
                  }} />
                </div>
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
                  <Textarea
                    placeholder="Digite seu comentário..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    rows={4}
                    className="resize-none"
                  />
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
