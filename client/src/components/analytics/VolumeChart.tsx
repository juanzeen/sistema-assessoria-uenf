import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface VolumeChartProps {
  data: Array<{ period: string; count: number }>;
  title?: string;
  description?: string;
}

export function VolumeChart({ data, title = "Volume de Solicitações", description = "Quantidade de solicitações por período" }: VolumeChartProps) {
  // Formatar período para exibição
  const formattedData = data.map(item => ({
    ...item,
    periodLabel: formatPeriod(item.period),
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
            <LineChart data={formattedData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis 
                dataKey="periodLabel" 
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
                cursor={{ stroke: 'hsl(var(--primary))', strokeWidth: 1, strokeDasharray: '5 5' }}
              />
              <Line 
                type="monotone" 
                dataKey="count" 
                stroke="hsl(var(--primary))" 
                strokeWidth={2}
                dot={{ fill: 'hsl(var(--primary))' }}
                name="Solicitações"
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}

function formatPeriod(period: string): string {
  // YYYY-MM-DD -> DD/MM
  if (period.match(/^\d{4}-\d{2}-\d{2}$/)) {
    const [year, month, day] = period.split('-');
    return `${day}/${month}`;
  }
  
  // YYYY-MM -> MM/YYYY
  if (period.match(/^\d{4}-\d{2}$/)) {
    const [year, month] = period.split('-');
    return `${month}/${year}`;
  }
  
  return period;
}
