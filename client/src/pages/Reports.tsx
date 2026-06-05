import { useState } from "react";
import { Header } from "@/components/Header";
import { useAuth } from "@/_core/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { Loader2, FileText, Clock, CheckCircle, TrendingUp, Calendar } from "lucide-react";
import { StatsCard } from "@/components/analytics/StatsCard";
import { VolumeChart } from "@/components/analytics/VolumeChart";
import { ServiceTypeChart } from "@/components/analytics/ServiceTypeChart";
import { StatusChart } from "@/components/analytics/StatusChart";
import { TeamPerformanceChart } from "@/components/analytics/TeamPerformanceChart";

export default function Reports() {
  const { user } = useAuth();

  // Estado dos filtros de período
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [groupBy, setGroupBy] = useState<'day' | 'week' | 'month'>('day');

  // Converter datas para timestamps
  const startTimestamp = startDate ? new Date(startDate).getTime() : undefined;
  const endTimestamp = endDate ? new Date(endDate + 'T23:59:59').getTime() : undefined;

  // Queries de analytics
  const { data: stats, isLoading: loadingStats } = trpc.analytics.stats.useQuery({
    startDate: startTimestamp,
    endDate: endTimestamp,
  });

  const { data: volumeData, isLoading: loadingVolume } = trpc.analytics.volumeByPeriod.useQuery({
    startDate: startTimestamp,
    endDate: endTimestamp,
    groupBy,
  });

  const { data: serviceTypeData, isLoading: loadingServiceType } = trpc.analytics.distributionByServiceType.useQuery({
    startDate: startTimestamp,
    endDate: endTimestamp,
  });

  const { data: statusData, isLoading: loadingStatus } = trpc.analytics.distributionByStatus.useQuery({
    startDate: startTimestamp,
    endDate: endTimestamp,
  });

  const { data: teamData, isLoading: loadingTeam } = trpc.analytics.teamPerformance.useQuery({
    startDate: startTimestamp,
    endDate: endTimestamp,
  });

  const isLoading = loadingStats || loadingVolume || loadingServiceType || loadingStatus || loadingTeam;

  const handleClearFilters = () => {
    setStartDate("");
    setEndDate("");
    setGroupBy('day');
  };

    if (isLoading) {
      return (
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
        </div>
      );
    }

  if (!user || (user.role !== 'team' && user.role !== 'admin')) {
    return (
      <div className="min-h-screen flex items-center justify-center">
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <Header />
      <div className="container py-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Dashboard Analítico
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Visualize métricas e indicadores de desempenho da Assessoria de Comunicação
            </p>
          </div>

          {/* Filtros de Período */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Filtros de Período
              </CardTitle>
              <CardDescription>
                Selecione um período para análise dos dados
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startDate">Data Início</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endDate">Data Fim</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="groupBy">Agrupar por</Label>
                  <select
                    id="groupBy"
                    value={groupBy}
                    onChange={(e) => setGroupBy(e.target.value as 'day' | 'week' | 'month')}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="day">Dia</option>
                    <option value="week">Semana</option>
                    <option value="month">Mês</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>&nbsp;</Label>
                  <Button
                    variant="outline"
                    onClick={handleClearFilters}
                    className="w-full"
                  >
                    Limpar Filtros
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
            </div>
          ) : (
            <>
              {/* Cards de Métricas Principais */}
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatsCard
                  title="Total de Solicitações"
                  value={stats?.total || 0}
                  icon={FileText}
                  iconColor="text-blue-600"
                />
                <StatsCard
                  title="Pendentes"
                  value={stats?.pending || 0}
                  icon={Clock}
                  iconColor="text-yellow-600"
                />
                <StatsCard
                  title="Concluídas"
                  value={stats?.completed || 0}
                  description={`Taxa: ${stats?.completionRate || 0}%`}
                  icon={CheckCircle}
                  iconColor="text-green-600"
                />
                <StatsCard
                  title="Tempo Médio"
                  value={`${stats?.averageCompletionTime || 0} dias`}
                  description="Para conclusão"
                  icon={TrendingUp}
                  iconColor="text-purple-600"
                />
              </div>

              {/* Gráficos */}
              <div className="grid lg:grid-cols-2 gap-6 mb-8">
                <VolumeChart data={volumeData || []} />
                <ServiceTypeChart data={serviceTypeData || []} />
              </div>

              <div className="grid lg:grid-cols-2 gap-6 mb-8">
                <StatusChart data={statusData || []} />
                <TeamPerformanceChart data={teamData || []} />
              </div>

              {/* Tabela de Desempenho da Equipe */}
              {teamData && teamData.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Detalhes de Desempenho da Equipe</CardTitle>
                    <CardDescription>
                      Métricas individuais de cada membro da equipe
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b">
                            <th className="text-left py-3 px-4 font-medium">Membro</th>
                            <th className="text-right py-3 px-4 font-medium">Total</th>
                            <th className="text-right py-3 px-4 font-medium">Concluídas</th>
                            <th className="text-right py-3 px-4 font-medium">Taxa</th>
                            <th className="text-right py-3 px-4 font-medium">Tempo Médio</th>
                          </tr>
                        </thead>
                        <tbody>
                          {teamData.map((member) => {
                            const completionRate = member.total > 0
                              ? Math.round((member.completed / member.total) * 100)
                              : 0;

                            return (
                              <tr key={member.userId} className="border-b hover:bg-muted/50">
                                <td className="py-3 px-4">{member.userName}</td>
                                <td className="text-right py-3 px-4">{member.total}</td>
                                <td className="text-right py-3 px-4">{member.completed}</td>
                                <td className="text-right py-3 px-4">{completionRate}%</td>
                                <td className="text-right py-3 px-4">
                                  {member.averageTime > 0 ? `${member.averageTime} dias` : 'N/A'}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
