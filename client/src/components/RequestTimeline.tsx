import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { MessageCircle, Activity, Send, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface RequestTimelineProps {
  requestId: number;
}

const STATUS_LABELS: Record<string, string> = {
  pending: "Pendente",
  assigned: "Atribuída",
  in_progress: "Em Andamento",
  completed: "Concluída",
  cancelled: "Cancelada",
};

const ACTION_LABELS: Record<string, string> = {
  created: "criou a solicitação",
  assigned: "atribuiu a solicitação",
  co_assigned: "foi adicionado como co-responsável",
  status_changed: "alterou o status",
  comment_added: "adicionou um comentário",
  completed: "concluiu a solicitação",
};

export function RequestTimeline({ requestId }: RequestTimelineProps) {
  const [newComment, setNewComment] = useState("");
  
  const { data: timeline, isLoading, refetch } = trpc.comments.getTimeline.useQuery(
    { requestId },
    { refetchInterval: 30000 } // Atualizar a cada 30 segundos
  );

  const addCommentMutation = trpc.comments.add.useMutation({
    onSuccess: () => {
      toast.success("Comentário adicionado com sucesso");
      setNewComment("");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao adicionar comentário");
    },
  });

  const handleSubmitComment = () => {
    if (!newComment.trim()) {
      toast.error("Digite um comentário");
      return;
    }

    addCommentMutation.mutate({
      requestId,
      content: newComment.trim(),
    });
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!timeline) {
    return null;
  }

  // Combinar comentários e atividades em uma única timeline ordenada
  const combinedTimeline = [
    ...timeline.comments.map((c) => ({
      type: "comment" as const,
      id: `comment-${c.id}`,
      createdAt: c.createdAt,
      user: c.user,
      content: c.content,
    })),
    ...timeline.activities.map((a) => ({
      type: "activity" as const,
      id: `activity-${a.id}`,
      createdAt: a.createdAt,
      user: a.user,
      actionType: a.actionType,
      comment: a.comment,
      previousStatus: a.previousStatus,
      newStatus: a.newStatus,
    })),
  ].sort((a, b) => b.createdAt - a.createdAt);

  return (
    <div className="space-y-6">
      {/* Formulário de novo comentário */}
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-4">
            <div className="flex items-start gap-2">
              <MessageCircle className="h-5 w-5 text-muted-foreground mt-2" />
              <div className="flex-1 space-y-2">
                <Textarea
                  placeholder="Adicione um comentário..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  rows={3}
                  maxLength={2000}
                  disabled={addCommentMutation.isPending}
                />
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    {newComment.length}/2000 caracteres
                  </span>
                  <Button
                    onClick={handleSubmitComment}
                    disabled={!newComment.trim() || addCommentMutation.isPending}
                    size="sm"
                  >
                    {addCommentMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Enviando...
                      </>
                    ) : (
                      <>
                        <Send className="mr-2 h-4 w-4" />
                        Enviar Comentário
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Timeline de comentários e atividades */}
      <Card>
        <CardContent className="pt-6">
          <h3 className="text-lg font-semibold mb-4">Histórico e Comentários</h3>
          
          {combinedTimeline.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              Nenhum comentário ou atividade ainda
            </p>
          ) : (
            <div className="space-y-4">
              {combinedTimeline.map((item) => (
                <div key={item.id} className="flex gap-4">
                  <div className="flex-shrink-0">
                    {item.type === "comment" ? (
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <MessageCircle className="h-5 w-5" />
                      </div>
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                        <Activity className="h-5 w-5 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-1 space-y-1">
                    <div className="flex items-baseline gap-2">
                      <span className="font-medium">
                        {item.user?.name || "Usuário Desconhecido"}
                      </span>
                      {item.type === "activity" && item.actionType && (
                        <span className="text-sm text-muted-foreground">
                          {ACTION_LABELS[item.actionType] || item.actionType}
                        </span>
                      )}
                      {item.type === "activity" && 
                       item.actionType === "status_changed" && 
                       item.previousStatus && 
                       item.newStatus && (
                        <span className="text-sm text-muted-foreground">
                          de <strong>{STATUS_LABELS[item.previousStatus]}</strong> para{" "}
                          <strong>{STATUS_LABELS[item.newStatus]}</strong>
                        </span>
                      )}
                    </div>
                    
                    {item.type === "comment" && (
                      <p className="text-sm whitespace-pre-wrap bg-muted rounded-lg p-3">
                        {item.content}
                      </p>
                    )}
                    
                    {item.type === "activity" && item.comment && (
                      <p className="text-sm text-muted-foreground italic">
                        {item.comment}
                      </p>
                    )}
                    
                    <p className="text-xs text-muted-foreground">
                      {new Date(item.createdAt).toLocaleString("pt-BR", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
