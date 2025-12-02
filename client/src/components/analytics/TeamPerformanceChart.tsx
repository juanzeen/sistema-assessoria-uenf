import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface TeamPerformanceChartProps {
  data: Array<{
    userId: number;
    userName: string;
    userEmail: string;
    total: number;
    completed: number;
    averageTime: number;
  }>;
  title?: string;
  description?: string;
}

export function TeamPerformanceChart({ data, title = "Desempenho da Equipe", description = "Solicitações atribuídas e concluídas por membro" }: TeamPerformanceChartProps) {
  // Formatar dados para o gráfico
  const formattedData = data.map(item => ({
    name: item.userName.split(' ')[0], // Apenas primeiro nome
    total: item.total,
    concluídas: item.completed,
    'tempo médio (dias)': item.averageTime,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <div className="flex items-center justify-center h-[300px] text-muted-foreground">
            Nenhum dado disponível para o período selecionado
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={formattedData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis 
                dataKey="name" 
                className="text-xs"
                tick={{ fill: 'currentColor' }}
              />
              <YAxis 
                className="text-xs"
                tick={{ fill: 'currentColor' }}
                allowDecimals={false}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--background))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px',
                }}
                labelStyle={{ color: 'hsl(var(--foreground))' }}
                cursor={{ fill: 'hsl(var(--muted))' }}
              />
              <Legend 
                wrapperStyle={{ fontSize: '12px' }}
              />
              <Bar 
                dataKey="total" 
                fill="hsl(221, 83%, 53%)" 
                radius={[4, 4, 0, 0]}
                name="Total"
              />
              <Bar 
                dataKey="concluídas" 
                fill="hsl(142, 71%, 45%)" 
                radius={[4, 4, 0, 0]}
                name="Concluídas"
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
