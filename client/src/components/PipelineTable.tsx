import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, ArrowUpDown, Download } from "lucide-react";
import type { Opportunity } from "@shared/schema";
import { useState, useMemo } from "react";

interface PipelineTableProps {
  opportunities: Opportunity[];
  stages: Array<{ id: string; name: string }>;
  loading?: boolean;
}

export function PipelineTable({
  opportunities,
  stages,
  loading = false,
}: PipelineTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState<keyof Opportunity>("createdAt");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");

  const getStageName = (stageId: string) => {
    return stages.find((s) => s.id === stageId)?.name || "Unknown";
  };

  const filteredAndSorted = useMemo(() => {
    let filtered = opportunities.filter(
      (opp) =>
        opp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        opp.contactName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        getStageName(opp.pipelineStageId).toLowerCase().includes(searchTerm.toLowerCase())
    );

    filtered.sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];

      if (aVal === undefined) aVal = "";
      if (bVal === undefined) bVal = "";

      if (typeof aVal === "string" && typeof bVal === "string") {
        return sortDirection === "asc"
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }

      if (typeof aVal === "number" && typeof bVal === "number") {
        return sortDirection === "asc" ? aVal - bVal : bVal - aVal;
      }

      return 0;
    });

    return filtered;
  }, [opportunities, searchTerm, sortField, sortDirection, stages]);

  const handleSort = (field: keyof Opportunity) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("desc");
    }
  };

  const getStatusColor = (status: string) => {
    const statusLower = status.toLowerCase();
    if (statusLower.includes("won")) return "default";
    if (statusLower.includes("lost") || statusLower.includes("abandoned"))
      return "destructive";
    return "secondary";
  };

  if (loading) {
    return (
      <Card className="p-6">
        <div className="h-96 bg-muted animate-pulse rounded-md" />
      </Card>
    );
  }

  return (
    <Card className="p-6" data-testid="card-pipeline-table">
      <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
        <h2 className="text-xl font-semibold">Pipeline Details</h2>
        
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search opportunities..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 w-64"
              data-testid="input-search-opportunities"
            />
          </div>
          
          <Button variant="outline" size="sm" data-testid="button-export">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort("name")}
                  className="hover-elevate -ml-3"
                  data-testid="button-sort-name"
                >
                  Opportunity
                  <ArrowUpDown className="ml-2 w-3 h-3" />
                </Button>
              </TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort("monetaryValue")}
                  className="hover-elevate -ml-3"
                  data-testid="button-sort-value"
                >
                  Value
                  <ArrowUpDown className="ml-2 w-3 h-3" />
                </Button>
              </TableHead>
              <TableHead>Stage</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort("createdAt")}
                  className="hover-elevate -ml-3"
                  data-testid="button-sort-created"
                >
                  Created
                  <ArrowUpDown className="ml-2 w-3 h-3" />
                </Button>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredAndSorted.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  No opportunities found
                </TableCell>
              </TableRow>
            ) : (
              filteredAndSorted.map((opp) => (
                <TableRow key={opp.id} className="hover-elevate" data-testid={`row-opportunity-${opp.id}`}>
                  <TableCell className="font-medium">{opp.name}</TableCell>
                  <TableCell className="font-mono">
                    {opp.monetaryValue
                      ? `$${opp.monetaryValue.toLocaleString()}`
                      : "-"}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {getStageName(opp.pipelineStageId)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {opp.contactName || "-"}
                  </TableCell>
                  <TableCell>
                    <Badge variant={getStatusColor(opp.status) as any}>
                      {opp.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(opp.createdAt).toLocaleDateString()}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
        <span>
          Showing {filteredAndSorted.length} of {opportunities.length} opportunities
        </span>
      </div>
    </Card>
  );
}
