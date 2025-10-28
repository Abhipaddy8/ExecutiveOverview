import { Card } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { KPITrend } from "@shared/schema";
import { Line, LineChart, ResponsiveContainer } from "recharts";

interface KPICardProps {
  title: string;
  value: string | number;
  trend: KPITrend | null;
  icon: React.ReactNode;
  format?: "number" | "currency" | "percentage";
  loading?: boolean;
}

export function KPICard({
  title,
  value,
  trend,
  icon,
  format = "number",
  loading = false,
}: KPICardProps) {
  const formatValue = (val: string | number) => {
    if (loading) return "...";
    if (typeof val === "string") return val;
    
    switch (format) {
      case "currency":
        return `$${val.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
      case "percentage":
        return `${val.toFixed(1)}%`;
      default:
        return val.toLocaleString();
    }
  };

  const getTrendIcon = () => {
    if (!trend) return null;
    if (trend.changePercent > 0) return <TrendingUp className="w-3 h-3" />;
    if (trend.changePercent < 0) return <TrendingDown className="w-3 h-3" />;
    return <Minus className="w-3 h-3" />;
  };

  const getTrendColor = () => {
    if (!trend) return "secondary";
    if (trend.changePercent > 0) return "default";
    if (trend.changePercent < 0) return "destructive";
    return "secondary";
  };

  return (
    <Card className="p-4 hover-elevate" data-testid={`card-kpi-${title.toLowerCase().replace(/\s+/g, '-')}`}>
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center text-primary">
          {icon}
        </div>
        {trend && (
          <Badge variant={getTrendColor() as any} className="gap-1 text-xs">
            {getTrendIcon()}
            <span>{Math.abs(trend.changePercent).toFixed(1)}%</span>
          </Badge>
        )}
      </div>

      <div className="space-y-1">
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <p className="text-4xl font-bold font-mono tracking-tight" data-testid={`text-value-${title.toLowerCase().replace(/\s+/g, '-')}`}>
          {formatValue(value)}
        </p>
        {trend && (
          <p className="text-xs text-muted-foreground">
            vs. previous period: {trend.changePercent > 0 ? '+' : ''}{formatValue(trend.change)}
          </p>
        )}
      </div>

      {trend && trend.trend && trend.trend.length > 0 && (
        <div className="mt-4 h-12 -mb-2 -mx-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trend.trend}>
              <Line
                type="monotone"
                dataKey="value"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
