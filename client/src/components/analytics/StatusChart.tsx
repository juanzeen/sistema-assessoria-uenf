import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { STATUS_LABELS } from "@shared/serviceTypes";

interface StatusChartProps {
  data: Array<{ status: string; count: number }>;
  title?: string;
  description?: string;
}

const STATUS_COLORS: Record<string, string> = {
  pending: 'hsl(38, 92%, 50%)',      // orange
  assigned: 'hsl(199, 89%, 48%)',    // cyan
  in_progress: 'hsl(221, 83%, 53%)', // blue
  completed: 'hsl(142, 71%, 45%)',   // green
  cancelled: 'hsl(346, 77%, 50%)',   // red
};

export function StatusChart({ data, title = "Distribuição por Status", description = "Quantidade de solicitações por status" }: StatusChartProps) {
  // Formatar dados com labels legíveis
  const formattedData = data.map(item => ({
    ...item,
    name: STATUS_LABELS[item.status] || item.status,
    fill: STATUS_COLORS[item.status] || 'hsl(var(--primary))',
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        {data.length === 0 || data.every(d => d.count === 0) ? (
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
              <Bar 
                dataKey="count" 
                name="Solicitações"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
