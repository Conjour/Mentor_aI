import { Card } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface ProgressChartProps {
  title: string;
  data: Array<{ day: string; effort: number; outcome: number }>;
}

export function ProgressChart({ title, data }: ProgressChartProps) {
  return (
    <Card className="p-6">
      <h3 className="font-semibold mb-4">{title}</h3>
      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis 
            dataKey="day" 
            stroke="hsl(var(--muted-foreground))"
            fontSize={12}
          />
          <YAxis 
            stroke="hsl(var(--muted-foreground))"
            fontSize={12}
          />
          <Tooltip 
            contentStyle={{
              backgroundColor: "hsl(var(--card))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "0.75rem",
            }}
          />
          <Line 
            type="monotone" 
            dataKey="effort" 
            stroke="hsl(var(--chart-1))" 
            strokeWidth={2}
            name="Effort"
          />
          <Line 
            type="monotone" 
            dataKey="outcome" 
            stroke="hsl(var(--chart-2))" 
            strokeWidth={2}
            name="Outcome"
          />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
}
