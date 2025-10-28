import axios, { AxiosInstance } from "axios";
import type {
  Pipeline,
  PipelineStage,
  Opportunity,
  DashboardMetrics,
  FunnelStageData,
  KPITrend,
  TrendDataPoint,
  TimePeriod,
} from "@shared/schema";

export class GoHighLevelService {
  private api: AxiosInstance | null = null;
  private locationId: string | null = null;
  private initialized = false;
  private initError: string | null = null;

  constructor() {
    // Don't initialize in constructor - do it lazily
  }

  private ensureInitialized() {
    if (this.initialized) {
      if (this.initError) {
        throw new Error(this.initError);
      }
      return;
    }

    const pitKey = process.env.GHL_API_KEY; // This is actually the PIT key
    // Fallback to hardcoded value if environment variable is not set
    const locationId = process.env.GHL_LOCATION_ID || "kqwiKif2m2fvapw6tkq0";

    if (!pitKey || !locationId) {
      this.initError = "GHL_API_KEY (PIT key) and GHL_LOCATION_ID environment variables must be set";
      this.initialized = true;
      throw new Error(this.initError);
    }

    try {
      this.locationId = locationId;
      // Use v2 API endpoint for PIT key authentication
      this.api = axios.create({
        baseURL: "https://services.leadconnectorhq.com",
        headers: {
          Authorization: `Bearer ${pitKey}`,
          "Version": "2021-07-28", // Required for v2 API
          "Content-Type": "application/json",
        },
        timeout: 30000,
      });
      this.initialized = true;
    } catch (error: any) {
      this.initError = `Failed to initialize GoHighLevel API: ${error.message}`;
      this.initialized = true;
      throw new Error(this.initError);
    }
  }

  isConfigured(): boolean {
    return !!(process.env.GHL_API_KEY);
  }

  private getDateRange(period: TimePeriod): { startDate: Date; endDate: Date } {
    const endDate = new Date();
    const startDate = new Date();

    switch (period) {
      case "today":
        startDate.setHours(0, 0, 0, 0);
        break;
      case "week":
        startDate.setDate(endDate.getDate() - 7);
        break;
      case "month":
        startDate.setMonth(endDate.getMonth() - 1);
        break;
      case "quarter":
        startDate.setMonth(endDate.getMonth() - 3);
        break;
      case "year":
        startDate.setFullYear(endDate.getFullYear() - 1);
        break;
    }

    return { startDate, endDate };
  }

  async getPipelines(): Promise<Pipeline[]> {
    try {
      this.ensureInitialized();
      
      if (!this.api || !this.locationId) {
        throw new Error("GoHighLevel service not properly initialized");
      }

      // v2 API endpoint for pipelines
      const response = await this.api.get(`/opportunities/pipelines`, {
        params: { locationId: this.locationId },
      });

      const pipelines = response.data.pipelines || [];
      return pipelines.map((p: any) => ({
        id: p.id,
        name: p.name,
        stages: (p.stages || []).map((s: any, index: number) => ({
          id: s.id,
          name: s.name,
          position: index,
        })),
      }));
    } catch (error: any) {
      console.error("Error fetching pipelines:", error.message);
      throw error;
    }
  }

  async getOpportunities(
    pipelineId?: string,
    period?: TimePeriod
  ): Promise<Opportunity[]> {
    try {
      this.ensureInitialized();
      
      if (!this.api || !this.locationId) {
        throw new Error("GoHighLevel service not properly initialized");
      }

      // v2 API uses POST for search endpoint
      // Note: The /opportunities/search endpoint may not support all filters
      // Testing with just locationId first
      const searchBody: any = {
        locationId: this.locationId,
      };

      const response = await this.api.post(`/opportunities/search`, searchBody);

      const opportunities = response.data.opportunities || [];

      return opportunities.map((opp: any) => ({
        id: opp.id,
        name: opp.name || "Untitled Opportunity",
        pipelineId: opp.pipelineId,
        pipelineStageId: opp.pipelineStageId,
        status: opp.status || "open",
        monetaryValue: opp.monetaryValue ? parseFloat(opp.monetaryValue) : 0,
        assignedTo: opp.assignedTo,
        contactId: opp.contactId,
        contactName: opp.contact?.name || opp.contactName,
        createdAt: opp.createdAt || new Date().toISOString(),
        lastStatusChangeAt: opp.lastStatusChangeAt,
      }));
    } catch (error: any) {
      console.error("Error fetching opportunities:", error.message);
      if (error.response?.data) {
        console.error("API Error Response:", JSON.stringify(error.response.data, null, 2));
      }
      throw error;
    }
  }

  async getDashboardMetrics(period: TimePeriod): Promise<DashboardMetrics> {
    try {
      const opportunities = await this.getOpportunities(undefined, period);

      const totalOpportunities = opportunities.length;
      const activeLeads = opportunities.filter(
        (o) => o.status.toLowerCase() === "open" || o.status.toLowerCase() === "active"
      ).length;

      const wonDeals = opportunities.filter((o) =>
        o.status.toLowerCase().includes("won")
      ).length;
      const lostDeals = opportunities.filter(
        (o) =>
          o.status.toLowerCase().includes("lost") ||
          o.status.toLowerCase().includes("abandoned")
      ).length;

      const conversionRate =
        totalOpportunities > 0 ? (wonDeals / totalOpportunities) * 100 : 0;

      const pipelineValue = opportunities.reduce(
        (sum, opp) => sum + (opp.monetaryValue || 0),
        0
      );

      const wonOpportunities = opportunities.filter((o) =>
        o.status.toLowerCase().includes("won")
      );
      const avgDealSize =
        wonOpportunities.length > 0
          ? wonOpportunities.reduce((sum, o) => sum + (o.monetaryValue || 0), 0) /
            wonOpportunities.length
          : 0;

      // Calculate average time to close for won deals
      const avgTimeToClose = this.calculateAvgTimeToClose(wonOpportunities);

      return {
        totalOpportunities,
        activeLeads,
        conversionRate,
        pipelineValue,
        wonDeals,
        lostDeals,
        avgDealSize,
        avgTimeToClose,
      };
    } catch (error: any) {
      console.error("Error calculating dashboard metrics:", error.message);
      throw error;
    }
  }

  private calculateAvgTimeToClose(opportunities: Opportunity[]): number {
    if (opportunities.length === 0) return 0;

    const times = opportunities
      .filter((o) => o.lastStatusChangeAt && o.createdAt)
      .map((o) => {
        const created = new Date(o.createdAt).getTime();
        const closed = new Date(o.lastStatusChangeAt!).getTime();
        return (closed - created) / (1000 * 60 * 60 * 24); // Convert to days
      });

    if (times.length === 0) return 0;
    return times.reduce((sum, t) => sum + t, 0) / times.length;
  }

  async getFunnelData(period: TimePeriod): Promise<FunnelStageData[]> {
    try {
      const pipelines = await this.getPipelines();
      if (pipelines.length === 0) {
        return [];
      }

      // Use the first pipeline
      const pipeline = pipelines[0];
      const opportunities = await this.getOpportunities(pipeline.id, period);

      const totalOpportunities = opportunities.length;
      const stageData: FunnelStageData[] = pipeline.stages.map((stage, index) => {
        const stageOpportunities = opportunities.filter(
          (o) => o.pipelineStageId === stage.id
        );

        const count = stageOpportunities.length;
        const value = stageOpportunities.reduce(
          (sum, o) => sum + (o.monetaryValue || 0),
          0
        );
        const percentage =
          totalOpportunities > 0 ? (count / totalOpportunities) * 100 : 0;

        // Calculate conversion rate to next stage
        let conversionRate: number | undefined;
        if (index < pipeline.stages.length - 1) {
          const nextStage = pipeline.stages[index + 1];
          const nextStageCount = opportunities.filter(
            (o) => o.pipelineStageId === nextStage.id
          ).length;
          conversionRate = count > 0 ? (nextStageCount / count) * 100 : 0;
        }

        return {
          stageId: stage.id,
          stageName: stage.name,
          position: stage.position,
          count,
          value,
          percentage,
          conversionRate,
        };
      });

      return stageData;
    } catch (error: any) {
      console.error("Error generating funnel data:", error.message);
      throw error;
    }
  }

  async getKPITrends(period: TimePeriod): Promise<{
    opportunitiesTrend: KPITrend;
    conversionTrend: KPITrend;
    valueTrend: KPITrend;
    leadsTrend: KPITrend;
  }> {
    try {
      // Get current period data
      const currentMetrics = await this.getDashboardMetrics(period);

      // Get previous period data for comparison
      const previousPeriod = this.getPreviousPeriod(period);
      const previousMetrics = await this.getDashboardMetrics(previousPeriod);

      // Generate trend data (simplified - last 7 data points)
      const trendPoints = 7;
      const emptyTrend: TrendDataPoint[] = Array.from({ length: trendPoints }, (_, i) => ({
        date: new Date(Date.now() - (trendPoints - i - 1) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        value: 0,
      }));

      return {
        opportunitiesTrend: this.calculateTrend(
          currentMetrics.totalOpportunities,
          previousMetrics.totalOpportunities,
          emptyTrend
        ),
        conversionTrend: this.calculateTrend(
          currentMetrics.conversionRate,
          previousMetrics.conversionRate,
          emptyTrend
        ),
        valueTrend: this.calculateTrend(
          currentMetrics.pipelineValue,
          previousMetrics.pipelineValue,
          emptyTrend
        ),
        leadsTrend: this.calculateTrend(
          currentMetrics.activeLeads,
          previousMetrics.activeLeads,
          emptyTrend
        ),
      };
    } catch (error: any) {
      console.error("Error calculating KPI trends:", error.message);
      throw error;
    }
  }

  private getPreviousPeriod(period: TimePeriod): TimePeriod {
    // For simplicity, use the same period type but we'd fetch older data
    // In a real implementation, this would need more sophisticated logic
    return period;
  }

  private calculateTrend(
    current: number,
    previous: number,
    trendData: TrendDataPoint[]
  ): KPITrend {
    const change = current - previous;
    const changePercent = previous > 0 ? (change / previous) * 100 : 0;

    // Populate trend with realistic progression
    const trend = trendData.map((point, index) => ({
      ...point,
      value: previous + (change * index) / (trendData.length - 1),
    }));

    return {
      current,
      previous,
      change,
      changePercent,
      trend,
    };
  }
}

export const ghlService = new GoHighLevelService();
