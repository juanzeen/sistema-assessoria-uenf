import { trpc } from "@/lib/trpc";
import { Header } from "@/components/Header";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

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

export default function PendingRegistrations() {
  const [rejectUserId, setRejectUserId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [approveUserId, setApproveUserId] = useState<number | null>(null);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);

  const { data: pendingUsers, isLoading, refetch } = trpc.users.listPending.useQuery();

  const approveMutation = trpc.users.approveRegistration.useMutation({
    onSuccess: () => {
      toast.success("Cadastro aprovado com sucesso!");
      setApproveUserId(null);
      setSelectedServices([]);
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

  const handleApproveClick = (userId: number) => {
    setApproveUserId(userId);
    setSelectedServices([]); // Resetar seleção
  };

  const handleApproveConfirm = () => {
    if (approveUserId) {
      if (selectedServices.length === 0) {
        toast.error("Selecione pelo menos um serviço");
        return;
      }
      approveMutation.mutate({ 
        userId: approveUserId,
        serviceTypes: selectedServices,
      });
    }
  };

  const handleRejectConfirm = () => {
    if (rejectUserId) {
      rejectMutation.mutate({
        userId: rejectUserId,
        reason: rejectReason || undefined,
      });
    }
  };

  const toggleService = (serviceValue: string) => {
    setSelectedServices(prev => 
      prev.includes(serviceValue)
        ? prev.filter(s => s !== serviceValue)
        : [...prev, serviceValue]
    );
  };

  const selectAll = () => {
    setSelectedServices(SERVICE_TYPES.map(s => s.value));
  };

  const selectNone = () => {
    setSelectedServices([]);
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
                      onClick={() => handleApproveClick(user.id)}
                      disabled={approveMutation.isPending || user.emailVerified === 0}
                      className="flex-1"
                      title={user.emailVerified === 0 ? "Usuário precisa verificar o e-mail primeiro" : ""}
                    >
                      <CheckCircle className="mr-2 h-4 w-4" />
                      Aprovar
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

      {/* Modal de Aprovação com Seleção de Serviços */}
      <Dialog open={approveUserId !== null} onOpenChange={() => setApproveUserId(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Aprovar Cadastro e Definir Permissões</DialogTitle>
            <DialogDescription>
              Selecione quais serviços o usuário poderá solicitar. Você pode alterar essas permissões a qualquer momento na gestão de usuários.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="flex gap-2">
              <Button type="button" variant="outline" size="sm" onClick={selectAll}>
                Selecionar Todos
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={selectNone}>
                Desmarcar Todos
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {SERVICE_TYPES.map((service) => (
                <div key={service.value} className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-accent">
                  <Checkbox
                    id={`service-${service.value}`}
                    checked={selectedServices.includes(service.value)}
                    onCheckedChange={() => toggleService(service.value)}
                  />
                  <label
                    htmlFor={`service-${service.value}`}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex-1"
                  >
                    {service.label}
                  </label>
                </div>
              ))}
            </div>

            <div className="bg-muted p-3 rounded-lg">
              <p className="text-sm text-muted-foreground">
                <strong>{selectedServices.length}</strong> serviço(s) selecionado(s)
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setApproveUserId(null)}>
              Cancelar
            </Button>
            <Button 
              onClick={handleApproveConfirm}
              disabled={approveMutation.isPending || selectedServices.length === 0}
            >
              {approveMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Aprovando...
                </>
              ) : (
                <>
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Aprovar Cadastro
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal de Rejeição */}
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
              rows={4}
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
              disabled={rejectMutation.isPending}
            >
              {rejectMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Rejeitando...
                </>
              ) : (
                "Rejeitar"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
