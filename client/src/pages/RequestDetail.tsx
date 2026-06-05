import { useAuth } from "@/_core/hooks/useAuth";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { SERVICE_TYPES, STATUS_LABELS, STATUS_COLORS } from "@shared/serviceTypes";
import { PRIORITY_LABELS, PRIORITY_COLORS } from "@shared/priorities";
import { Loader2, ArrowLeft, Calendar, User } from "lucide-react";
import { useLocation, useRoute } from "wouter";
import { FileUpload, AttachmentList } from "@/components/FileUpload";
import { RequestTimeline } from "@/components/RequestTimeline";

export default function RequestDetail() {
  const { user } = useAuth();
  const [, params] = useRoute("/solicitacao/:id");
  const [, setLocation] = useLocation();

  const requestId = params?.id ? parseInt(params.id) : 0;

  const { data: request, isLoading } = trpc.requests.getById.useQuery(
    { id: requestId },
    { enabled: requestId > 0 }
  );

  const { data: requestAnswers = [] } = trpc.requests.getAnswers.useQuery(
    { requestId },
    { enabled: requestId > 0 }
  );

  const isAllowed = () => {
    if (user?.id === request?.requesterId) {
      return true
    }

    if (user?.role === 'admin' || user?.role === 'team') {
      return true
    }

    return false
  }

  const getServiceLabel = (value: string) => {
    return SERVICE_TYPES.find(t => t.value === value)?.label || value;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
      <Header />
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (!user || !isAllowed()) {
    return (
      <div className="min-h-screen flex items-center justify-center">
      <Header />
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Acesso Restrito</CardTitle>
            <CardDescription>
              Você não está autorizado a visualizar esta solicitação.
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900" style={{maxWidth: '100vw'}}>
      <Header />
      <div className="container py-4 md:py-8">
        <div className="max-w-5xl mx-auto w-full">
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
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-500 dark:text-gray-400 text-sm">Solicitante</Label>
                    <p className="font-medium text-sm md:text-base" style={{wordBreak: 'break-word', overflowWrap: 'break-word'}}>{request.requester?.name || request.requester?.email}</p>
                    {request.requester?.department && (
                      <p className="text-sm text-gray-600 dark:text-gray-400">{request.requester.department}</p>
                    )}
                  </div>
                  <div>
                    <Label className="text-gray-500 dark:text-gray-400 text-sm">Data de Criação</Label>
                    <p className="font-medium text-sm md:text-base flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      {new Date(request.createdAt).toLocaleString('pt-BR')}
                    </p>
                  </div>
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

            {/* Timeline de Comentários e Histórico */}
            <RequestTimeline requestId={request.id} />
          </div>
        </div>
      </div>
    </div>
  );
}
