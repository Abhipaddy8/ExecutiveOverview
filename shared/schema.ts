import { sql } from "drizzle-orm";
import { pgTable, text, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// User table (required by template)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// GoHighLevel Data Schemas

export const pipelineStageSchema = z.object({
  id: z.string(),
  name: z.string(),
  position: z.number(),
});

export const opportunitySchema = z.object({
  id: z.string(),
  name: z.string(),
  pipelineId: z.string(),
  pipelineStageId: z.string(),
  status: z.string(),
  monetaryValue: z.number().optional(),
  assignedTo: z.string().optional(),
  contactId: z.string().optional(),
  contactName: z.string().optional(),
  createdAt: z.string(),
  lastStatusChangeAt: z.string().optional(),
});

export const pipelineSchema = z.object({
  id: z.string(),
  name: z.string(),
  stages: z.array(pipelineStageSchema),
});

export const dashboardMetricsSchema = z.object({
  totalOpportunities: z.number(),
  activeLeads: z.number(),
  conversionRate: z.number(),
  pipelineValue: z.number(),
  wonDeals: z.number(),
  lostDeals: z.number(),
  avgDealSize: z.number(),
  avgTimeToClose: z.number(),
});

export const funnelStageDataSchema = z.object({
  stageId: z.string(),
  stageName: z.string(),
  position: z.number(),
  count: z.number(),
  value: z.number(),
  percentage: z.number(),
  conversionRate: z.number().optional(),
});

export const trendDataPointSchema = z.object({
  date: z.string(),
  value: z.number(),
});

export const kpiTrendSchema = z.object({
  current: z.number(),
  previous: z.number(),
  change: z.number(),
  changePercent: z.number(),
  trend: z.array(trendDataPointSchema),
});

// TypeScript types
export type PipelineStage = z.infer<typeof pipelineStageSchema>;
export type Opportunity = z.infer<typeof opportunitySchema>;
export type Pipeline = z.infer<typeof pipelineSchema>;
export type DashboardMetrics = z.infer<typeof dashboardMetricsSchema>;
export type FunnelStageData = z.infer<typeof funnelStageDataSchema>;
export type TrendDataPoint = z.infer<typeof trendDataPointSchema>;
export type KPITrend = z.infer<typeof kpiTrendSchema>;

// Time period filter
export const timePeriodSchema = z.enum(['today', 'week', 'month', 'quarter', 'year']);
export type TimePeriod = z.infer<typeof timePeriodSchema>;
