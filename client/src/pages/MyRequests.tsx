import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { SERVICE_TYPES, STATUS_LABELS, STATUS_COLORS } from "@shared/serviceTypes";
import { PRIORITY_LABELS, PRIORITY_COLORS, PRIORITY_ORDER } from "@shared/priorities";
import { Loader2, Plus, FileText, Calendar, User } from "lucide-react";
import { useLocation } from "wouter";
import { RequestFilters, applyFilters, type RequestFiltersState } from "@/components/RequestFilters";

export default function MyRequests() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { data: requests, isLoading } = trpc.requests.myRequests.useQuery();
  
  const [filters, setFilters] = useState<RequestFiltersState>({
    searchTerm: "",
    status: "",
    serviceType: "",
    priority: "",
    dateFrom: "",
    dateTo: "",
    assignedTo: "",
  });
  
  const isTeamMember = user && (user.role === 'team' || user.role === 'admin');

  const getServiceLabel = (value: string) => {
    return SERVICE_TYPES.find(t => t.value === value)?.label || value;
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Acesso Restrito</CardTitle>
            <CardDescription>
              Você precisa estar autenticado para visualizar suas solicitações.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  // Aplicar filtros nas solicitações
  const filteredRequests = requests ? applyFilters(requests, filters) : [];
  
  // Ordenar por prioridade
  const sortedRequests = filteredRequests.sort(
    (a, b) => PRIORITY_ORDER[b.priority] - PRIORITY_ORDER[a.priority]
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container py-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                {isTeamMember ? "Todas as Solicitações" : "Minhas Solicitações"}
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                {isTeamMember 
                  ? "Visualize e gerencie todas as solicitações do sistema" 
                  : "Acompanhe o status de todas as suas solicitações"}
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
            showAssignedFilter={false}
          />

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
            </div>
          ) : sortedRequests.length > 0 ? (
            <>
              <div className="mb-4 text-sm text-gray-600 dark:text-gray-400">
                Exibindo {sortedRequests.length} de {requests?.length || 0} solicitações
              </div>
              <div className="grid gap-6">
                {sortedRequests.map((request) => (
                  <Card 
                    key={request.id} 
                    className="hover:shadow-lg transition-shadow cursor-pointer"
                    onClick={() => setLocation(`/solicitacao/${request.id}`)}
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <CardTitle className="text-xl">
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
                        <div className="text-right text-sm text-gray-500 dark:text-gray-400">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            {new Date(request.createdAt).toLocaleDateString('pt-BR')}
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div>
                          <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                            {request.description}
                          </p>
                        </div>
                        
                        {request.assignments && request.assignments.length > 0 && (
                          <div className="flex items-center gap-2 text-sm">
                            <User className="h-4 w-4 text-gray-400" />
                            <span className="text-gray-600 dark:text-gray-400">
                              Responsável:{" "}
                              <span className="font-medium text-gray-900 dark:text-white">
                                {request.assignments.find(a => a.isPrimary === 1)?.user?.name || "Não atribuído"}
                              </span>
                            </span>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          ) : requests && requests.length > 0 ? (
            <Card>
              <CardContent className="py-12">
                <div className="text-center">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    Nenhuma solicitação encontrada
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-6">
                    Nenhuma solicitação corresponde aos filtros selecionados.
                  </p>
                  <Button variant="outline" onClick={() => setFilters({
                    searchTerm: "",
                    status: "",
                    serviceType: "",
                    priority: "",
                    dateFrom: "",
                    dateTo: "",
                    assignedTo: "",
                  })}>
                    Limpar Filtros
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="py-12">
                <div className="text-center">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    Nenhuma solicitação encontrada
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-6">
                    Você ainda não criou nenhuma solicitação de serviço.
                  </p>
                  <Button onClick={() => setLocation("/nova-solicitacao")}>
                    <Plus className="mr-2 h-4 w-4" />
                    Criar Primeira Solicitação
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
