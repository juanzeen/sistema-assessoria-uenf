import { useAuth } from "@/_core/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { SERVICE_TYPES, STATUS_LABELS } from "@shared/serviceTypes";
import { Loader2, BarChart3, Clock, CheckCircle, FileText } from "lucide-react";

export default function Reports() {
  const { user } = useAuth();
  const { data: overview, isLoading } = trpc.stats.overview.useQuery();

  const getServiceLabel = (value: string) => {
    return SERVICE_TYPES.find(t => t.value === value)?.label || value;
  };

  const formatTime = (ms: number | null) => {
    if (!ms) return "N/A";
    const hours = Math.floor(ms / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);
    if (days > 0) return `${days} dia${days > 1 ? 's' : ''}`;
    return `${hours} hora${hours > 1 ? 's' : ''}`;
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container py-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Relatórios e Estatísticas
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Visualize métricas e indicadores de desempenho da Assessoria de Comunicação
            </p>
          </div>

          {/* Cards de Resumo */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="pb-3">
                <CardDescription>Total de Solicitações</CardDescription>
                <CardTitle className="text-3xl flex items-center gap-2">
                  <FileText className="h-6 w-6 text-blue-500" />
                  {overview?.total || 0}
                </CardTitle>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardDescription>Pendentes</CardDescription>
                <CardTitle className="text-3xl flex items-center gap-2">
                  <Clock className="h-6 w-6 text-yellow-500" />
                  {overview?.statusCounts.pending || 0}
                </CardTitle>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardDescription>Em Andamento</CardDescription>
                <CardTitle className="text-3xl flex items-center gap-2">
                  <BarChart3 className="h-6 w-6 text-purple-500" />
                  {(overview?.statusCounts.assigned || 0) + (overview?.statusCounts.in_progress || 0)}
                </CardTitle>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardDescription>Concluídas</CardDescription>
                <CardTitle className="text-3xl flex items-center gap-2">
                  <CheckCircle className="h-6 w-6 text-green-500" />
                  {overview?.statusCounts.completed || 0}
                </CardTitle>
              </CardHeader>
            </Card>
          </div>

          {/* Estatísticas Detalhadas */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Por Status */}
            <Card>
              <CardHeader>
                <CardTitle>Distribuição por Status</CardTitle>
                <CardDescription>
                  Quantidade de solicitações em cada status
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {overview?.statusCounts && Object.entries(overview.statusCounts).map(([status, count]) => {
                    const percentage = overview.total > 0 ? ((count / overview.total) * 100).toFixed(1) : '0';
                    return (
                      <div key={status} className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium">{STATUS_LABELS[status]}</span>
                          <span className="text-gray-600 dark:text-gray-400">
                            {count} ({percentage}%)
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                          <div
                            className="bg-blue-500 h-2 rounded-full transition-all"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Por Tipo de Serviço */}
            <Card>
              <CardHeader>
                <CardTitle>Solicitações por Tipo de Serviço</CardTitle>
                <CardDescription>
                  Quantidade de solicitações por categoria
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {overview?.statsByServiceType && overview.statsByServiceType.length > 0 ? (
                    overview.statsByServiceType
                      .sort((a, b) => Number(b.count) - Number(a.count))
                      .map((stat) => {
                        const count = Number(stat.count);
                        const percentage = overview.total > 0 ? ((count / overview.total) * 100).toFixed(1) : '0';
                        return (
                          <div key={stat.serviceType} className="space-y-2">
                            <div className="flex items-center justify-between text-sm">
                              <span className="font-medium truncate flex-1">
                                {getServiceLabel(stat.serviceType)}
                              </span>
                              <span className="text-gray-600 dark:text-gray-400 ml-2">
                                {count} ({percentage}%)
                              </span>
                            </div>
                            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                              <div
                                className="bg-green-500 h-2 rounded-full transition-all"
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                          </div>
                        );
                      })
                  ) : (
                    <p className="text-center text-gray-500 dark:text-gray-400 py-8">
                      Nenhuma solicitação registrada ainda.
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Tempo Médio de Atendimento */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Tempo Médio de Atendimento</CardTitle>
                <CardDescription>
                  Tempo médio entre a criação e conclusão das solicitações
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-center py-8">
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-3 mb-2">
                      <Clock className="h-12 w-12 text-blue-500" />
                      <p className="text-5xl font-bold text-gray-900 dark:text-white">
                        {formatTime(overview?.avgCompletionTime || null)}
                      </p>
                    </div>
                    <p className="text-gray-600 dark:text-gray-400">
                      {overview?.statusCounts.completed || 0} solicitações concluídas
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
