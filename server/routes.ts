import type { Express } from "express";
import { createServer, type Server } from "http";
import { ghlService } from "./services/ghl";
import type { TimePeriod } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Middleware to check GHL configuration
  const checkGHLConfig = (req: any, res: any, next: any) => {
    if (!ghlService.isConfigured()) {
      return res.status(503).json({
        error: "GoHighLevel not configured",
        message: "GHL_API_KEY and GHL_LOCATION_ID environment variables must be set",
        configured: false,
      });
    }
    next();
  };

  // Dashboard metrics endpoint
  app.get("/api/dashboard/metrics", checkGHLConfig, async (req, res) => {
    try {
      const period = (req.query.period as TimePeriod) || "month";
      const metrics = await ghlService.getDashboardMetrics(period);
      res.json(metrics);
    } catch (error: any) {
      console.error("Error fetching dashboard metrics:", error);
      res.status(500).json({
        error: "Failed to fetch dashboard metrics",
        message: error.message,
      });
    }
  });

  // Funnel data endpoint
  app.get("/api/dashboard/funnel", checkGHLConfig, async (req, res) => {
    try {
      const period = (req.query.period as TimePeriod) || "month";
      const funnelData = await ghlService.getFunnelData(period);
      res.json(funnelData);
    } catch (error: any) {
      console.error("Error fetching funnel data:", error);
      res.status(500).json({
        error: "Failed to fetch funnel data",
        message: error.message,
      });
    }
  });

  // Opportunities endpoint
  app.get("/api/dashboard/opportunities", checkGHLConfig, async (req, res) => {
    try {
      const period = (req.query.period as TimePeriod) || "month";
      const pipelines = await ghlService.getPipelines();
      
      if (pipelines.length === 0) {
        return res.json({ opportunities: [], pipeline: { id: "", name: "", stages: [] } });
      }

      const pipeline = pipelines[0];
      const opportunities = await ghlService.getOpportunities(pipeline.id, period);
      
      res.json({
        opportunities,
        pipeline,
      });
    } catch (error: any) {
      console.error("Error fetching opportunities:", error);
      res.status(500).json({
        error: "Failed to fetch opportunities",
        message: error.message,
      });
    }
  });

  // KPI trends endpoint
  app.get("/api/dashboard/trends", checkGHLConfig, async (req, res) => {
    try {
      const period = (req.query.period as TimePeriod) || "month";
      const trends = await ghlService.getKPITrends(period);
      res.json(trends);
    } catch (error: any) {
      console.error("Error fetching KPI trends:", error);
      res.status(500).json({
        error: "Failed to fetch KPI trends",
        message: error.message,
      });
    }
  });

  // Contacts endpoint
  app.get("/api/dashboard/contacts", checkGHLConfig, async (req, res) => {
    try {
      const period = (req.query.period as TimePeriod) || "month";
      const contactStats = await ghlService.getContactStats(period);
      res.json(contactStats);
    } catch (error: any) {
      console.error("Error fetching contact stats:", error);
      res.status(500).json({
        error: "Failed to fetch contact stats",
        message: error.message,
      });
    }
  });

  // Appointments endpoint
  app.get("/api/dashboard/appointments", checkGHLConfig, async (req, res) => {
    try {
      const period = (req.query.period as TimePeriod) || "month";
      const appointmentStats = await ghlService.getAppointmentStats(period);
      res.json(appointmentStats);
    } catch (error: any) {
      console.error("Error fetching appointment stats:", error);
      res.status(500).json({
        error: "Failed to fetch appointment stats",
        message: error.message,
      });
    }
  });

  // Campaigns endpoint
  app.get("/api/dashboard/campaigns", checkGHLConfig, async (req, res) => {
    try {
      const period = (req.query.period as TimePeriod) || "month";
      const campaignStats = await ghlService.getCampaignStats(period);
      res.json(campaignStats);
    } catch (error: any) {
      console.error("Error fetching campaign stats:", error);
      res.status(500).json({
        error: "Failed to fetch campaign stats",
        message: error.message,
      });
    }
  });

  // Tasks endpoint
  app.get("/api/dashboard/tasks", checkGHLConfig, async (req, res) => {
    try {
      const period = (req.query.period as TimePeriod) || "month";
      const taskStats = await ghlService.getTaskStats(period);
      res.json(taskStats);
    } catch (error: any) {
      console.error("Error fetching task stats:", error);
      res.status(500).json({
        error: "Failed to fetch task stats",
        message: error.message,
      });
    }
  });

  // Health check endpoint for GHL connection
  app.get("/api/health/ghl", async (req, res) => {
    try {
      if (!ghlService.isConfigured()) {
        return res.status(503).json({
          status: "not_configured",
          message: "GHL_API_KEY and GHL_LOCATION_ID must be set",
          configured: false,
          timestamp: new Date().toISOString(),
        });
      }

      const pipelines = await ghlService.getPipelines();
      res.json({
        status: "connected",
        configured: true,
        pipelines: pipelines.length,
        timestamp: new Date().toISOString(),
      });
    } catch (error: any) {
      res.status(500).json({
        status: "error",
        configured: true,
        error: error.message,
        timestamp: new Date().toISOString(),
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
