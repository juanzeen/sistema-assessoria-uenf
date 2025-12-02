import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle, XCircle, Clock, AlertCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export default function PendingRegistrations() {
  const [rejectUserId, setRejectUserId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const { data: pendingUsers, isLoading, refetch } = trpc.users.listPending.useQuery();

  const approveMutation = trpc.users.approveRegistration.useMutation({
    onSuccess: () => {
      toast.success("Cadastro aprovado com sucesso!");
      refetch();
    },
    onError: (error) => {
      toast.error(`Erro ao aprovar cadastro: ${error.message}`);
    },
  });

  const rejectMutation = trpc.users.rejectRegistration.useMutation({
    onSuccess: () => {
      toast.success("Cadastro rejeitado");
      setRejectUserId(null);
      setRejectReason("");
      refetch();
    },
    onError: (error) => {
      toast.error(`Erro ao rejeitar cadastro: ${error.message}`);
    },
  });

  const handleApprove = (userId: number) => {
    approveMutation.mutate({ userId });
  };

  const handleRejectConfirm = () => {
    if (rejectUserId) {
      rejectMutation.mutate({
        userId: rejectUserId,
        reason: rejectReason || undefined,
      });
    }
  };

  if (isLoading) {
    return (
      <div className="container py-8">
        <div className="flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Cadastros Pendentes</h1>
        <p className="text-muted-foreground">
          Aprove ou rejeite novos cadastros de solicitantes
        </p>
      </div>

      {pendingUsers && pendingUsers.length === 0 ? (
        <Alert>
          <Clock className="h-4 w-4" />
          <AlertDescription>
            Não há cadastros pendentes de aprovação no momento.
          </AlertDescription>
        </Alert>
      ) : (
        <div className="grid gap-4">
          {pendingUsers?.map((user) => (
            <Card key={user.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle>{user.name}</CardTitle>
                    <CardDescription>{user.email}</CardDescription>
                  </div>
                  <Badge variant="secondary">
                    <Clock className="mr-1 h-3 w-3" />
                    Pendente
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Departamento</p>
                    <p className="font-medium">{user.department || "Não informado"}</p>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground">Data de Cadastro</p>
                    <p className="font-medium">
                      {new Date(user.createdAt).toLocaleString("pt-BR")}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground">Status do E-mail</p>
                    {user.emailVerified === 1 ? (
                      <Badge variant="default" className="bg-green-600">
                        <CheckCircle className="mr-1 h-3 w-3" />
                        E-mail Verificado
                      </Badge>
                    ) : (
                      <Badge variant="secondary">
                        <AlertCircle className="mr-1 h-3 w-3" />
                        E-mail Não Verificado
                      </Badge>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleApprove(user.id)}
                      disabled={approveMutation.isPending || user.emailVerified === 0}
                      className="flex-1"
                      title={user.emailVerified === 0 ? "Usuário precisa verificar o e-mail primeiro" : ""}
                    >
                      {approveMutation.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Aprovando...
                        </>
                      ) : (
                        <>
                          <CheckCircle className="mr-2 h-4 w-4" />
                          Aprovar
                        </>
                      )}
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={() => setRejectUserId(user.id)}
                      disabled={rejectMutation.isPending}
                      className="flex-1"
                    >
                      <XCircle className="mr-2 h-4 w-4" />
                      Rejeitar
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <AlertDialog open={rejectUserId !== null} onOpenChange={() => setRejectUserId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Rejeitar Cadastro</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja rejeitar este cadastro? O usuário será notificado por e-mail.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-2">
            <Label htmlFor="reason">Motivo (opcional)</Label>
            <Textarea
              id="reason"
              placeholder="Informe o motivo da rejeição..."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={3}
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => {
              setRejectUserId(null);
              setRejectReason("");
            }}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleRejectConfirm}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Rejeitar Cadastro
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
