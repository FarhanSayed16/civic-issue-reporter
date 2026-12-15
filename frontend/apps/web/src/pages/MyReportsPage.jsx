import React from 'react';
import { Link } from 'react-router-dom';
import { useGetUserIssuesQuery } from '@/features/api/issues.api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/StatusBadge';
import { cleanIssueText, formatCategory } from '@/utils/textHelpers';
import { Loader2, Plus, MapPin, RefreshCw } from 'lucide-react';

export default function MyReportsPage() {
  const { data, isLoading, isError, refetch, isFetching } = useGetUserIssuesQuery();
  const issues = Array.isArray(data) ? data : data?.items || data?.issues || [];

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-semibold text-primary tracking-tight">
            My reports
          </h1>
          <p className="text-sm text-neutral-500 mt-1">
            Environmental issues you filed — track status from reported to resolved.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            <RefreshCw size={14} className={isFetching ? 'animate-spin' : ''} />
            Refresh
          </Button>
          <Button asChild size="sm" className="bg-accent hover:bg-accent-dark text-white">
            <Link to="/report">
              <Plus size={14} />
              New report
            </Link>
          </Button>
        </div>
      </div>

      {isLoading && (
        <div className="flex justify-center py-16 text-neutral-400">
          <Loader2 className="animate-spin" size={28} />
        </div>
      )}

      {isError && (
        <Card>
          <CardContent className="py-8 text-center text-sm text-red-600">
            Could not load your reports. Try refresh, or open a new report.
          </CardContent>
        </Card>
      )}

      {!isLoading && !isError && issues.length === 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">No reports yet</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-neutral-600">
              Spot waste, pollution, or an environmental hazard? File a photo-backed report.
            </p>
            <Button asChild className="bg-accent hover:bg-accent-dark text-white">
              <Link to="/report">
                <Plus size={14} />
                Report an issue
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        {issues.map((issue) => (
          <Card key={issue.id} className="hover:border-primary/20 transition-colors">
            <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start gap-3 justify-between">
              <div className="min-w-0 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={issue.status} />
                  <span className="text-[11px] font-medium uppercase tracking-wide text-neutral-400">
                    {formatCategory(issue.category)}
                  </span>
                </div>
                <p className="text-sm text-neutral-800 leading-snug">
                  {cleanIssueText(issue.description) || 'No description'}
                </p>
                {(issue.address || issue.ward) && (
                  <p className="text-xs text-neutral-500 flex items-start gap-1.5">
                    <MapPin size={12} className="mt-0.5 shrink-0" />
                    <span>
                      {[issue.address, issue.ward].filter(Boolean).join(' · ')}
                    </span>
                  </p>
                )}
              </div>
              <Button asChild variant="outline" size="sm" className="shrink-0">
                <Link to={`/issueDetailsPanel/${issue.id}`}>Details</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
