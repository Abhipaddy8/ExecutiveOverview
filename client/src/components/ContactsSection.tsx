import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, TrendingUp, UserPlus, Tag } from "lucide-react";
import { LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import type { ContactStats } from "@shared/schema";

interface ContactsSectionProps {
  stats: ContactStats | undefined;
  loading: boolean;
}

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

export function ContactsSection({ stats, loading }: ContactsSectionProps) {
  if (loading) {
    return (
      <Card data-testid="card-contacts">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Contacts Overview
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-4 w-20" />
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
      <Card data-testid="card-contacts">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Contacts Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">No contact data available</p>
        </CardContent>
      </Card>
    );
  }

  const statusData = stats.contactsByStatus.map((item, idx) => ({
    name: item.status.charAt(0).toUpperCase() + item.status.slice(1),
    value: item.count,
    color: COLORS[idx % COLORS.length],
  })).filter(item => item.value > 0);

  return (
    <Card data-testid="card-contacts">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="w-5 h-5" />
          Contacts Overview
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* KPI Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1" data-testid="kpi-total-contacts">
            <p className="text-sm text-muted-foreground">Total Contacts</p>
            <p className="text-3xl font-mono font-semibold">{stats.totalContacts.toLocaleString()}</p>
          </div>
          <div className="space-y-1" data-testid="kpi-new-contacts">
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <UserPlus className="w-4 h-4" />
              New This Month
            </p>
            <p className="text-3xl font-mono font-semibold text-primary">{stats.newContactsThisMonth.toLocaleString()}</p>
          </div>
          <div className="space-y-1" data-testid="kpi-new-week">
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <TrendingUp className="w-4 h-4" />
              New This Week
            </p>
            <p className="text-3xl font-mono font-semibold text-green-600">{stats.newContactsThisWeek.toLocaleString()}</p>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Growth Trend Chart */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Contact Growth Trend</h4>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={stats.contactGrowth}>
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
                <Line 
                  type="monotone" 
                  dataKey="value" 
                  stroke="hsl(var(--primary))" 
                  strokeWidth={2}
                  name="Total Contacts"
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Status Distribution Chart */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Contact Status Distribution</h4>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '6px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Source and Tag Breakdowns */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {stats.contactsBySource.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium flex items-center gap-1">
                <TrendingUp className="w-4 h-4" />
                Top Sources
              </h4>
              <div className="space-y-1">
                {stats.contactsBySource.slice(0, 5).map((item, idx: number) => (
                  <div key={idx} className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">{item.source}</span>
                    <span className="font-mono font-medium">{item.count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {stats.contactsByTag.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium flex items-center gap-1">
                <Tag className="w-4 h-4" />
                Top Tags
              </h4>
              <div className="space-y-1">
                {stats.contactsByTag.slice(0, 5).map((item, idx: number) => (
                  <div key={idx} className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">{item.tag}</span>
                    <span className="font-mono font-medium">{item.count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
