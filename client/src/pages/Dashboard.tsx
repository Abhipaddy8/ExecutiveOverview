import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { DashboardHeader } from "@/components/DashboardHeader";
import { KPICard } from "@/components/KPICard";
import { SalesFunnel } from "@/components/SalesFunnel";
import { PipelineTable } from "@/components/PipelineTable";
import { ErrorState } from "@/components/ErrorState";
import { ContactsSection } from "@/components/ContactsSection";
import { AppointmentsSection } from "@/components/AppointmentsSection";
import { CampaignsSection } from "@/components/CampaignsSection";
import { TasksSection } from "@/components/TasksSection";
import {
  TrendingUp,
  DollarSign,
  Users,
  Target,
} from "lucide-react";
import type {
  DashboardMetrics,
  FunnelStageData,
  Opportunity,
  Pipeline,
  TimePeriod,
  KPITrend,
  ContactStats,
  AppointmentStats,
  CampaignStats,
  TaskStats,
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

  // Fetch opportunities
  const {
    data: opportunitiesData,
    isLoading: opportunitiesLoading,
    error: opportunitiesError,
    refetch: refetchOpportunities,
  } = useQuery<{ opportunities: Opportunity[]; pipeline: Pipeline }>({
    queryKey: [`/api/dashboard/opportunities?period=${timePeriod}`],
    retry: 1,
  });

  // Fetch KPI trends
  const { data: kpiTrends, refetch: refetchTrends } = useQuery<{
    opportunitiesTrend: KPITrend;
    conversionTrend: KPITrend;
    valueTrend: KPITrend;
    leadsTrend: KPITrend;
  }>({
    queryKey: [`/api/dashboard/trends?period=${timePeriod}`],
    retry: 1,
  });

  // Fetch contacts stats
  const {
    data: contactsStats,
    isLoading: contactsLoading,
    refetch: refetchContacts,
  } = useQuery<ContactStats>({
    queryKey: [`/api/dashboard/contacts?period=${timePeriod}`],
    retry: 1,
  });

  // Fetch appointments stats
  const {
    data: appointmentsStats,
    isLoading: appointmentsLoading,
    refetch: refetchAppointments,
  } = useQuery<AppointmentStats>({
    queryKey: [`/api/dashboard/appointments?period=${timePeriod}`],
    retry: 1,
  });

  // Fetch campaigns stats
  const {
    data: campaignsStats,
    isLoading: campaignsLoading,
    refetch: refetchCampaigns,
  } = useQuery<CampaignStats>({
    queryKey: [`/api/dashboard/campaigns?period=${timePeriod}`],
    retry: 1,
  });

  // Fetch tasks stats
  const {
    data: tasksStats,
    isLoading: tasksLoading,
    refetch: refetchTasks,
  } = useQuery<TaskStats>({
    queryKey: [`/api/dashboard/tasks?period=${timePeriod}`],
    retry: 1,
  });

  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([
        refetchMetrics(),
        refetchFunnel(),
        refetchOpportunities(),
        refetchTrends(),
        refetchContacts(),
        refetchAppointments(),
        refetchCampaigns(),
        refetchTasks(),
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard
            title="Total Opportunities"
            value={metrics?.totalOpportunities || 0}
            trend={kpiTrends?.opportunitiesTrend || null}
            icon={<Target className="w-5 h-5" />}
            format="number"
            loading={metricsLoading}
          />
          <KPICard
            title="Conversion Rate"
            value={metrics?.conversionRate || 0}
            trend={kpiTrends?.conversionTrend || null}
            icon={<TrendingUp className="w-5 h-5" />}
            format="percentage"
            loading={metricsLoading}
          />
          <KPICard
            title="Pipeline Value"
            value={metrics?.pipelineValue || 0}
            trend={kpiTrends?.valueTrend || null}
            icon={<DollarSign className="w-5 h-5" />}
            format="currency"
            loading={metricsLoading}
          />
          <KPICard
            title="Active Leads"
            value={metrics?.activeLeads || 0}
            trend={kpiTrends?.leadsTrend || null}
            icon={<Users className="w-5 h-5" />}
            format="number"
            loading={metricsLoading}
          />
        </div>

        {/* Sales Funnel */}
        <SalesFunnel
          stages={funnelData || []}
          loading={funnelLoading}
        />

        {/* Pipeline Table */}
        <PipelineTable
          opportunities={opportunitiesData?.opportunities || []}
          stages={opportunitiesData?.pipeline?.stages || []}
          loading={opportunitiesLoading}
        />

        {/* Contacts Section */}
        <ContactsSection stats={contactsStats} loading={contactsLoading} />

        {/* Appointments Section */}
        <AppointmentsSection stats={appointmentsStats} loading={appointmentsLoading} />

        {/* Campaigns Section */}
        <CampaignsSection stats={campaignsStats} loading={campaignsLoading} />

        {/* Tasks Section */}
        <TasksSection stats={tasksStats} loading={tasksLoading} />
      </main>
    </div>
  );
}
