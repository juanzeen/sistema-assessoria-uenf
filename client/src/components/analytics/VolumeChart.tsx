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
                  backgroundColor: 'hsl(var(--background))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px',
                }}
                labelStyle={{ color: 'hsl(var(--foreground))' }}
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
