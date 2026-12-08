import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Code2, ShieldAlert, GitPullRequest, Terminal } from 'lucide-react';
import { PageHeader } from '@/components/layout';
import { Badge, Card, EmptyState, Select, Spinner, Tabs } from '@/components/ui';
import { ApiErrorAlert } from '@/components/feedback/ApiErrorAlert';
import { projectsApi } from '@/api/endpoints/projects.api';
import { sweApi } from '@/api/endpoints/swe.api';
import { normalizeApiError, type ApiClientError } from '@/api/apiError';
import { useUIStore } from '@/store/ui.store';
import type { StaticAnalysisReport } from '@/types/swe.types';
import { StaticAnalysisPanel } from './StaticAnalysisPanel';
import { CodeProposalsPanel, type ProposeChangeInput } from './CodeProposalsPanel';
import { SandboxRunnerPanel } from './SandboxRunnerPanel';

export const SWEWorkspacePage: React.FC = () => {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeProjectId = useUIStore((s) => s.activeProjectId);
  const setActiveProjectId = useUIStore((s) => s.setActiveProjectId);

  const [activeTab, setActiveTab] = useState<'analyze' | 'proposals' | 'sandbox'>('analyze');
  const [latestAnalysisReport, setLatestAnalysisReport] =
    useState<StaticAnalysisReport | null>(null);
  const [reviewingChangeId, setReviewingChangeId] = useState<string | null>(null);
  const [sweError, setSweError] = useState<ApiClientError | null>(null);

  const projectsQuery = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectsApi.list(),
  });

  const projects = projectsQuery.data ?? [];
  const queryProjectId = searchParams.get('projectId');
  const selectedProjectId =
    queryProjectId || activeProjectId || (projects.length > 0 ? projects[0].id : '');

  const projectDetailQuery = useQuery({
    queryKey: ['projects', selectedProjectId],
    queryFn: () => projectsApi.getById(selectedProjectId),
    enabled: Boolean(selectedProjectId),
  });

  const changesQuery = useQuery({
    queryKey: ['swe', selectedProjectId, 'changes'],
    queryFn: () => sweApi.listChanges(selectedProjectId),
    enabled: Boolean(selectedProjectId),
  });

  const testResultsQuery = useQuery({
    queryKey: ['swe', selectedProjectId, 'test-results'],
    queryFn: () => sweApi.listTestResults(selectedProjectId),
    enabled: Boolean(selectedProjectId),
  });

  const analyzeMutation = useMutation({
    mutationFn: () => sweApi.analyzeProject(selectedProjectId),
    onSuccess: (report) => {
      setSweError(null);
      setLatestAnalysisReport(report);
    },
    onError: (err) => setSweError(normalizeApiError(err)),
  });

  const proposeMutation = useMutation({
    mutationFn: (payload: ProposeChangeInput) =>
      sweApi.proposeChanges(selectedProjectId, payload),
    onSuccess: () => {
      setSweError(null);
      queryClient.invalidateQueries({ queryKey: ['swe', selectedProjectId, 'changes'] });
      queryClient.invalidateQueries({ queryKey: ['projects', selectedProjectId] });
    },
    onError: (err) => setSweError(normalizeApiError(err)),
  });

  const reviewMutation = useMutation({
    mutationFn: (params: { changeId: string; approved: boolean; applyImmediately: boolean }) =>
      sweApi.reviewChange(selectedProjectId, params.changeId, {
        approved: params.approved,
        applyImmediately: params.applyImmediately,
      }),
    onMutate: (params) => setReviewingChangeId(params.changeId),
    onSuccess: () => {
      setSweError(null);
      queryClient.invalidateQueries({ queryKey: ['swe', selectedProjectId, 'changes'] });
      queryClient.invalidateQueries({ queryKey: ['projects', selectedProjectId] });
    },
    onError: (err) => setSweError(normalizeApiError(err)),
    onSettled: () => setReviewingChangeId(null),
  });

  const runTestsMutation = useMutation({
    mutationFn: (payload: {
      suiteName: string;
      runner: 'node-check' | 'python-syntax';
      entryFile: string;
    }) => sweApi.runTests(selectedProjectId, payload),
    onSuccess: () => {
      setSweError(null);
      queryClient.invalidateQueries({ queryKey: ['swe', selectedProjectId, 'test-results'] });
    },
    onError: (err) => setSweError(normalizeApiError(err)),
  });

  const handleProjectSelect = (newId: string) => {
    setActiveProjectId(newId || null);
    setLatestAnalysisReport(null);
    setSweError(null);
    if (newId) {
      setSearchParams({ projectId: newId });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Software Engineering Workspace"
        description="Static code security scanning, Owner-governed diff proposals, and isolated sandbox verification."
        badge={
          <Badge variant="accent">
            <Code2 className="h-3 w-3" />
            <span>Governed SWE Engine</span>
          </Badge>
        }
      />

      <ApiErrorAlert error={sweError} />

      <Card>
        <div className="max-w-md">
          <Select
            label="Active Engineering Project"
            value={selectedProjectId}
            onChange={(e) => handleProjectSelect(e.target.value)}
            options={
              projects.length > 0
                ? projects.map((p) => ({ value: p.id, label: `${p.name} (${p.status})` }))
                : [{ value: '', label: 'No projects available — create one first' }]
            }
          />
        </div>
      </Card>

      {projectsQuery.isLoading ? (
        <Card className="p-8 flex justify-center">
          <Spinner label="Loading engineering projects..." />
        </Card>
      ) : !selectedProjectId ? (
        <EmptyState
          icon={<Code2 className="h-5 w-5" />}
          title="No Project Selected"
          description="Create a project in the Projects Workspace first to run static analysis, propose code changes, and execute sandbox verification."
        />
      ) : (
        <>
          <Tabs
            activeId={activeTab}
            onChange={(id) => setActiveTab(id as 'analyze' | 'proposals' | 'sandbox')}
            items={[
              {
                id: 'analyze',
                label: 'Static Analysis',
                icon: <ShieldAlert className="h-4 w-4" />,
              },
              {
                id: 'proposals',
                label: 'Code Proposals',
                badge: changesQuery.data?.length ?? 0,
                icon: <GitPullRequest className="h-4 w-4" />,
              },
              {
                id: 'sandbox',
                label: 'Sandbox Runner',
                badge: testResultsQuery.data?.length ?? 0,
                icon: <Terminal className="h-4 w-4" />,
              },
            ]}
          />

          {activeTab === 'analyze' && (
            <StaticAnalysisPanel
              report={latestAnalysisReport}
              isRunning={analyzeMutation.isPending}
              hasProjectFiles={(projectDetailQuery.data?.files.length ?? 0) > 0}
              onRunAnalysis={() => analyzeMutation.mutate()}
            />
          )}

          {activeTab === 'proposals' && (
            <CodeProposalsPanel
              changes={changesQuery.data ?? []}
              isProposing={proposeMutation.isPending}
              isReviewingId={reviewingChangeId}
              onProposeChange={async (payload) => {
                await proposeMutation.mutateAsync(payload);
              }}
              onReviewChange={(changeId, approved, applyImmediately) =>
                reviewMutation.mutate({ changeId, approved, applyImmediately })
              }
            />
          )}

          {activeTab === 'sandbox' && (
            <SandboxRunnerPanel
              files={projectDetailQuery.data?.files ?? []}
              testResults={testResultsQuery.data ?? []}
              isRunning={runTestsMutation.isPending}
              onRunTests={async (payload) => {
                await runTestsMutation.mutateAsync(payload);
              }}
            />
          )}
        </>
      )}
    </div>
  );
};
