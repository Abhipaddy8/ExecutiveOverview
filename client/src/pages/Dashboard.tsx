import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { DashboardHeader } from "@/components/DashboardHeader";
import { KPICard } from "@/components/KPICard";
import { SalesFunnel } from "@/components/SalesFunnel";
import { ErrorState } from "@/components/ErrorState";
import {
  TrendingUp,
  TrendingDown,
  Target,
} from "lucide-react";
import type {
  DashboardMetrics,
  FunnelStageData,
  TimePeriod,
} from "@shared/schema";

export default function Dashboard() {
  const [timePeriod, setTimePeriod] = useState<TimePeriod>("month");
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // Fetch dashboard metrics
  const {
    data: metrics,
    isLoading: metricsLoading,
    error: metricsError,
    refetch: refetchMetrics,
  } = useQuery<DashboardMetrics>({
    queryKey: [`/api/dashboard/metrics?period=${timePeriod}`],
    retry: 1,
  });

  // Fetch funnel data
  const {
    data: funnelData,
    isLoading: funnelLoading,
    error: funnelError,
    refetch: refetchFunnel,
  } = useQuery<FunnelStageData[]>({
    queryKey: [`/api/dashboard/funnel?period=${timePeriod}`],
    retry: 1,
  });

  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([
        refetchMetrics(),
        refetchFunnel(),
      ]);
      setLastUpdated(new Date());
    } catch (error) {
      console.error("Error refreshing dashboard:", error);
    } finally {
      setIsRefreshing(false);
    }
  };

  // Auto-refresh every 5 minutes
  useEffect(() => {
    const interval = setInterval(() => {
      handleRefresh();
    }, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  // Set initial last updated
  useEffect(() => {
    if (metrics && !lastUpdated) {
      setLastUpdated(new Date());
    }
  }, [metrics]);

  const handleTimePeriodChange = (period: TimePeriod) => {
    setTimePeriod(period);
  };

  // Check for configuration errors
  // The error message from queryClient includes the status code and response text
  const errorMessage = (metricsError as any)?.message || "";
  const hasConfigError = 
    errorMessage.includes("503") ||
    errorMessage.includes("not configured") ||
    errorMessage.includes("GHL_API_KEY");

  if (hasConfigError && !metricsLoading) {
    return (
      <div className="min-h-screen bg-background">
        <DashboardHeader
          lastUpdated={null}
          isRefreshing={false}
          onRefresh={() => {}}
          timePeriod={timePeriod}
          onTimePeriodChange={handleTimePeriodChange}
        />
        <ErrorState
          title="GoHighLevel Not Configured"
          message="The dashboard requires GoHighLevel API credentials to display real-time data. Please configure your GHL_API_KEY and GHL_LOCATION_ID environment variables."
          onRetry={handleRefresh}
          showRetry={true}
        />
      </div>
    );
  }

  // Check for connection errors
  const hasConnectionError = metricsError && !hasConfigError;

  if (hasConnectionError && !metricsLoading) {
    return (
      <div className="min-h-screen bg-background">
        <DashboardHeader
          lastUpdated={lastUpdated}
          isRefreshing={isRefreshing}
          onRefresh={handleRefresh}
          timePeriod={timePeriod}
          onTimePeriodChange={handleTimePeriodChange}
        />
        <ErrorState
          title="Connection Error"
          message={`Unable to fetch data from GoHighLevel: ${errorMessage}. Please check your API credentials and try again.`}
          onRetry={handleRefresh}
          showRetry={true}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader
        lastUpdated={lastUpdated}
        isRefreshing={isRefreshing}
        onRefresh={handleRefresh}
        timePeriod={timePeriod}
        onTimePeriodChange={handleTimePeriodChange}
      />

      <main className="max-w-[1600px] mx-auto px-8 py-6 space-y-8">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <KPICard
            title="Deals in Pipeline"
            value={metrics?.activeLeads || 0}
            trend={null}
            icon={<Target className="w-5 h-5" />}
            format="number"
            loading={metricsLoading}
            data-testid="kpi-pipeline"
          />
          <KPICard
            title="Deals Won"
            value={metrics?.wonDeals || 0}
            trend={null}
            icon={<TrendingUp className="w-5 h-5" />}
            format="number"
            loading={metricsLoading}
            data-testid="kpi-won"
          />
          <KPICard
            title="Deals Lost"
            value={metrics?.lostDeals || 0}
            trend={null}
            icon={<TrendingDown className="w-5 h-5" />}
            format="number"
            loading={metricsLoading}
            data-testid="kpi-lost"
          />
        </div>

        {/* Sales Funnel */}
        <SalesFunnel
          stages={funnelData || []}
          loading={funnelLoading}
        />
      </main>
    </div>
  );
}
