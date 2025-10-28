import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RefreshCw, Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { TimePeriod } from "@shared/schema";

interface DashboardHeaderProps {
  lastUpdated: Date | null;
  isRefreshing: boolean;
  onRefresh: () => void;
  timePeriod: TimePeriod;
  onTimePeriodChange: (period: TimePeriod) => void;
}

export function DashboardHeader({
  lastUpdated,
  isRefreshing,
  onRefresh,
  timePeriod,
  onTimePeriodChange,
}: DashboardHeaderProps) {
  const formatLastUpdated = (date: Date | null) => {
    if (!date) return "Never";
    const now = new Date();
    const diff = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diff < 60) return "Just now";
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <header className="border-b bg-card sticky top-0 z-50" style={{ boxShadow: "var(--shadow-sm)" }}>
      <div className="max-w-[1600px] mx-auto px-8 py-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-xl">C</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground" data-testid="text-dashboard-title">
                CEO Dashboard
              </h1>
              <p className="text-xs text-muted-foreground">Real-time business analytics</p>
            </div>
          </div>

          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              <Select value={timePeriod} onValueChange={onTimePeriodChange}>
                <SelectTrigger className="w-[140px]" data-testid="select-time-period">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="week">This Week</SelectItem>
                  <SelectItem value="month">This Month</SelectItem>
                  <SelectItem value="quarter">This Quarter</SelectItem>
                  <SelectItem value="year">This Year</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${isRefreshing ? 'bg-primary animate-pulse' : 'bg-chart-2'}`} />
                <span className="text-xs text-muted-foreground" data-testid="text-last-updated">
                  Updated {formatLastUpdated(lastUpdated)}
                </span>
              </div>
              
              <Button
                size="sm"
                variant="outline"
                onClick={onRefresh}
                disabled={isRefreshing}
                data-testid="button-refresh"
              >
                <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span className="ml-2">Refresh</span>
              </Button>
            </div>

            <Badge variant="secondary" className="gap-1" data-testid="badge-ghl-status">
              <div className="w-1.5 h-1.5 rounded-full bg-chart-2" />
              GoHighLevel
            </Badge>
          </div>
        </div>
      </div>
    </header>
  );
}
