import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar, CheckCircle2, XCircle, Clock, AlertCircle } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import type { AppointmentStats } from "@shared/schema";

interface AppointmentsSectionProps {
  stats: AppointmentStats | undefined;
  loading: boolean;
}

export function AppointmentsSection({ stats, loading }: AppointmentsSectionProps) {
  if (loading) {
    return (
      <Card data-testid="card-appointments">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Appointments Overview
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-8 w-full" />
              </div>
            ))}
          </div>
          <Skeleton className="h-[300px] w-full" />
        </CardContent>
      </Card>
    );
  }

  if (!stats) {
    return (
      <Card data-testid="card-appointments">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Appointments Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">No appointment data available</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="card-appointments">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          Appointments Overview
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* KPI Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="space-y-1" data-testid="kpi-upcoming-appointments">
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <Clock className="w-4 h-4" />
              Upcoming
            </p>
            <p className="text-3xl font-mono font-semibold text-blue-600">{stats.upcomingAppointments.toLocaleString()}</p>
          </div>
          <div className="space-y-1" data-testid="kpi-completed-appointments">
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" />
              Completed
            </p>
            <p className="text-3xl font-mono font-semibold text-green-600">{stats.completedAppointments.toLocaleString()}</p>
          </div>
          <div className="space-y-1" data-testid="kpi-cancelled-appointments">
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <XCircle className="w-4 h-4" />
              Cancelled
            </p>
            <p className="text-3xl font-mono font-semibold text-orange-600">{stats.cancelledAppointments.toLocaleString()}</p>
          </div>
          <div className="space-y-1" data-testid="kpi-no-shows">
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <AlertCircle className="w-4 h-4" />
              No-Shows
            </p>
            <p className="text-3xl font-mono font-semibold text-red-600">{stats.noShows.toLocaleString()}</p>
          </div>
        </div>

        {/* Conversion Rate */}
        <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
          <div>
            <p className="text-sm text-muted-foreground">Completion Rate</p>
            <p className="text-2xl font-mono font-semibold">{stats.conversionRate.toFixed(1)}%</p>
          </div>
          <div className="text-sm text-muted-foreground">
            {stats.completedAppointments} of {stats.totalAppointments} appointments completed
          </div>
        </div>

        {/* Appointments by Day Chart */}
        {stats.appointmentsByDay.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Appointments by Day</h4>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats.appointmentsByDay}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '6px',
                  }}
                />
                <Legend />
                <Bar 
                  dataKey="count" 
                  fill="hsl(var(--primary))" 
                  name="Appointments"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
