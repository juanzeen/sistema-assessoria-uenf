import { useState } from "react";
import { Header } from "@/components/Header";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { SERVICE_TYPES, STATUS_LABELS, STATUS_COLORS } from "@shared/serviceTypes";
import { PRIORITY_LABELS, PRIORITY_COLORS, PRIORITY_ORDER } from "@shared/priorities";
import { Loader2, FileText, Calendar, User, CheckCircle, Plus } from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { RequestFilters, applyFilters, type RequestFiltersState } from "@/components/RequestFilters";

export default function TeamRequests() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  const { data: allRequests, isLoading: loadingAll, refetch: refetchAll } = trpc.requests.all.useQuery();
  const { data: myAssignments, isLoading: loadingMy, refetch: refetchMy } = trpc.requests.myAssignments.useQuery();
  const { data: teamMembers } = trpc.team.members.useQuery();

  const [filters, setFilters] = useState<RequestFiltersState>({
    searchTerm: "",
    status: "",
    serviceType: "",
    priority: "",
    dateFrom: "",
    dateTo: "",
    assignedTo: "",
  });

  const assignMutation = trpc.requests.assign.useMutation({
    onSuccess: () => {
      toast.success("Solicitação atribuída com sucesso!");
      refetchAll();
      refetchMy();
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao atribuir solicitação");
    },
  });

  const getServiceLabel = (value: string) => {
    return SERVICE_TYPES.find(t => t.value === value)?.label || value;
  };

  const handleAssign = (requestId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    assignMutation.mutate({ requestId, isPrimary: true });
  };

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

  // Aplicar filtros em todas as solicitações
  const filteredRequests = allRequests ? applyFilters(allRequests, filters) : [];
  const filteredMyAssignments = myAssignments ? applyFilters(myAssignments, filters) : [];

  const pendingRequests = filteredRequests
    .filter(r => r.status === 'pending')
    .sort((a, b) => PRIORITY_ORDER[b.priority] - PRIORITY_ORDER[a.priority]);

  const activeRequests = filteredRequests
    .filter(r => ['assigned', 'in_progress'].includes(r.status))
    .sort((a, b) => PRIORITY_ORDER[b.priority] - PRIORITY_ORDER[a.priority]);

  const completedRequests = filteredRequests
    .filter(r => r.status === 'completed')
    .sort((a, b) => (b.completedAt || 0) - (a.completedAt || 0));

  const renderRequestCard = (request: typeof filteredRequests[0], showAssignButton = false) => (
    <Card
      key={request.id}
      className="hover:shadow-lg transition-shadow cursor-pointer"
      onClick={() => setLocation(`/equipe/solicitacao/${request.id}`)}
    >
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-1 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <CardTitle className="text-lg">
                Solicitação #{request.id}
              </CardTitle>
              <Badge className={STATUS_COLORS[request.status]}>
                {STATUS_LABELS[request.status]}
              </Badge>
              <Badge className={PRIORITY_COLORS[request.priority]}>
                {PRIORITY_LABELS[request.priority]}
              </Badge>
            </div>
            <CardDescription className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              {getServiceLabel(request.serviceType)}
            </CardDescription>
          </div>
          {showAssignButton && (
            <Button
              size="sm"
              onClick={(e) => handleAssign(request.id, e)}
              disabled={assignMutation.isPending}
            >
              {assignMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Aceitar
                </>
              )}
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
            <div className="flex items-center gap-1">
              <User className="h-4 w-4" />
              {request.requester?.name || request.requester?.email || "Solicitante desconhecido"}
            </div>
            <div className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              {new Date(request.createdAt).toLocaleDateString('pt-BR')}
            </div>
          </div>
          {request.assignments && request.assignments.length > 0 && (
            <div className="text-sm">
              <span className="text-gray-600 dark:text-gray-400">Responsável: </span>
              <span className="font-medium">
                {request.assignments.find(a => a.isPrimary === 1)?.user?.name || "Não atribuído"}
              </span>
            </div>
          )}
          <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
            {request.description}
          </p>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <Header />
      <div className="container py-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col gap-6 sm:flex-row items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                Gerenciamento de Solicitações
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Visualize e gerencie todas as solicitações da Assessoria de Comunicação
              </p>
            </div>
            <Button onClick={() => setLocation("/nova-solicitacao")}>
              <Plus className="mr-2 h-4 w-4" />
              Nova Solicitação
            </Button>
          </div>

          {/* Componente de Filtros */}
          <RequestFilters
            filters={filters}
            onFiltersChange={setFilters}
            showAssignedFilter={true}
            teamMembers={teamMembers || []}
          />

          <Tabs defaultValue="pending" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4">
              <TabsTrigger value="pending">
                Pendentes ({pendingRequests.length})
              </TabsTrigger>
              <TabsTrigger value="active">
                Em Andamento ({activeRequests.length})
              </TabsTrigger>
              <TabsTrigger value="my">
                Minhas Atribuições ({filteredMyAssignments.length})
              </TabsTrigger>
              <TabsTrigger value="completed">
                Concluídas ({completedRequests.length})
              </TabsTrigger>
            </TabsList>

            {/* Pendentes */}
            <TabsContent value="pending">
              {loadingAll ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
                </div>
              ) : pendingRequests.length > 0 ? (
                <>
                  <div className="mb-4 text-sm text-gray-600 dark:text-gray-400">
                    Exibindo {pendingRequests.length} solicitações pendentes
                  </div>
                  <div className="grid gap-4">
                    {pendingRequests.map((request) => renderRequestCard(request, true))}
                  </div>
                </>
              ) : (
                <Card>
                  <CardContent className="py-12 text-center">
                    <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-400">
                      {allRequests && allRequests.some(r => r.status === 'pending')
                        ? "Nenhuma solicitação pendente corresponde aos filtros."
                        : "Nenhuma solicitação pendente no momento."}
                    </p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* Em Andamento */}
            <TabsContent value="active">
              {loadingAll ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
                </div>
              ) : activeRequests.length > 0 ? (
                <>
                  <div className="mb-4 text-sm text-gray-600 dark:text-gray-400">
                    Exibindo {activeRequests.length} solicitações em andamento
                  </div>
                  <div className="grid gap-4">
                    {activeRequests.map((request) => renderRequestCard(request))}
                  </div>
                </>
              ) : (
                <Card>
                  <CardContent className="py-12 text-center">
                    <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-400">
                      {allRequests && allRequests.some(r => ['assigned', 'in_progress'].includes(r.status))
                        ? "Nenhuma solicitação em andamento corresponde aos filtros."
                        : "Nenhuma solicitação em andamento no momento."}
                    </p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* Minhas Atribuições */}
            <TabsContent value="my">
              {loadingMy ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
                </div>
              ) : filteredMyAssignments.length > 0 ? (
                <>
                  <div className="mb-4 text-sm text-gray-600 dark:text-gray-400">
                    Exibindo {filteredMyAssignments.length} de {myAssignments?.length || 0} atribuições
                  </div>
                  <div className="grid gap-4">
                    {filteredMyAssignments
                      .sort((a, b) => PRIORITY_ORDER[b.priority] - PRIORITY_ORDER[a.priority])
                      .map((request) => renderRequestCard(request))}
                  </div>
                </>
              ) : (
                <Card>
                  <CardContent className="py-12 text-center">
                    <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-400">
                      {myAssignments && myAssignments.length > 0
                        ? "Nenhuma atribuição corresponde aos filtros."
                        : "Você não possui solicitações atribuídas no momento."}
                    </p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* Concluídas */}
            <TabsContent value="completed">
              {loadingAll ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
                </div>
              ) : completedRequests.length > 0 ? (
                <>
                  <div className="mb-4 text-sm text-gray-600 dark:text-gray-400">
                    Exibindo {completedRequests.length} solicitações concluídas
                  </div>
                  <div className="grid gap-4">
                    {completedRequests.map((request) => renderRequestCard(request))}
                  </div>
                </>
              ) : (
                <Card>
                  <CardContent className="py-12 text-center">
                    <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-400">
                      {allRequests && allRequests.some(r => r.status === 'completed')
                        ? "Nenhuma solicitação concluída corresponde aos filtros."
                        : "Nenhuma solicitação concluída ainda."}
                    </p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
