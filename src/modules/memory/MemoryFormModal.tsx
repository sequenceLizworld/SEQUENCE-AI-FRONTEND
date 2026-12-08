import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, Input, Modal, Select, Textarea } from '@/components/ui';
import type { MemoryCategory, MemoryRecord } from '@/types/memory.types';
import type { ProjectSummary } from '@/types/projects.types';

export const MEMORY_CATEGORY_OPTIONS: Array<{ value: MemoryCategory; label: string }> = [
  { value: 'ARCHITECTURE_DECISION', label: 'Architecture Decision' },
  { value: 'PROJECT_CONTEXT', label: 'Project Context' },
  { value: 'TECHNICAL_PATTERN', label: 'Technical Pattern' },
  { value: 'SYSTEM_RULE', label: 'System Rule' },
  { value: 'USER_PREFERENCE', label: 'User Preference' },
  { value: 'FACT', label: 'Verified Fact' },
];

const memoryFormSchema = z.object({
  category: z.enum([
    'SYSTEM_RULE',
    'ARCHITECTURE_DECISION',
    'USER_PREFERENCE',
    'PROJECT_CONTEXT',
    'TECHNICAL_PATTERN',
    'FACT',
  ]),
  projectId: z.string().optional(),
  title: z.string().min(3, 'Title must be at least 3 characters').max(200),
  content: z.string().min(5, 'Memory content must be at least 5 characters').max(20000),
  tagsInput: z.string().optional(),
  importance: z.coerce.number().int().min(1, 'Min 1').max(10, 'Max 10'),
  isPinned: z.boolean(),
  retentionDaysInput: z.string().optional(),
});

type MemoryFormValues = z.infer<typeof memoryFormSchema>;

export interface NormalizedMemoryPayload {
  category: MemoryCategory;
  projectId?: string;
  title: string;
  content: string;
  tags: string[];
  importance: number;
  isPinned: boolean;
  retentionDays?: number | null;
}

export interface MemoryFormModalProps {
  open: boolean;
  editingMemory: MemoryRecord | null;
  projects: ProjectSummary[];
  defaultProjectId?: string;
  isSubmitting: boolean;
  onClose: () => void;
  onSave: (payload: NormalizedMemoryPayload, editingId?: string) => Promise<void>;
}

export const MemoryFormModal: React.FC<MemoryFormModalProps> = ({
  open,
  editingMemory,
  projects,
  defaultProjectId = '',
  isSubmitting,
  onClose,
  onSave,
}) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<MemoryFormValues>({
    resolver: zodResolver(memoryFormSchema),
    defaultValues: {
      category: 'ARCHITECTURE_DECISION',
      projectId: defaultProjectId,
      title: '',
      content: '',
      tagsInput: '',
      importance: 7,
      isPinned: false,
      retentionDaysInput: '',
    },
  });

  useEffect(() => {
    if (!open) return;
    if (editingMemory) {
      reset({
        category: editingMemory.category,
        projectId: editingMemory.projectId ?? '',
        title: editingMemory.title,
        content: editingMemory.content,
        tagsInput: editingMemory.tags.join(', '),
        importance: editingMemory.importance,
        isPinned: editingMemory.isPinned,
        retentionDaysInput: editingMemory.expiresAt ? '30' : '',
      });
    } else {
      reset({
        category: 'ARCHITECTURE_DECISION',
        projectId: defaultProjectId,
        title: '',
        content: '',
        tagsInput: '',
        importance: 7,
        isPinned: false,
        retentionDaysInput: '',
      });
    }
  }, [open, editingMemory, defaultProjectId, reset]);

  const onSubmit = async (values: MemoryFormValues) => {
    const tags = (values.tagsInput ?? '')
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const parsedRetention = values.retentionDaysInput?.trim()
      ? Number.parseInt(values.retentionDaysInput.trim(), 10)
      : undefined;

    const retentionDays =
      parsedRetention && Number.isFinite(parsedRetention) && parsedRetention > 0
        ? parsedRetention
        : editingMemory
          ? null
          : undefined;

    await onSave(
      {
        category: values.category,
        projectId: values.projectId || undefined,
        title: values.title.trim(),
        content: values.content.trim(),
        tags,
        importance: values.importance,
        isPinned: values.isPinned,
        retentionDays,
      },
      editingMemory?.id
    );
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingMemory ? 'Edit Persistent Memory' : 'Store Persistent Memory'}
      subtitle="Persisted in PostgreSQL and selectively injected into AI Chat and AI Brain context"
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="seq-memory-form" isLoading={isSubmitting}>
            {editingMemory ? 'Save Changes' : 'Create Memory'}
          </Button>
        </>
      }
    >
      <form id="seq-memory-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Memory Category"
            disabled={Boolean(editingMemory)}
            options={MEMORY_CATEGORY_OPTIONS}
            error={errors.category?.message}
            {...register('category')}
          />

          <Select
            label="Project Scope (Optional)"
            disabled={Boolean(editingMemory)}
            options={[
              { value: '', label: 'Global User Memory' },
              ...projects.map((p) => ({ value: p.id, label: p.name })),
            ]}
            {...register('projectId')}
          />
        </div>

        <Input
          label="Title"
          placeholder="e.g., JWT Single-Flight Refresh Rotation Policy"
          error={errors.title?.message}
          {...register('title')}
        />

        <Textarea
          label="Memory Content"
          rows={5}
          placeholder="Record architectural decisions, project constraints, verified facts, or user preferences..."
          error={errors.content?.message}
          {...register('content')}
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            label="Tags (Comma-separated)"
            placeholder="auth, security, prisma"
            {...register('tagsInput')}
          />

          <Input
            label="Importance (1–10)"
            type="number"
            min={1}
            max={10}
            error={errors.importance?.message}
            {...register('importance')}
          />

          <Input
            label="Retention Days (Optional)"
            type="number"
            min={1}
            max={3650}
            placeholder="Permanent if blank"
            {...register('retentionDaysInput')}
          />
        </div>

        <label className="flex items-center gap-2.5 rounded-lg border border-seq-border bg-seq-canvas/80 px-3 py-2.5 cursor-pointer select-none">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-seq-border bg-seq-canvas text-seq-accent focus:ring-seq-accent"
            {...register('isPinned')}
          />
          <span className="text-xs text-seq-text">
            Pin this memory so it is prioritized in AI context retrieval
          </span>
        </label>
      </form>
    </Modal>
  );
};
