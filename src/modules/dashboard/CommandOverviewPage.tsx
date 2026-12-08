import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  MessageSquare,
  BrainCircuit,
  FolderKanban,
  Database,
  Code2,
  GitBranch,
  Compass,
  Wrench,
  Activity,
  ArrowUpRight,
  Cpu,
  ShieldCheck,
} from 'lucide-react';
import { PageHeader } from '@/components/layout';
import { Badge, Button, Card, CardHeader, Spinner } from '@/components/ui';
import { ProviderUnconfiguredBanner } from '@/components/feedback/ProviderUnconfiguredBanner';
import { aiEngineApi } from '@/api/endpoints/aiEngine.api';
import { projectsApi } from '@/api/endpoints/projects.api';
import { aiBrainApi } from '@/api/endpoints/aiBrain.api';
import { memoryApi } from '@/api/endpoints/memory.api';
import { useAuthStore } from '@/store/auth.store';

export const CommandOverviewPage: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const isOwner = user?.role === 'OWNER';
  const isAdminOrOwner = user?.role === 'OWNER' || user?.role === 'ADMIN';

  const providerStatusQuery = useQuery({
    queryKey: ['ai', 'providers', 'status'],
    queryFn: () => aiEngineApi.getProvidersStatus(),
  });

  const usageQuery = useQuery({
    queryKey: ['ai', 'usage'],
    queryFn: () => aiEngineApi.getUsage(),
  });

  const projectsQuery = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectsApi.list(),
  });

  const plansQuery = useQuery({
    queryKey: ['brain', 'plans'],
    queryFn: () => aiBrainApi.listPlans(),
  });

  const memoryQuery = useQuery({
    queryKey: ['memory', 'overview'],
    queryFn: () => memoryApi.list({ page: 1, limit: 5 }),
  });

  const geminiProvider = providerStatusQuery.data?.providers.find((p) => p.name === 'gemini');
  const geminiConfigured = geminiProvider?.configured ?? true;

  const pendingApprovalsCount =
    plansQuery.data?.filter(
      (p) => p.requiresApproval || p.tasks.some((t) => t.status === 'AWAITING_APPROVAL')
    ).length ?? 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Command Overview${user ? ` — ${user.fullName}` : ''}`}
        description="Unified SEQUENCE AI operating environment connected to backend v1 services."
        badge={
          user && (
            <Badge variant={isOwner ? 'accent' : 'indigo'}>
              <ShieldCheck className="h-3 w-3" />
              <span>{user.role}</span>
            </Badge>
          )
        }
        actions={
          <Link to="/chat">
            <Button leftIcon={<MessageSquare className="h-4 w-4" />}>Open AI Chat</Button>
          </Link>
        }
      />

      {providerStatusQuery.isSuccess && !geminiConfigured && (
        <ProviderUnconfiguredBanner
          providerName="Gemini AI Engine"
          requiredEnvKey="GEMINI_API_KEY"
          fallbackHint="AI chat and AI Brain LLM synthesis will return 503 AI_PROVIDER_UNCONFIGURED until configured on the backend."
        />
      )}

      {/* Telemetry Summary Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-seq-muted">AI Engine (Gemini)</span>
            <Cpu className="h-4 w-4 text-seq-accent" />
          </div>
          <div className="mt-2 flex items-center gap-2">
            {providerStatusQuery.isLoading ? (
              <Spinner size="sm" />
            ) : (
              <>
                <span className="text-lg font-bold text-seq-text">
                  {geminiProvider?.defaultModel || 'gemini-2.5-pro'}
                </span>
                <Badge variant={geminiConfigured ? 'success' : 'warning'}>
                  {geminiConfigured ? 'Configured' : 'Unconfigured'}
                </Badge>
              </>
            )}
          </div>
          <p className="text-xs text-seq-muted mt-1.5">
            {usageQuery.data
              ? `${usageQuery.data.totals.totalTokens.toLocaleString()} total tokens used`
              : 'Token telemetry synced with backend'}
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-seq-muted">Active Projects</span>
            <FolderKanban className="h-4 w-4 text-seq-indigo" />
          </div>
          <p className="mt-2 text-2xl font-bold text-seq-text">
            {projectsQuery.isLoading ? '—' : (projectsQuery.data?.length ?? 0)}
          </p>
          <Link
            to="/projects"
            className="inline-flex items-center gap-1 text-xs text-seq-accent hover:underline mt-1.5"
          >
            <span>Manage workspaces</span>
            <ArrowUpRight className="h-3 w-3" />
          </Link>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-seq-muted">AI Brain Plans</span>
            <BrainCircuit className="h-4 w-4 text-seq-warning" />
          </div>
          <div className="mt-2 flex items-center gap-2">
            <span className="text-2xl font-bold text-seq-text">
              {plansQuery.isLoading ? '—' : (plansQuery.data?.length ?? 0)}
            </span>
            {pendingApprovalsCount > 0 && (
              <Badge variant="warning">{pendingApprovalsCount} awaiting approval</Badge>
            )}
          </div>
          <Link
            to="/brain"
            className="inline-flex items-center gap-1 text-xs text-seq-accent hover:underline mt-1.5"
          >
            <span>Inspect task orchestration</span>
            <ArrowUpRight className="h-3 w-3" />
          </Link>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-seq-muted">Persistent Memories</span>
            <Database className="h-4 w-4 text-seq-success" />
          </div>
          <p className="mt-2 text-2xl font-bold text-seq-text">
            {memoryQuery.isLoading ? '—' : (memoryQuery.data?.pagination.total ?? 0)}
          </p>
          <Link
            to="/memory"
            className="inline-flex items-center gap-1 text-xs text-seq-accent hover:underline mt-1.5"
          >
            <span>Browse knowledge store</span>
            <ArrowUpRight className="h-3 w-3" />
          </Link>
        </Card>
      </div>

      {/* Quick Launch Workspaces */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader
            title="Engineering & Creation Studios"
            subtitle="Direct access to software analysis, sandboxes, and repository workflows"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link
              to="/studios/website"
              className="rounded-xl border border-seq-border bg-seq-canvas/70 p-3.5 hover:border-seq-accent/50 transition-colors"
            >
              <p className="text-sm font-semibold text-seq-text">Website Creation Studio</p>
              <p className="text-xs text-seq-muted mt-1">
                Scaffold web projects and orchestrate code proposals via AI Brain.
              </p>
            </Link>

            <Link
              to="/studios/mobile"
              className="rounded-xl border border-seq-border bg-seq-canvas/70 p-3.5 hover:border-seq-accent/50 transition-colors"
            >
              <p className="text-sm font-semibold text-seq-text">Mobile App Studio</p>
              <p className="text-xs text-seq-muted mt-1">
                Initialize cross-platform mobile architectures and run syntax checks.
              </p>
            </Link>

            <Link
              to="/swe"
              className="rounded-xl border border-seq-border bg-seq-canvas/70 p-3.5 hover:border-seq-accent/50 transition-colors flex items-start gap-2.5"
            >
              <Code2 className="h-4 w-4 text-seq-accent shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-seq-text">Software Engineering</p>
                <p className="text-xs text-seq-muted mt-0.5">
                  Static security analysis, code diffs & isolated sandbox tests.
                </p>
              </div>
            </Link>

            <Link
              to="/github"
              className="rounded-xl border border-seq-border bg-seq-canvas/70 p-3.5 hover:border-seq-accent/50 transition-colors flex items-start gap-2.5"
            >
              <GitBranch className="h-4 w-4 text-seq-indigo shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-seq-text">GitHub Centre</p>
                <p className="text-xs text-seq-muted mt-0.5">
                  Encrypted token sync, branch creation & pull request management.
                </p>
              </div>
            </Link>
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Ecosystem & Governance"
            subtitle="Verified technology discovery and Owner-controlled platform systems"
          />
          <div className="space-y-2.5">
            <Link
              to="/tech-discovery"
              className="flex items-center justify-between rounded-xl border border-seq-border bg-seq-canvas/70 px-4 py-3 hover:border-seq-accent/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Compass className="h-4 w-4 text-seq-accent" />
                <div>
                  <p className="text-sm font-medium text-seq-text">Technology Discovery Centre</p>
                  <p className="text-xs text-seq-muted">
                    Compare AI models, frameworks, and verified license compatibility
                  </p>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 text-seq-muted" />
            </Link>

            {isAdminOrOwner && (
              <Link
                to="/self-dev"
                className="flex items-center justify-between rounded-xl border border-seq-border bg-seq-canvas/70 px-4 py-3 hover:border-seq-warning/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Wrench className="h-4 w-4 text-seq-warning" />
                  <div>
                    <p className="text-sm font-medium text-seq-text">
                      Controlled Self-Development
                    </p>
                    <p className="text-xs text-seq-muted">
                      Inspect proposals, verify sandbox diffs & execute Owner-approved changes
                    </p>
                  </div>
                </div>
                <Badge variant="warning">Owner Gate</Badge>
              </Link>
            )}

            {isOwner && (
              <Link
                to="/monitoring"
                className="flex items-center justify-between rounded-xl border border-seq-border bg-seq-canvas/70 px-4 py-3 hover:border-seq-accent/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Activity className="h-4 w-4 text-seq-success" />
                  <div>
                    <p className="text-sm font-medium text-seq-text">
                      System Monitoring Command Centre
                    </p>
                    <p className="text-xs text-seq-muted">
                      Live database latency, HTTP metrics, AI usage & security telemetry
                    </p>
                  </div>
                </div>
                <Badge variant="accent">OWNER</Badge>
              </Link>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};
