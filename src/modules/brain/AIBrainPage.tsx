import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BrainCircuit } from 'lucide-react';
import { PageHeader } from '@/components/layout';
import { Badge, Card, Spinner } from '@/components/ui';
import { ApiErrorAlert } from '@/components/feedback/ApiErrorAlert';
import { OwnerApprovalBadge } from '@/components/feedback/OwnerApprovalBadge';
import { ProviderUnconfiguredBanner } from '@/components/feedback/ProviderUnconfiguredBanner';
import { aiBrainApi } from '@/api/endpoints/aiBrain.api';
import { aiEngineApi } from '@/api/endpoints/aiEngine.api';
import { projectsApi } from '@/api/endpoints/projects.api';
import { normalizeApiError, type ApiClientError } from '@/api/apiError';
import { useUIStore } from '@/store/ui.store';
import { cn } from '@/utils/cn';
import type { BrainTaskRecord } from '@/types/brain.types';
import { PlanCreatorCard, type CreatePlanFormValues } from './PlanCreatorCard';
import { PlanDetailPanel } from './PlanDetailPanel';
import { TaskApprovalModal } from './TaskApprovalModal';

export const AIBrainPage: React.FC = () => {
  const queryClient = useQueryClient();
  const activeProjectId = useUIStore((s) => s.activeProjectId);

  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [taskToApprove, setTaskToApprove] = useState<BrainTaskRecord | null>(null);
  const [brainError, setBrainError] = useState<ApiClientError | null>(null);

  const providerStatusQuery = useQuery({
    queryKey: ['ai', 'providers', 'status'],
    queryFn: () => aiEngineApi.getProvidersStatus(),
  });

  const projectsQuery = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectsApi.list(),
  });

  const plansQuery = useQuery({
    queryKey: ['brain', 'plans'],
    queryFn: () => aiBrainApi.listPlans(),
  });

  const resolvedPlanId = selectedPlanId ?? plansQuery.data?.[0]?.id ?? null;

  const planDetailQuery = useQuery({
    queryKey: ['brain', 'plans', resolvedPlanId],
    queryFn: () => aiBrainApi.getPlan(resolvedPlanId!),
    enabled: Boolean(resolvedPlanId),
  });

  const geminiProvider = providerStatusQuery.data?.providers.find((p) => p.name === 'gemini');
  const geminiConfigured = geminiProvider?.configured ?? true;

  const createPlanMutation = useMutation({
    mutationFn: (values: CreatePlanFormValues) =>
      aiBrainApi.createPlan({
        goal: values.goal,
        projectId: values.projectId || undefined,
        autoExecuteSafeSteps: values.autoExecuteSafeSteps,
      }),
    onSuccess: (createdPlan) => {
      setBrainError(null);
      setSelectedPlanId(createdPlan.id);
      queryClient.invalidateQueries({ queryKey: ['brain', 'plans'] });
      queryClient.invalidateQueries({ queryKey: ['brain', 'plans', createdPlan.id] });
    },
    onError: (err) => {
      setBrainError(normalizeApiError(err));
    },
  });

  const executePlanMutation = useMutation({
    mutationFn: (planId: string) => aiBrainApi.executePlan(planId),
    onSuccess: (updatedPlan) => {
      setBrainError(null);
      queryClient.invalidateQueries({ queryKey: ['brain', 'plans'] });
      queryClient.invalidateQueries({ queryKey: ['brain', 'plans', updatedPlan.id] });
    },
    onError: (err) => {
      setBrainError(normalizeApiError(err));
    },
  });

  const approveTaskMutation = useMutation({
    mutationFn: (params: { taskId: string; approved: boolean; notes?: string }) =>
      aiBrainApi.approveTask(params.taskId, {
        approved: params.approved,
        notes: params.notes,
      }),
    onSuccess: () => {
      setBrainError(null);
      setTaskToApprove(null);
      queryClient.invalidateQueries({ queryKey: ['brain', 'plans'] });
      if (resolvedPlanId) {
        queryClient.invalidateQueries({ queryKey: ['brain', 'plans', resolvedPlanId] });
      }
    },
    onError: (err) => {
      setBrainError(normalizeApiError(err));
    },
  });

  const plans = plansQuery.data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Brain & Autonomous Task Orchestration"
        description="Goal decomposition, dependency tracking, and mandatory human-in-the-loop approval gates."
        badge={
          <Badge variant="indigo">
            <BrainCircuit className="h-3 w-3" />
            <span>Governed Orchestrator</span>
          </Badge>
        }
      />

      {providerStatusQuery.isSuccess && !geminiConfigured && (
        <ProviderUnconfiguredBanner
          providerName="Gemini AI Brain Engine"
          requiredEnvKey="GEMINI_API_KEY"
        />
      )}

      <ApiErrorAlert error={brainError} />

      <PlanCreatorCard
        projects={projectsQuery.data ?? []}
        defaultProjectId={activeProjectId ?? ''}
        isSubmitting={createPlanMutation.isPending}
        onSubmitPlan={async (vals) => {
          await createPlanMutation.mutateAsync(vals);
        }}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Plans List Sidebar */}
        <Card className="lg:col-span-4 space-y-3">
          <div className="flex items-center justify-between border-b border-seq-border pb-3">
            <h3 className="text-sm font-semibold text-seq-text">Execution Plans</h3>
            <Badge variant="neutral">{plans.length}</Badge>
          </div>

          {plansQuery.isLoading ? (
            <Spinner size="sm" label="Loading plans..." />
          ) : plans.length === 0 ? (
            <p className="text-xs text-seq-muted py-4 text-center">
              No execution plans yet. Synthesize a goal above to begin.
            </p>
          ) : (
            <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
              {plans.map((plan) => {
                const active = plan.id === resolvedPlanId;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setSelectedPlanId(plan.id)}
                    className={cn(
                      'w-full text-left rounded-xl border p-3 transition-colors space-y-2',
                      active
                        ? 'border-seq-accent/50 bg-seq-accent/10'
                        : 'border-seq-border bg-seq-canvas/70 hover:bg-seq-elevated/70'
                    )}
                  >
                    <p className="text-xs font-semibold text-seq-text line-clamp-2">{plan.goal}</p>
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <OwnerApprovalBadge status={plan.status} />
                      <span className="text-[11px] text-seq-muted">
                        {plan.tasks.length} step{plan.tasks.length === 1 ? '' : 's'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </Card>

        {/* Active Plan Task Graph & Approval Controls */}
        <div className="lg:col-span-8">
          {planDetailQuery.isLoading && resolvedPlanId ? (
            <Card className="p-8 flex justify-center">
              <Spinner label="Loading task orchestration graph..." />
            </Card>
          ) : (
            <PlanDetailPanel
              plan={planDetailQuery.data ?? plans.find((p) => p.id === resolvedPlanId) ?? null}
              isExecuting={executePlanMutation.isPending}
              onExecutePlan={(planId) => executePlanMutation.mutate(planId)}
              onOpenApprovalModal={(task) => setTaskToApprove(task)}
            />
          )}
        </div>
      </div>

      <TaskApprovalModal
        task={taskToApprove}
        isSubmitting={approveTaskMutation.isPending}
        onClose={() => setTaskToApprove(null)}
        onDecision={(taskId, approved, notes) =>
          approveTaskMutation.mutate({ taskId, approved, notes })
        }
      />
    </div>
  );
};
