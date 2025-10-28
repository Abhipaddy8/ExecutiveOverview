import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckSquare, Clock, AlertTriangle, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { TaskStats } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

interface TasksSectionProps {
  stats: TaskStats | undefined;
  loading: boolean;
}

export function TasksSection({ stats, loading }: TasksSectionProps) {
  if (loading) {
    return (
      <Card data-testid="card-tasks">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckSquare className="w-5 h-5" />
            Tasks Overview
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => (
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
      <Card data-testid="card-tasks">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckSquare className="w-5 h-5" />
            Tasks Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">No task data available</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="card-tasks">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CheckSquare className="w-5 h-5" />
          Tasks Overview
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* KPI Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="space-y-1" data-testid="kpi-total-tasks">
            <p className="text-sm text-muted-foreground">Total Tasks</p>
            <p className="text-3xl font-mono font-semibold">{stats.totalTasks.toLocaleString()}</p>
          </div>
          <div className="space-y-1" data-testid="kpi-completed-tasks">
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <CheckSquare className="w-4 h-4" />
              Completed
            </p>
            <p className="text-3xl font-mono font-semibold text-green-600">{stats.completedTasks.toLocaleString()}</p>
          </div>
          <div className="space-y-1" data-testid="kpi-pending-tasks">
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <Clock className="w-4 h-4" />
              Pending
            </p>
            <p className="text-3xl font-mono font-semibold text-blue-600">{stats.pendingTasks.toLocaleString()}</p>
          </div>
          <div className="space-y-1" data-testid="kpi-overdue-tasks">
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <AlertTriangle className="w-4 h-4" />
              Overdue
            </p>
            <p className="text-3xl font-mono font-semibold text-red-600">{stats.overdueTasks.toLocaleString()}</p>
          </div>
        </div>

        {/* Completion Rate */}
        <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
          <div>
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <TrendingUp className="w-4 h-4" />
              Completion Rate
            </p>
            <p className="text-2xl font-mono font-semibold">{stats.completionRate.toFixed(1)}%</p>
          </div>
          <div className="text-sm text-muted-foreground">
            {stats.completedTasks} of {stats.totalTasks} tasks completed
          </div>
        </div>

        {/* Recent Tasks List */}
        {stats.recentTasks.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Recent Tasks</h4>
            <div className="space-y-2">
              {stats.recentTasks.map((task) => (
                <div 
                  key={task.id} 
                  className="flex items-start gap-3 p-3 border rounded-lg hover-elevate"
                  data-testid={`task-${task.id}`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-medium text-sm truncate">{task.title}</p>
                      <Badge 
                        variant={task.status === 'completed' ? 'default' : 'secondary'}
                        data-testid={`badge-task-status-${task.id}`}
                      >
                        {task.status}
                      </Badge>
                    </div>
                    {task.description && (
                      <p className="text-xs text-muted-foreground line-clamp-1">{task.description}</p>
                    )}
                    <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                      {task.dueDate && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          Due {formatDistanceToNow(new Date(task.dueDate), { addSuffix: true })}
                        </span>
                      )}
                      {task.assignedTo && (
                        <span>Assigned to: {task.assignedTo}</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
