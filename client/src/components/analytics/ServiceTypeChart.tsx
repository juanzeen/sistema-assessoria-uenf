import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { SERVICE_TYPES } from "@shared/serviceTypes";

interface ServiceTypeChartProps {
  data: Array<{ serviceType: string; count: number }>;
  title?: string;
  description?: string;
}

const COLORS = [
  'hsl(221, 83%, 53%)',  // blue
  'hsl(142, 71%, 45%)',  // green
  'hsl(262, 83%, 58%)',  // purple
  'hsl(346, 77%, 50%)',  // red
  'hsl(38, 92%, 50%)',   // orange
  'hsl(199, 89%, 48%)',  // cyan
  'hsl(280, 67%, 60%)',  // violet
  'hsl(25, 95%, 53%)',   // deep orange
  'hsl(291, 64%, 42%)',  // deep purple
  'hsl(4, 90%, 58%)',    // pink
];

export function ServiceTypeChart({ data, title = "Distribuição por Tipo de Serviço", description = "Quantidade de solicitações por tipo" }: ServiceTypeChartProps) {
  // Formatar dados com labels legíveis
  const formattedData = data.map(item => {
    const serviceTypeLabel = SERVICE_TYPES.find(t => t.value === item.serviceType)?.label || item.serviceType;
    return {
      ...item,
      name: serviceTypeLabel,
    };
  });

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
            <PieChart>
              <Pie
                data={formattedData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={renderCustomizedLabel}
                outerRadius={80}
                fill="#8884d8"
                dataKey="count"
              >
                {formattedData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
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
              />
              <Legend 
                wrapperStyle={{ fontSize: '12px' }}
                iconType="circle"
              />
            </PieChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}

const RADIAN = Math.PI / 180;
const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text 
      x={x} 
      y={y} 
      fill="white" 
      textAnchor={x > cx ? 'start' : 'end'} 
      dominantBaseline="central"
      fontSize="12px"
      fontWeight="bold"
    >
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};
