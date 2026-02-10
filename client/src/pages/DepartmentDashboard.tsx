import { useState, useMemo } from 'react';
import { trpc } from '@/lib/trpc';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Building2, TrendingUp, Clock, CheckCircle2, Calendar, FileDown, FileSpreadsheet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#6366f1', '#14b8a6', '#f97316'];

type PeriodFilter = 'all' | 'month' | 'quarter' | 'year';

export default function DepartmentDashboard() {
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>('all');

  // Calcular datas baseadas no filtro selecionado
  const dateRange = useMemo(() => {
    const now = new Date();
    const endDate = now.getTime();
    let startDate: number | undefined;

    switch (periodFilter) {
      case 'month':
        // Último mês (30 dias)
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).getTime();
        break;
      case 'quarter':
        // Último trimestre (90 dias)
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000).getTime();
        break;
      case 'year':
        // Último ano (365 dias)
        startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000).getTime();
        break;
      case 'all':
      default:
        // Todo o período
        startDate = undefined;
        break;
    }

    return { start: startDate, end: endDate };
  }, [periodFilter]);

  const { data: metrics, isLoading } = trpc.analytics.departmentMetrics.useQuery({
    startDate: dateRange.start,
    endDate: dateRange.end,
  });

  // Função para exportar para Excel
  const exportToExcel = () => {
    if (!metrics || metrics.length === 0) return;

    const periodLabel = {
      all: 'Todo o Período',
      month: 'Último Mês',
      quarter: 'Último Trimestre',
      year: 'Último Ano'
    }[periodFilter];

    // Preparar dados para a planilha
    const worksheetData = metrics.map(m => ({
      'Departamento': m.departmentName,
      'Total': m.total,
      'Pendentes': m.pending,
      'Atribuídas': m.assigned,
      'Em Andamento': m.inProgress,
      'Concluídas': m.completed,
      'Canceladas': m.cancelled,
      'Taxa de Conclusão': m.completionRate ? `${m.completionRate}%` : '0%',
      'Tempo Médio (dias)': m.averageCompletionTime || '-'
    }));

    // Criar workbook e worksheet
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(worksheetData);

    // Adicionar worksheet ao workbook
    XLSX.utils.book_append_sheet(wb, ws, 'Métricas por Departamento');

    // Gerar e baixar arquivo
    const fileName = `relatorio-departamentos-${periodLabel.toLowerCase().replace(/ /g, '-')}-${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(wb, fileName);
  };

  // Função para exportar para PDF
  const exportToPDF = () => {
    console.log('Iniciando exportação PDF...');
    alert('Exportação PDF iniciada!');
    setTimeout(async () => {
    try {
    const periodLabel = {
      all: 'Todo o Período',
      month: 'Último Mês',
      quarter: 'Último Trimestre',
      year: 'Último Ano'
    }[periodFilter];

    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    
    // Título
    pdf.setFontSize(18);
    pdf.text('Dashboard por Departamento', pageWidth / 2, 15, { align: 'center' });
    
    pdf.setFontSize(12);
    pdf.text(`Período: ${periodLabel}`, pageWidth / 2, 22, { align: 'center' });
    pdf.text(`Data: ${new Date().toLocaleDateString('pt-BR')}`, pageWidth / 2, 28, { align: 'center' });

    let yPosition = 35;

    // Capturar cards de resumo
    const cardsElement = document.querySelector('.summary-cards');
    if (cardsElement) {
      const canvas = await html2canvas(cardsElement as HTMLElement, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const imgWidth = pageWidth - 20;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      if (yPosition + imgHeight > pageHeight - 10) {
        pdf.addPage();
        yPosition = 10;
      }
      
      pdf.addImage(imgData, 'PNG', 10, yPosition, imgWidth, imgHeight);
      yPosition += imgHeight + 10;
    }

    // Capturar gráficos
    const chartsElement = document.querySelector('.charts-container');
    if (chartsElement) {
      if (yPosition > pageHeight - 80) {
        pdf.addPage();
        yPosition = 10;
      }
      
      const canvas = await html2canvas(chartsElement as HTMLElement, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const imgWidth = pageWidth - 20;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      if (yPosition + imgHeight > pageHeight - 10) {
        pdf.addPage();
        yPosition = 10;
      }
      
      pdf.addImage(imgData, 'PNG', 10, yPosition, imgWidth, imgHeight);
      yPosition += imgHeight + 10;
    }

    // Capturar tabela
    const tableElement = document.querySelector('.metrics-table');
    if (tableElement) {
      pdf.addPage();
      yPosition = 10;
      
      const canvas = await html2canvas(tableElement as HTMLElement, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const imgWidth = pageWidth - 20;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 10, yPosition, imgWidth, imgHeight);
    }

    // Salvar PDF
    const fileName = `relatorio-departamentos-${periodLabel.toLowerCase().replace(/ /g, '-')}-${new Date().toISOString().split('T')[0]}.pdf`;
    pdf.save(fileName);
    console.log('PDF salvo com sucesso!');
    } catch (error) {
      console.error('Erro ao exportar PDF:', error);
      alert('Erro ao gerar PDF. Por favor, tente novamente.');
    }
    }, 100);
  };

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
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Dashboard por Departamento</h1>
            <p className="text-muted-foreground">
              Análise de métricas de solicitações segmentadas por departamento
            </p>
          </div>
          
          {/* Filtro de Período e Botões de Exportação */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <Select value={periodFilter} onValueChange={(value: PeriodFilter) => setPeriodFilter(value)}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Selecione o período" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todo o Período</SelectItem>
                  <SelectItem value="month">Último Mês</SelectItem>
                  <SelectItem value="quarter">Último Trimestre</SelectItem>
                  <SelectItem value="year">Último Ano</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex gap-2">
              <Button onClick={exportToExcel} variant="outline" size="sm">
                <FileSpreadsheet className="h-4 w-4 mr-2" />
                Excel
              </Button>
              <Button onClick={exportToPDF} variant="outline" size="sm">
                <FileDown className="h-4 w-4 mr-2" />
                PDF
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Cards de resumo */}
      <div className="summary-cards grid gap-4 md:grid-cols-4 mb-8">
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
      <div className="charts-container grid gap-6 md:grid-cols-2 mb-8">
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
      <Card className="metrics-table">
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
