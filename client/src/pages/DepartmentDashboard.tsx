import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Building2, TrendingUp, Clock, CheckCircle2 } from 'lucide-react';

const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#6366f1', '#14b8a6', '#f97316'];

export default function DepartmentDashboard() {
  const [dateRange, setDateRange] = useState<{ start?: number; end?: number }>({});

  const { data: metrics, isLoading } = trpc.analytics.departmentMetrics.useQuery({
    startDate: dateRange.start,
    endDate: dateRange.end,
  });

  if (isLoading) {
    return (
      <div className="container py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="h-64 bg-muted rounded"></div>
          <div className="h-64 bg-muted rounded"></div>
        </div>
      </div>
    );
  }

  const totalRequests = metrics?.reduce((sum, m) => sum + m.total, 0) || 0;
  const totalCompleted = metrics?.reduce((sum, m) => sum + m.completed, 0) || 0;
  const overallCompletionRate = totalRequests > 0 ? Math.round((totalCompleted / totalRequests) * 100) : 0;

  // Dados para gráfico de volume
  const volumeData = metrics?.map(m => ({
    name: m.departmentName,
    total: m.total,
    concluídas: m.completed,
    pendentes: m.pending + m.assigned + m.inProgress,
  })) || [];

  // Dados para gráfico de pizza (distribuição por departamento)
  const pieData = metrics?.map(m => ({
    name: m.departmentName,
    value: m.total,
  })) || [];

  return (
    <div className="container py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Dashboard por Departamento</h1>
        <p className="text-muted-foreground">
          Análise de métricas de solicitações segmentadas por departamento
        </p>
      </div>

      {/* Cards de resumo */}
      <div className="grid gap-4 md:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Departamentos Ativos</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics?.length || 0}</div>
            <p className="text-xs text-muted-foreground">
              Com solicitações registradas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Solicitações</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalRequests}</div>
            <p className="text-xs text-muted-foreground">
              Todas as solicitações
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Taxa de Conclusão Geral</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overallCompletionRate}%</div>
            <p className="text-xs text-muted-foreground">
              {totalCompleted} de {totalRequests} concluídas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tempo Médio Geral</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {metrics && metrics.length > 0
                ? (metrics.reduce((sum, m) => sum + m.averageCompletionTime, 0) / metrics.length).toFixed(1)
                : '0'}
            </div>
            <p className="text-xs text-muted-foreground">
              Dias para conclusão
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Gráficos */}
      <div className="grid gap-6 md:grid-cols-2 mb-8">
        <Card>
          <CardHeader>
            <CardTitle>Volume de Solicitações por Departamento</CardTitle>
            <CardDescription>Comparação entre solicitações totais, concluídas e pendentes</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={volumeData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="name" 
                  angle={-45}
                  textAnchor="end"
                  height={100}
                  interval={0}
                  style={{ fontSize: '12px' }}
                />
                <YAxis />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(0, 0, 0, 0.9)',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#fff',
                  }}
                  labelStyle={{ color: '#fff' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Legend />
                <Bar dataKey="total" fill="#3b82f6" name="Total" />
                <Bar dataKey="concluídas" fill="#10b981" name="Concluídas" />
                <Bar dataKey="pendentes" fill="#f59e0b" name="Pendentes" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Distribuição de Solicitações</CardTitle>
            <CardDescription>Proporção de solicitações por departamento</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={350}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(0, 0, 0, 0.9)',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#fff',
                  }}
                  labelStyle={{ color: '#fff' }}
                  itemStyle={{ color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Tabela detalhada */}
      <Card>
        <CardHeader>
          <CardTitle>Métricas Detalhadas por Departamento</CardTitle>
          <CardDescription>Análise completa de desempenho e volume</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Departamento</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="text-right">Pendentes</TableHead>
                <TableHead className="text-right">Atribuídas</TableHead>
                <TableHead className="text-right">Em Andamento</TableHead>
                <TableHead className="text-right">Concluídas</TableHead>
                <TableHead className="text-right">Canceladas</TableHead>
                <TableHead className="text-right">Taxa Conclusão</TableHead>
                <TableHead className="text-right">Tempo Médio</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {metrics?.map((metric) => (
                <TableRow key={metric.departmentName}>
                  <TableCell className="font-medium">{metric.departmentName}</TableCell>
                  <TableCell className="text-right">{metric.total}</TableCell>
                  <TableCell className="text-right">{metric.pending}</TableCell>
                  <TableCell className="text-right">{metric.assigned}</TableCell>
                  <TableCell className="text-right">{metric.inProgress}</TableCell>
                  <TableCell className="text-right text-green-600 font-medium">{metric.completed}</TableCell>
                  <TableCell className="text-right text-muted-foreground">{metric.cancelled}</TableCell>
                  <TableCell className="text-right">
                    <span className={`font-medium ${
                      metric.completionRate >= 80 ? 'text-green-600' :
                      metric.completionRate >= 50 ? 'text-yellow-600' :
                      'text-red-600'
                    }`}>
                      {metric.completionRate}%
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    {metric.averageCompletionTime > 0 
                      ? `${metric.averageCompletionTime} dias`
                      : '-'
                    }
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {(!metrics || metrics.length === 0) && (
            <div className="text-center py-12 text-muted-foreground">
              Nenhum dado disponível para o período selecionado
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
