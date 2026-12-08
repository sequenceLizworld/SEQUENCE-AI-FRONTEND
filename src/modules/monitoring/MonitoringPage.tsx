import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Activity, Database, Server, Cpu, RefreshCw, ShieldAlert } from 'lucide-react';
import { PageHeader } from '@/components/layout';
import { Badge, Button, Card, CardHeader, Spinner } from '@/components/ui';
import { ApiErrorAlert } from '@/components/feedback/ApiErrorAlert';
import { monitoringApi } from '@/api/endpoints/monitoring.api';
import { normalizeApiError } from '@/api/apiError';

export const MonitoringPage: React.FC = () => {
  const healthQuery = useQuery({
    queryKey: ['monitoring', 'health'],
    queryFn: () => monitoringApi.getHealth(),
    refetchInterval: 30_000,
  });

  const readyQuery = useQuery({
    queryKey: ['monitoring', 'ready'],
    queryFn: () => monitoringApi.getReadiness(),
    refetchInterval: 30_000,
  });

  const metricsQuery = useQuery({
    queryKey: ['monitoring', 'metrics'],
    queryFn: () => monitoringApi.getMetrics(),
    refetchInterval: 15_000,
  });

  const refreshAll = () => {
    healthQuery.refetch();
    readyQuery.refetch();
    metricsQuery.refetch();
  };

  const metrics = metricsQuery.data;
  const queryError = metricsQuery.error
    ? normalizeApiError(metricsQuery.error)
    : readyQuery.error
      ? normalizeApiError(readyQuery.error)
      : null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="System Monitoring Command Centre"
        description="Live backend liveness, PostgreSQL latency, HTTP error rates, and AI consumption metrics (OWNER only)."
        badge={
          <Badge variant="accent">
            <Activity className="h-3 w-3" />
            <span>OWNER Telemetry</span>
          </Badge>
        }
        actions={
          <Button
            size="sm"
            variant="outline"
            onClick={refreshAll}
            leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
          >
            Refresh Now
          </Button>
        }
      />

      <ApiErrorAlert error={queryError} />

      {/* Health & Readiness Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs text-seq-muted">Backend Liveness</span>
            <Server className="h-4 w-4 text-seq-accent" />
          </div>
          <div className="mt-2 flex items-center gap-2">
            <Badge variant={healthQuery.data?.status === 'ok' ? 'success' : 'warning'}>
              {healthQuery.data?.status?.toUpperCase() || 'CHECKING'}
            </Badge>
            <span className="text-xs text-seq-muted">
              v{healthQuery.data?.version || '1.0.0'}
            </span>
          </div>
          <p className="text-xs text-seq-muted mt-1.5">
            Uptime:{' '}
            {healthQuery.data
              ? `${Math.floor(healthQuery.data.uptimeSeconds / 60)}m ${healthQuery.data.uptimeSeconds % 60}s`
              : '—'}
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs text-seq-muted">PostgreSQL Readiness</span>
            <Database className="h-4 w-4 text-seq-success" />
          </div>
          <div className="mt-2 flex items-center gap-2">
            <Badge
              variant={
                readyQuery.data?.checks.database.status === 'up' ? 'success' : 'danger'
              }
            >
              {readyQuery.data?.checks.database.status.toUpperCase() || 'CHECKING'}
            </Badge>
            {readyQuery.data && (
              <span className="text-sm font-mono font-semibold text-seq-text">
                {readyQuery.data.checks.database.latencyMs}ms
              </span>
            )}
          </div>
          <p className="text-xs text-seq-muted mt-1.5">Direct Prisma connection check</p>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs text-seq-muted">Process Heap / RSS</span>
            <Cpu className="h-4 w-4 text-seq-indigo" />
          </div>
          <p className="mt-2 text-lg font-bold text-seq-text">
            {metrics
              ? `${metrics.memory.heapUsedMb} MB / ${metrics.memory.rssMb} MB`
              : '—'}
          </p>
          <p className="text-xs text-seq-muted mt-1.5">
            Heap Total: {metrics ? `${metrics.memory.heapTotalMb} MB` : '—'}
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs text-seq-muted">Unresolved Security Events</span>
            <ShieldAlert className="h-4 w-4 text-seq-warning" />
          </div>
          <p className="mt-2 text-2xl font-bold text-seq-text">
            {metrics ? metrics.counts.unresolvedSecurityEvents : '—'}
          </p>
          <p className="text-xs text-seq-muted mt-1.5">
            Total Audit Entries: {metrics ? metrics.counts.auditLogs.toLocaleString() : '—'}
          </p>
        </Card>
      </div>

      {metricsQuery.isLoading ? (
        <Card className="p-8 flex justify-center">
          <Spinner label="Aggregating backend command centre metrics..." />
        </Card>
      ) : (
        metrics && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader
                title="HTTP Traffic & Latency Telemetry"
                subtitle="In-process request counters since server boot"
              />
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="rounded-xl border border-seq-border bg-seq-canvas/70 p-3.5">
                  <p className="text-seq-muted">Total Requests</p>
                  <p className="text-xl font-bold text-seq-text mt-1">
                    {metrics.http.totalRequests.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-xl border border-seq-border bg-seq-canvas/70 p-3.5">
                  <p className="text-seq-muted">Error Rate</p>
                  <p className="text-xl font-bold text-seq-text mt-1">
                    {(metrics.http.errorRate * 100).toFixed(2)}%
                  </p>
                </div>
                <div className="rounded-xl border border-seq-border bg-seq-canvas/70 p-3.5">
                  <p className="text-seq-muted">Average Latency</p>
                  <p className="text-xl font-bold text-seq-text mt-1">
                    {metrics.http.averageLatencyMs.toFixed(1)} ms
                  </p>
                </div>
                <div className="rounded-xl border border-seq-border bg-seq-canvas/70 p-3.5">
                  <p className="text-seq-muted">5xx Server Errors</p>
                  <p className="text-xl font-bold text-seq-text mt-1">
                    {metrics.http.serverErrors}
                  </p>
                </div>
              </div>
            </Card>

            <Card>
              <CardHeader
                title="Platform Resource & AI Usage Totals"
                subtitle="Live counts across PostgreSQL tables"
              />
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div className="rounded-xl border border-seq-border bg-seq-canvas/70 p-3">
                  <p className="text-seq-muted">Users</p>
                  <p className="text-lg font-bold text-seq-text mt-0.5">{metrics.counts.users}</p>
                </div>
                <div className="rounded-xl border border-seq-border bg-seq-canvas/70 p-3">
                  <p className="text-seq-muted">Projects</p>
                  <p className="text-lg font-bold text-seq-text mt-0.5">
                    {metrics.counts.projects}
                  </p>
                </div>
                <div className="rounded-xl border border-seq-border bg-seq-canvas/70 p-3">
                  <p className="text-seq-muted">Conversations</p>
                  <p className="text-lg font-bold text-seq-text mt-0.5">
                    {metrics.counts.conversations}
                  </p>
                </div>
                <div className="rounded-xl border border-seq-border bg-seq-canvas/70 p-3">
                  <p className="text-seq-muted">Brain Plans</p>
                  <p className="text-lg font-bold text-seq-text mt-0.5">
                    {metrics.counts.brainPlans}
                  </p>
                </div>
                <div className="rounded-xl border border-seq-border bg-seq-canvas/70 p-3">
                  <p className="text-seq-muted">Memories</p>
                  <p className="text-lg font-bold text-seq-text mt-0.5">
                    {metrics.counts.memories}
                  </p>
                </div>
                <div className="rounded-xl border border-seq-border bg-seq-canvas/70 p-3">
                  <p className="text-seq-muted">Total AI Tokens</p>
                  <p className="text-lg font-bold text-seq-accent mt-0.5">
                    {metrics.aiUsage.totalTokens.toLocaleString()}
                  </p>
                </div>
              </div>
            </Card>
          </div>
        )
      )}
    </div>
  );
};
