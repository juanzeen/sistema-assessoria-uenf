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
                  backgroundColor: 'rgba(0, 0, 0, 0.9)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: '6px',
                  padding: '8px 12px',
                }}
                labelStyle={{ 
                  color: '#ffffff',
                  fontWeight: 600,
                  marginBottom: '4px',
                }}
                itemStyle={{
                  color: '#ffffff',
                }}
                cursor={{ fill: 'rgba(59, 130, 246, 0.1)' }}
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
