import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Megaphone, TrendingUp, Users, Target } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { CampaignStats } from "@shared/schema";

interface CampaignsSectionProps {
  stats: CampaignStats | undefined;
  loading: boolean;
}

export function CampaignsSection({ stats, loading }: CampaignsSectionProps) {
  if (loading) {
    return (
      <Card data-testid="card-campaigns">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Megaphone className="w-5 h-5" />
            Campaigns Overview
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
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
      <Card data-testid="card-campaigns">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Megaphone className="w-5 h-5" />
            Campaigns Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">No campaign data available</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="card-campaigns">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Megaphone className="w-5 h-5" />
          Campaigns Overview
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* KPI Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1" data-testid="kpi-total-campaigns">
            <p className="text-sm text-muted-foreground">Total Campaigns</p>
            <p className="text-3xl font-mono font-semibold">{stats.totalCampaigns.toLocaleString()}</p>
          </div>
          <div className="space-y-1" data-testid="kpi-active-campaigns">
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <Target className="w-4 h-4" />
              Active Campaigns
            </p>
            <p className="text-3xl font-mono font-semibold text-green-600">{stats.activeCampaigns.toLocaleString()}</p>
          </div>
          <div className="space-y-1" data-testid="kpi-total-leads">
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <Users className="w-4 h-4" />
              Total Leads
            </p>
            <p className="text-3xl font-mono font-semibold text-primary">{stats.totalLeadsGenerated.toLocaleString()}</p>
          </div>
        </div>

        {/* Average Conversion Rate */}
        <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
          <div>
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <TrendingUp className="w-4 h-4" />
              Average Conversion Rate
            </p>
            <p className="text-2xl font-mono font-semibold">{stats.avgConversionRate.toFixed(1)}%</p>
          </div>
        </div>

        {/* Campaigns Table */}
        {stats.campaigns.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Campaign Performance</h4>
            <div className="border rounded-lg overflow-hidden">
              <table className="w-full" data-testid="table-campaigns">
                <thead>
                  <tr className="bg-muted/50 border-b">
                    <th className="text-left p-3 text-sm font-medium">Campaign</th>
                    <th className="text-left p-3 text-sm font-medium">Status</th>
                    <th className="text-right p-3 text-sm font-medium">Leads</th>
                    <th className="text-right p-3 text-sm font-medium">Conversion</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.campaigns.slice(0, 10).map((campaign) => (
                    <tr key={campaign.id} className="border-b last:border-0" data-testid={`row-campaign-${campaign.id}`}>
                      <td className="p-3 text-sm font-medium">{campaign.name}</td>
                      <td className="p-3">
                        <Badge 
                          variant={
                            campaign.status === 'active' ? 'default' : 
                            campaign.status === 'completed' ? 'secondary' : 
                            'outline'
                          }
                          data-testid={`badge-status-${campaign.id}`}
                        >
                          {campaign.status}
                        </Badge>
                      </td>
                      <td className="p-3 text-sm font-mono text-right">{(campaign.leadsGenerated || 0).toLocaleString()}</td>
                      <td className="p-3 text-sm font-mono text-right">{(campaign.conversionRate || 0).toFixed(1)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {stats.campaigns.length > 10 && (
              <p className="text-xs text-muted-foreground text-center">
                Showing 10 of {stats.campaigns.length} campaigns
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
