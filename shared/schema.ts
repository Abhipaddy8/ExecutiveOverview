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

// Contact Schema
export const contactSchema = z.object({
  id: z.string(),
  name: z.string().optional(),
  email: z.string().optional(),
  phone: z.string().optional(),
  tags: z.array(z.string()).optional(),
  source: z.string().optional(),
  status: z.enum(['active', 'inactive', 'unsubscribed']).optional(),
  dateAdded: z.string(),
  dateUpdated: z.string().optional(),
  customFields: z.record(z.any()).optional(),
});

export const contactStatsSchema = z.object({
  totalContacts: z.number(),
  newContactsToday: z.number(),
  newContactsThisWeek: z.number(),
  newContactsThisMonth: z.number(),
  contactsBySource: z.array(z.object({
    source: z.string(),
    count: z.number(),
  })),
  contactsByStatus: z.array(z.object({
    status: z.string(),
    count: z.number(),
  })),
  contactsByTag: z.array(z.object({
    tag: z.string(),
    count: z.number(),
  })),
  contactGrowth: z.array(trendDataPointSchema),
});

// Appointment/Booking Schema
export const appointmentSchema = z.object({
  id: z.string(),
  title: z.string(),
  contactId: z.string().optional(),
  contactName: z.string().optional(),
  startTime: z.string(),
  endTime: z.string(),
  status: z.string(), // scheduled, completed, cancelled, no-show
  assignedTo: z.string().optional(),
  notes: z.string().optional(),
});

export const appointmentStatsSchema = z.object({
  totalAppointments: z.number(),
  upcomingAppointments: z.number(),
  completedAppointments: z.number(),
  cancelledAppointments: z.number(),
  noShows: z.number(),
  conversionRate: z.number(),
  appointmentsByDay: z.array(z.object({
    date: z.string(),
    count: z.number(),
  })),
});

// Campaign Schema
export const campaignSchema = z.object({
  id: z.string(),
  name: z.string(),
  status: z.string(), // active, inactive, completed
  leadsGenerated: z.number().optional(),
  conversionRate: z.number().optional(),
  createdAt: z.string(),
  updatedAt: z.string().optional(),
});

export const campaignStatsSchema = z.object({
  totalCampaigns: z.number(),
  activeCampaigns: z.number(),
  totalLeadsGenerated: z.number(),
  avgConversionRate: z.number(),
  campaigns: z.array(campaignSchema),
});

// Task Schema
export const taskSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().optional(),
  status: z.string(), // pending, completed
  assignedTo: z.string().optional(),
  dueDate: z.string().optional(),
  createdAt: z.string(),
  completedAt: z.string().optional(),
});

export const taskStatsSchema = z.object({
  totalTasks: z.number(),
  completedTasks: z.number(),
  pendingTasks: z.number(),
  overdueTasks: z.number(),
  completionRate: z.number(),
  recentTasks: z.array(taskSchema),
});

// Export types
export type Contact = z.infer<typeof contactSchema>;
export type ContactStats = z.infer<typeof contactStatsSchema>;
export type Appointment = z.infer<typeof appointmentSchema>;
export type AppointmentStats = z.infer<typeof appointmentStatsSchema>;
export type Campaign = z.infer<typeof campaignSchema>;
export type CampaignStats = z.infer<typeof campaignStatsSchema>;
export type Task = z.infer<typeof taskSchema>;
export type TaskStats = z.infer<typeof taskStatsSchema>;
