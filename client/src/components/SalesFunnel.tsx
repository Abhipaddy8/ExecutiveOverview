import { Card } from "@/components/ui/card";
import { ArrowRight, Users } from "lucide-react";
import type { FunnelStageData } from "@shared/schema";

interface SalesFunnelProps {
  stages: FunnelStageData[];
  loading?: boolean;
}

export function SalesFunnel({ stages, loading = false }: SalesFunnelProps) {
  if (loading) {
    return (
      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-6">Sales Funnel</h2>
        <div className="space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 bg-muted animate-pulse rounded-md" />
          ))}
        </div>
      </Card>
    );
  }

  const maxCount = Math.max(...stages.map((s) => s.count), 1);

  return (
    <Card className="p-6" data-testid="card-sales-funnel">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold">Sales Funnel</h2>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Users className="w-4 h-4" />
          <span>{stages.reduce((sum, s) => sum + s.count, 0)} total opportunities</span>
        </div>
      </div>

      <div className="space-y-3">
        {stages.map((stage, index) => {
          const widthPercent = (stage.count / maxCount) * 100;
          const nextStage = stages[index + 1];
          
          return (
            <div key={stage.stageId} data-testid={`funnel-stage-${stage.position}`}>
              <div className="flex items-center gap-3 mb-2">
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-base font-semibold">{stage.stageName}</span>
                    <span className="text-xs text-muted-foreground">
                      {stage.percentage.toFixed(1)}% of total
                    </span>
                  </div>
                  
                  <div className="relative h-16 bg-muted rounded-md overflow-hidden">
                    <div
                      className="absolute inset-y-0 left-0 bg-gradient-to-r from-primary to-primary/80 flex items-center justify-between px-4 transition-all duration-500"
                      style={{ width: `${widthPercent}%` }}
                    >
                      <span className="text-3xl font-bold font-mono text-primary-foreground" data-testid={`text-stage-count-${stage.position}`}>
                        {stage.count}
                      </span>
                      <span className="text-sm font-semibold text-primary-foreground">
                        ${stage.value.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {nextStage && stage.conversionRate !== undefined && (
                <div className="flex items-center gap-2 ml-4 mt-1 mb-2">
                  <ArrowRight className="w-3 h-3 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">
                    {stage.conversionRate.toFixed(1)}% conversion to {nextStage.stageName}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
