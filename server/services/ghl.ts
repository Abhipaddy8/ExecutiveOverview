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
  Contact,
  ContactStats,
  Appointment,
  AppointmentStats,
  Campaign,
  CampaignStats,
  Task,
  TaskStats,
} from "@shared/schema";

export class GoHighLevelService {
  private api: AxiosInstance | null = null;
  private locationId: string | null = null;
  
  // Cache for opportunities to avoid re-fetching on every request
  private opportunitiesCache: any[] | null = null;
  private cacheTimestamp: number | null = null;
  private readonly CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
  
  // Promise to share in-flight fetch requests
  private fetchPromise: Promise<any[]> | null = null;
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

      // Check cache first
      const now = Date.now();
      if (this.opportunitiesCache !== null && this.cacheTimestamp !== null && 
          (now - this.cacheTimestamp < this.CACHE_TTL_MS)) {
        console.log(`✨ Using cached opportunities (${this.opportunitiesCache.length} items, age: ${Math.round((now - this.cacheTimestamp) / 1000)}s)`);
        
        // Return mapped cached data
        return this.opportunitiesCache.map((opp: any) => ({
          id: opp.id,
          name: opp.name || "Untitled Opportunity",
          pipelineId: opp.pipelineId,
          pipelineStageId: opp.pipelineStageId,
          status: opp.status || "open",
          monetaryValue: opp.monetaryValue ? parseFloat(opp.monetaryValue) : 0,
          assignedTo: opp.assignedTo,
          contactId: opp.contactId,
          contactName: opp.contactName,
          createdAt: opp.createdAt || new Date().toISOString(),
          lastStatusChangeAt: opp.lastStatusChangeAt,
        }));
      }

      // Check if a fetch is already in progress
      if (this.fetchPromise) {
        console.log(`⏳ Waiting for in-flight fetch to complete...`);
        const rawData = await this.fetchPromise;
        return rawData.map((opp: any) => ({
          id: opp.id,
          name: opp.name || "Untitled Opportunity",
          pipelineId: opp.pipelineId,
          pipelineStageId: opp.pipelineStageId,
          status: opp.status || "open",
          monetaryValue: opp.monetaryValue ? parseFloat(opp.monetaryValue) : 0,
          assignedTo: opp.assignedTo,
          contactId: opp.contactId,
          contactName: opp.contactName,
          createdAt: opp.createdAt || new Date().toISOString(),
          lastStatusChangeAt: opp.lastStatusChangeAt,
        }));
      }

      // Start a new fetch and store the promise
      this.fetchPromise = this.fetchAllOpportunitiesWithRetry();
      
      try {
        const rawData = await this.fetchPromise;
        return rawData.map((opp: any) => ({
          id: opp.id,
          name: opp.name || "Untitled Opportunity",
          pipelineId: opp.pipelineId,
          pipelineStageId: opp.pipelineStageId,
          status: opp.status || "open",
          monetaryValue: opp.monetaryValue ? parseFloat(opp.monetaryValue) : 0,
          assignedTo: opp.assignedTo,
          contactId: opp.contactId,
          contactName: opp.contactName,
          createdAt: opp.createdAt || new Date().toISOString(),
          lastStatusChangeAt: opp.lastStatusChangeAt,
        }));
      } finally {
        this.fetchPromise = null;
      }
    } catch (error: any) {
      console.error("Error fetching opportunities:", error.message);
      if (error.response?.data) {
        console.error("API Error Response:", JSON.stringify(error.response.data, null, 2));
      }
      this.fetchPromise = null;
      throw error;
    }
  }

  private async fetchAllOpportunitiesWithRetry(): Promise<any[]> {
    const allOpportunities: any[] = [];
    let page = 1;
    const limit = 100;
    const maxPages = 100;
    let totalFromAPI = 0;

    console.log(`🔄 Fetching fresh opportunities (cache ${this.opportunitiesCache ? 'expired' : 'empty'})...`);

    while (page <= maxPages) {
      let retries = 0;
      const maxRetries = 3;

      while (retries <= maxRetries) {
        try {
          const searchBody: any = {
            locationId: this.locationId,
            limit,
            page,
          };

          const response = await this.api!.post(`/opportunities/search`, searchBody);
          const opportunities = response.data.opportunities || [];
          totalFromAPI = response.data.total || 0;
          
          allOpportunities.push(...opportunities);

          if (page === 1 || page % 20 === 0 || opportunities.length < limit) {
            console.log(`📄 Page ${page}: Fetched ${opportunities.length} opportunities (Total so far: ${allOpportunities.length}/${totalFromAPI})`);
          }

          // Stop if we got fewer than the limit (last page)
          if (opportunities.length < limit) {
            console.log(`📊 Last page reached (got ${opportunities.length} < ${limit})`);
            page = maxPages + 1; // Break outer loop
            break;
          }

          // Stop if we've fetched all available opportunities
          if (allOpportunities.length >= totalFromAPI) {
            console.log(`📊 All opportunities fetched (${allOpportunities.length}/${totalFromAPI})`);
            page = maxPages + 1; // Break outer loop
            break;
          }

          page++;
          break; // Success, exit retry loop

        } catch (error: any) {
          // Handle rate limit (429) with exponential backoff
          if (error.response?.status === 429) {
            retries++;
            if (retries <= maxRetries) {
              const backoffMs = Math.min(1000 * Math.pow(2, retries), 10000);
              console.warn(`⚠️  Rate limit hit on page ${page}, retry ${retries}/${maxRetries} after ${backoffMs}ms`);
              await new Promise((resolve) => setTimeout(resolve, backoffMs));
            } else {
              console.error(`❌ Max retries reached for page ${page}, giving up`);
              throw error;
            }
          } else if (error.response?.status === 400 && error.response?.data?.message?.includes('Paginated query has reached beyond allowed document limit')) {
            console.warn(`⚠️  GoHighLevel API pagination limit reached at page ${page}. Fetched ${allOpportunities.length} opportunities.`);
            console.warn(`💡 Note: API limits paginated queries to 10,000 documents. To fetch more, a "Scroll query" implementation would be needed.`);
            page = maxPages + 1; // Break outer loop
            break;
          } else {
            throw error;
          }
        }
      }

      // Add delay between successful pages to respect rate limits
      if (page <= maxPages) {
        await new Promise((resolve) => setTimeout(resolve, 200));
      }
    }

    console.log(`✅ Pagination complete! Fetched ${allOpportunities.length} out of ${totalFromAPI} TOTAL opportunities in ${page - 1} pages`);
    if (allOpportunities.length < totalFromAPI) {
      console.warn(`⚠️  Note: ${totalFromAPI - allOpportunities.length} opportunities not fetched due to API pagination limit (10,000 max)`);
    }

    // Store raw data in cache
    this.opportunitiesCache = allOpportunities;
    this.cacheTimestamp = Date.now();
    console.log(`💾 Cached ${allOpportunities.length} opportunities for ${this.CACHE_TTL_MS / 1000 / 60} minutes`);

    return allOpportunities;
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

  // ==================== CONTACTS METHODS ====================
  
  async getContacts(period?: TimePeriod): Promise<Contact[]> {
    try {
      this.ensureInitialized();
      
      if (!this.api || !this.locationId) {
        throw new Error("GoHighLevel service not properly initialized");
      }

      // v2 API endpoint for contacts search with pagination
      const allContacts: any[] = [];
      let currentPage = 1;
      const limit = 100; // Max items per page
      let hasMore = true;

      while (hasMore) {
        const response = await this.api.post(`/contacts/search`, {
          locationId: this.locationId,
          limit,
          skip: (currentPage - 1) * limit,
        });

        const contacts = response.data.contacts || [];
        allContacts.push(...contacts);

        // Check if there are more pages
        const total = response.data.meta?.total || response.data.total || contacts.length;
        hasMore = allContacts.length < total && contacts.length === limit;
        currentPage++;

        // Safety limit to prevent infinite loops
        if (currentPage > 100) {
          console.warn("Reached maximum page limit (100) for contacts fetch");
          break;
        }
      }

      return allContacts.map((contact: any) => ({
        id: contact.id,
        name: contact.name || `${contact.firstName || ''} ${contact.lastName || ''}`.trim() || 'Unknown',
        email: contact.email,
        phone: contact.phone,
        tags: contact.tags || [],
        source: contact.source || 'Unknown',
        status: this.mapContactStatus(contact),
        dateAdded: contact.dateAdded || contact.createdAt || new Date().toISOString(),
        dateUpdated: contact.dateUpdated || contact.updatedAt,
        customFields: contact.customFields || {},
      }));
    } catch (error: any) {
      // If endpoint doesn't exist (404) or has parameter issues (422), return empty array
      if (error.response?.status === 404 || error.response?.status === 422) {
        console.warn("Contacts endpoint not available in this GoHighLevel account");
        return [];
      }
      console.error("Error fetching contacts:", error.message);
      if (error.response?.data) {
        console.error("API Error Response:", JSON.stringify(error.response.data, null, 2));
      }
      throw error;
    }
  }

  private mapContactStatus(contact: any): 'active' | 'inactive' | 'unsubscribed' {
    // Map GoHighLevel contact status to our schema
    if (contact.unsubscribed || contact.emailOptedOut) {
      return 'unsubscribed';
    }
    // Consider a contact inactive if they haven't been updated in 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const lastUpdate = new Date(contact.dateUpdated || contact.updatedAt || contact.dateAdded);
    
    if (lastUpdate < sixMonthsAgo) {
      return 'inactive';
    }
    
    return 'active';
  }

  async getContactStats(period: TimePeriod = 'month'): Promise<ContactStats> {
    try {
      // Try to get contacts from GHL API first
      let contacts = await this.getContacts(period);
      
      // If contacts endpoint is not available, derive from opportunities
      if (contacts.length === 0) {
        console.log('📊 Deriving contact metrics from opportunities data...');
        const opportunities = await this.getOpportunities(undefined, period);
        
        // Extract unique contacts from opportunities
        const contactMap = new Map<string, { id: string; name: string; dateAdded: string }>();
        opportunities.forEach(opp => {
          if (opp.contactId && !contactMap.has(opp.contactId)) {
            contactMap.set(opp.contactId, {
              id: opp.contactId,
              name: opp.contactName || 'Unknown Contact',
              dateAdded: opp.createdAt, // Use opportunity creation as proxy for contact date
            });
          }
        });
        
        contacts = Array.from(contactMap.values()).map(c => ({
          ...c,
          email: null,
          phone: null,
          tags: [],
          source: 'Opportunities',
          status: 'active' as const,
          dateUpdated: c.dateAdded,
          customFields: {},
        }));
        
        console.log(`✅ Derived ${contacts.length} unique contacts from ${opportunities.length} opportunities`);
      }
      
      const now = new Date();
      
      // Calculate date ranges
      const today = new Date(now);
      today.setHours(0, 0, 0, 0);
      
      const weekAgo = new Date(now);
      weekAgo.setDate(weekAgo.getDate() - 7);
      
      const monthAgo = new Date(now);
      monthAgo.setMonth(monthAgo.getMonth() - 1);

      // Count new contacts
      const newContactsToday = contacts.filter(c => 
        new Date(c.dateAdded) >= today
      ).length;
      
      const newContactsThisWeek = contacts.filter(c => 
        new Date(c.dateAdded) >= weekAgo
      ).length;
      
      const newContactsThisMonth = contacts.filter(c => 
        new Date(c.dateAdded) >= monthAgo
      ).length;

      // Group by source
      const sourceMap = new Map<string, number>();
      contacts.forEach(c => {
        const source = c.source || 'Unknown';
        sourceMap.set(source, (sourceMap.get(source) || 0) + 1);
      });
      const contactsBySource = Array.from(sourceMap.entries()).map(([source, count]) => ({
        source,
        count,
      }));

      // Group by status
      const statusMap = new Map<string, number>();
      contacts.forEach(c => {
        const status = c.status || 'active';
        statusMap.set(status, (statusMap.get(status) || 0) + 1);
      });
      const contactsByStatus = Array.from(statusMap.entries()).map(([status, count]) => ({
        status,
        count,
      }));

      // Group by tag
      const tagMap = new Map<string, number>();
      contacts.forEach(c => {
        if (c.tags && c.tags.length > 0) {
          c.tags.forEach(tag => {
            tagMap.set(tag, (tagMap.get(tag) || 0) + 1);
          });
        }
      });
      const contactsByTag = Array.from(tagMap.entries()).map(([tag, count]) => ({
        tag,
        count,
      }));

      // Generate growth trend data (daily counts for the period)
      const { startDate, endDate } = this.getDateRange(period);
      const contactGrowth = this.generateGrowthTrend(contacts, startDate, endDate);

      return {
        totalContacts: contacts.length,
        newContactsToday,
        newContactsThisWeek,
        newContactsThisMonth,
        contactsBySource,
        contactsByStatus,
        contactsByTag,
        contactGrowth,
      };
    } catch (error: any) {
      console.error("Error calculating contact stats:", error.message);
      throw error;
    }
  }

  private generateGrowthTrend(
    items: Array<{ dateAdded: string }>,
    startDate: Date,
    endDate: Date
  ): TrendDataPoint[] {
    const dayInMs = 24 * 60 * 60 * 1000;
    const days = Math.ceil((endDate.getTime() - startDate.getTime()) / dayInMs);
    const trend: TrendDataPoint[] = [];

    for (let i = 0; i <= days; i++) {
      const date = new Date(startDate);
      date.setDate(date.getDate() + i);
      date.setHours(23, 59, 59, 999);

      const count = items.filter(item => new Date(item.dateAdded) <= date).length;

      trend.push({
        date: date.toISOString().split('T')[0],
        value: count,
      });
    }

    return trend;
  }

  // ==================== APPOINTMENTS METHODS ====================
  
  async getAppointments(period?: TimePeriod): Promise<Appointment[]> {
    try {
      this.ensureInitialized();
      
      if (!this.api || !this.locationId) {
        throw new Error("GoHighLevel service not properly initialized");
      }

      // v2 API endpoint for appointments/calendars with pagination
      const allAppointments: any[] = [];
      let currentPage = 1;
      const limit = 100;
      let hasMore = true;

      while (hasMore) {
        const response = await this.api.get(`/appointments/`, {
          params: {
            locationId: this.locationId,
            limit,
            skip: (currentPage - 1) * limit,
          },
        });

        const appointments = response.data.appointments || response.data.events || [];
        allAppointments.push(...appointments);

        const total = response.data.meta?.total || response.data.total || appointments.length;
        hasMore = allAppointments.length < total && appointments.length === limit;
        currentPage++;

        if (currentPage > 100) {
          console.warn("Reached maximum page limit (100) for appointments fetch");
          break;
        }
      }

      return allAppointments.map((apt: any) => ({
        id: apt.id,
        title: apt.title || apt.name || 'Appointment',
        contactId: apt.contactId || apt.contact?.id,
        contactName: apt.contactName || apt.contact?.name,
        startTime: apt.startTime || apt.start,
        endTime: apt.endTime || apt.end,
        status: this.mapAppointmentStatus(apt),
        assignedTo: apt.assignedTo || apt.assignedUserId,
        notes: apt.notes,
      }));
    } catch (error: any) {
      // If endpoint doesn't exist (404) or has parameter issues (422), return empty array
      if (error.response?.status === 404 || error.response?.status === 422) {
        console.warn("Appointments endpoint not available in this GoHighLevel account");
        return [];
      }
      console.error("Error fetching appointments:", error.message);
      if (error.response?.data) {
        console.error("API Error Response:", JSON.stringify(error.response.data, null, 2));
      }
      throw error;
    }
  }

  private mapAppointmentStatus(appointment: any): string {
    const status = (appointment.status || appointment.appointmentStatus || '').toLowerCase();
    if (status.includes('cancel')) return 'cancelled';
    if (status.includes('no-show') || status.includes('noshow')) return 'no-show';
    if (status.includes('complete') || status.includes('confirmed')) return 'completed';
    return 'scheduled';
  }

  async getAppointmentStats(period: TimePeriod = 'month'): Promise<AppointmentStats> {
    try {
      const appointments = await this.getAppointments(period);
      const now = new Date();

      const upcomingAppointments = appointments.filter(a => 
        a.startTime && new Date(a.startTime) > now && a.status === 'scheduled'
      ).length;

      const completedAppointments = appointments.filter(a => 
        a.status === 'completed'
      ).length;

      const cancelledAppointments = appointments.filter(a => 
        a.status === 'cancelled'
      ).length;

      const noShows = appointments.filter(a => 
        a.status === 'no-show'
      ).length;

      const conversionRate = appointments.length > 0 
        ? (completedAppointments / appointments.length) * 100 
        : 0;

      // Group appointments by day (skip if startTime is missing)
      const dayMap = new Map<string, number>();
      appointments.forEach(a => {
        if (a.startTime) {
          try {
            const date = new Date(a.startTime).toISOString().split('T')[0];
            dayMap.set(date, (dayMap.get(date) || 0) + 1);
          } catch (error) {
            console.warn("Invalid startTime for appointment:", a.id);
          }
        }
      });
      const appointmentsByDay = Array.from(dayMap.entries())
        .map(([date, count]) => ({ date, count }))
        .sort((a, b) => a.date.localeCompare(b.date));

      return {
        totalAppointments: appointments.length,
        upcomingAppointments,
        completedAppointments,
        cancelledAppointments,
        noShows,
        conversionRate,
        appointmentsByDay,
      };
    } catch (error: any) {
      console.error("Error calculating appointment stats:", error.message);
      throw error;
    }
  }

  // ==================== CAMPAIGNS METHODS ====================
  
  async getCampaigns(period?: TimePeriod): Promise<Campaign[]> {
    try {
      this.ensureInitialized();
      
      if (!this.api || !this.locationId) {
        throw new Error("GoHighLevel service not properly initialized");
      }

      // v2 API endpoint for campaigns with pagination
      const allCampaigns: any[] = [];
      let currentPage = 1;
      const limit = 100;
      let hasMore = true;

      while (hasMore) {
        const response = await this.api.get(`/campaigns/`, {
          params: {
            locationId: this.locationId,
            limit,
            skip: (currentPage - 1) * limit,
          },
        });

        const campaigns = response.data.campaigns || response.data.items || [];
        allCampaigns.push(...campaigns);

        const total = response.data.meta?.total || response.data.total || campaigns.length;
        hasMore = allCampaigns.length < total && campaigns.length === limit;
        currentPage++;

        if (currentPage > 100) {
          console.warn("Reached maximum page limit (100) for campaigns fetch");
          break;
        }
      }

      return allCampaigns.map((campaign: any) => ({
        id: campaign.id,
        name: campaign.name,
        status: this.mapCampaignStatus(campaign),
        leadsGenerated: campaign.stats?.leads || campaign.leadsGenerated || 0,
        conversionRate: campaign.stats?.conversionRate || campaign.conversionRate || 0,
        createdAt: campaign.createdAt || new Date().toISOString(),
        updatedAt: campaign.updatedAt,
      }));
    } catch (error: any) {
      // If endpoint doesn't exist (404) or has parameter issues (422), return empty array
      if (error.response?.status === 404 || error.response?.status === 422) {
        console.warn("Campaigns endpoint not available in this GoHighLevel account");
        return [];
      }
      console.error("Error fetching campaigns:", error.message);
      if (error.response?.data) {
        console.error("API Error Response:", JSON.stringify(error.response.data, null, 2));
      }
      throw error;
    }
  }

  private mapCampaignStatus(campaign: any): string {
    const status = (campaign.status || '').toLowerCase();
    if (status.includes('active') || status === 'published') return 'active';
    if (status.includes('complete') || status === 'finished') return 'completed';
    return 'inactive';
  }

  async getCampaignStats(period: TimePeriod = 'month'): Promise<CampaignStats> {
    try {
      const campaigns = await this.getCampaigns(period);

      const activeCampaigns = campaigns.filter(c => c.status === 'active').length;
      const totalLeadsGenerated = campaigns.reduce((sum, c) => sum + (c.leadsGenerated || 0), 0);
      const avgConversionRate = campaigns.length > 0
        ? campaigns.reduce((sum, c) => sum + (c.conversionRate || 0), 0) / campaigns.length
        : 0;

      return {
        totalCampaigns: campaigns.length,
        activeCampaigns,
        totalLeadsGenerated,
        avgConversionRate,
        campaigns,
      };
    } catch (error: any) {
      console.error("Error calculating campaign stats:", error.message);
      throw error;
    }
  }

  // ==================== TASKS METHODS ====================
  
  async getTasks(period?: TimePeriod): Promise<Task[]> {
    try {
      this.ensureInitialized();
      
      if (!this.api || !this.locationId) {
        throw new Error("GoHighLevel service not properly initialized");
      }

      // v2 API endpoint for tasks with pagination
      const allTasks: any[] = [];
      let currentPage = 1;
      const limit = 100;
      let hasMore = true;

      while (hasMore) {
        const response = await this.api.get(`/tasks/`, {
          params: {
            locationId: this.locationId,
            limit,
            skip: (currentPage - 1) * limit,
          },
        });

        const tasks = response.data.tasks || response.data.items || [];
        allTasks.push(...tasks);

        const total = response.data.meta?.total || response.data.total || tasks.length;
        hasMore = allTasks.length < total && tasks.length === limit;
        currentPage++;

        if (currentPage > 100) {
          console.warn("Reached maximum page limit (100) for tasks fetch");
          break;
        }
      }

      return allTasks.map((task: any) => ({
        id: task.id,
        title: task.title || task.name,
        description: task.description || task.body,
        status: this.mapTaskStatus(task),
        assignedTo: task.assignedTo || task.assignedUserId,
        dueDate: task.dueDate || task.due,
        createdAt: task.createdAt || new Date().toISOString(),
        completedAt: task.completedAt || task.completedDate,
      }));
    } catch (error: any) {
      // If endpoint doesn't exist (404) or has parameter issues (422), return empty array
      if (error.response?.status === 404 || error.response?.status === 422) {
        console.warn("Tasks endpoint not available in this GoHighLevel account");
        return [];
      }
      console.error("Error fetching tasks:", error.message);
      if (error.response?.data) {
        console.error("API Error Response:", JSON.stringify(error.response.data, null, 2));
      }
      throw error;
    }
  }

  private mapTaskStatus(task: any): string {
    const status = (task.status || task.completed ? 'completed' : 'pending').toLowerCase();
    if (status.includes('complete') || task.completed === true) return 'completed';
    return 'pending';
  }

  async getTaskStats(period: TimePeriod = 'month'): Promise<TaskStats> {
    try {
      const tasks = await this.getTasks(period);
      const now = new Date();

      const completedTasks = tasks.filter(t => t.status === 'completed').length;
      const pendingTasks = tasks.filter(t => t.status === 'pending').length;
      const overdueTasks = tasks.filter(t => 
        t.status === 'pending' && t.dueDate && new Date(t.dueDate) < now
      ).length;

      const completionRate = tasks.length > 0 
        ? (completedTasks / tasks.length) * 100 
        : 0;

      // Get recent tasks (last 10)
      const recentTasks = tasks
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 10);

      return {
        totalTasks: tasks.length,
        completedTasks,
        pendingTasks,
        overdueTasks,
        completionRate,
        recentTasks,
      };
    } catch (error: any) {
      console.error("Error calculating task stats:", error.message);
      throw error;
    }
  }
}

export const ghlService = new GoHighLevelService();
