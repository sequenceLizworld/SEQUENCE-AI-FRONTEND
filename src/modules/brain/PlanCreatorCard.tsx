import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { BrainCircuit, Sparkles } from 'lucide-react';
import { Button, Card, CardHeader, Select, Textarea } from '@/components/ui';
import type { ProjectSummary } from '@/types/projects.types';

const createPlanFormSchema = z.object({
  goal: z
    .string()
    .min(10, 'Describe your engineering or system goal in at least 10 characters')
    .max(4000, 'Goal description cannot exceed 4,000 characters'),
  projectId: z.string().optional(),
  autoExecuteSafeSteps: z.boolean(),
});

export type CreatePlanFormValues = z.infer<typeof createPlanFormSchema>;

export interface PlanCreatorCardProps {
  projects: ProjectSummary[];
  defaultProjectId?: string;
  isSubmitting: boolean;
  onSubmitPlan: (values: CreatePlanFormValues) => Promise<void>;
}

export const PlanCreatorCard: React.FC<PlanCreatorCardProps> = ({
  projects,
  defaultProjectId = '',
  isSubmitting,
  onSubmitPlan,
}) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreatePlanFormValues>({
    resolver: zodResolver(createPlanFormSchema),
    defaultValues: {
      goal: '',
      projectId: defaultProjectId,
      autoExecuteSafeSteps: false,
    },
  });

  const handleFormSubmit = async (values: CreatePlanFormValues) => {
    await onSubmitPlan(values);
    reset({
      goal: '',
      projectId: values.projectId,
      autoExecuteSafeSteps: values.autoExecuteSafeSteps,
    });
  };

  return (
    <Card>
      <CardHeader
        title="Synthesize Execution Plan"
        subtitle="Decompose a complex goal into audited, dependency-ordered AI Brain tasks"
        action={<BrainCircuit className="h-5 w-5 text-seq-accent" />}
      />

      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4" noValidate>
        <Textarea
          label="Objective / Engineering Goal"
          rows={3}
          placeholder="Example: Audit our REST API authentication flow, generate a security hardening proposal, and prepare sandbox verification tests."
          error={errors.goal?.message}
          {...register('goal')}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <Select
            label="Target Project Context (Optional)"
            options={[
              { value: '', label: 'Global / No Specific Project' },
              ...projects.map((p) => ({ value: p.id, label: p.name })),
            ]}
            {...register('projectId')}
          />

          <label className="flex items-start gap-2.5 rounded-lg border border-seq-border bg-seq-canvas/80 px-3 py-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4 rounded border-seq-border bg-seq-canvas text-seq-accent focus:ring-seq-accent"
              {...register('autoExecuteSafeSteps')}
            />
            <span className="text-xs text-seq-text leading-snug">
              Auto-execute low-risk read/analysis steps immediately (sensitive steps still pause for
              Owner approval)
            </span>
          </label>
        </div>

        <div className="flex justify-end">
          <Button
            type="submit"
            isLoading={isSubmitting}
            leftIcon={<Sparkles className="h-4 w-4" />}
          >
            Generate Task Plan
          </Button>
        </div>
      </form>
    </Card>
  );
};
