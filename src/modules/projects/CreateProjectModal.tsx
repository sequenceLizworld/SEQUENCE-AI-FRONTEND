import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, Input, Modal, Textarea } from '@/components/ui';
import type { CreateProjectRequest } from '@/api/endpoints/projects.api';

const createProjectSchema = z.object({
  name: z.string().min(2, 'Project name must be at least 2 characters').max(120),
  description: z.string().max(2000).optional(),
  techStackInput: z.string().optional(),
  repositoryUrl: z
    .string()
    .trim()
    .refine((val) => !val || /^https?:\/\/.+/.test(val), 'Enter a valid http(s) repository URL')
    .optional(),
  defaultBranch: z.string().min(1).max(100).default('main'),
});

type CreateProjectFormValues = z.infer<typeof createProjectSchema>;

export interface CreateProjectModalProps {
  open: boolean;
  isSubmitting: boolean;
  defaultTechStack?: string[];
  projectCategory?: 'GENERAL' | 'WEBSITE' | 'MOBILE_APP';
  onClose: () => void;
  onCreate: (payload: CreateProjectRequest) => Promise<void>;
}

export const CreateProjectModal: React.FC<CreateProjectModalProps> = ({
  open,
  isSubmitting,
  defaultTechStack = [],
  projectCategory = 'GENERAL',
  onClose,
  onCreate,
}) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateProjectFormValues>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: {
      name: '',
      description: '',
      techStackInput: defaultTechStack.join(', '),
      repositoryUrl: '',
      defaultBranch: 'main',
    },
  });

  useEffect(() => {
    if (!open) return;
    reset({
      name: '',
      description: '',
      techStackInput: defaultTechStack.join(', '),
      repositoryUrl: '',
      defaultBranch: 'main',
    });
  }, [open, defaultTechStack, reset]);

  const onSubmit = async (values: CreateProjectFormValues) => {
    const techStack = (values.techStackInput ?? '')
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    await onCreate({
      name: values.name.trim(),
      description: values.description?.trim() || undefined,
      techStack,
      repositoryUrl: values.repositoryUrl?.trim() || undefined,
      defaultBranch: values.defaultBranch.trim() || 'main',
      metadata: {
        workspaceCategory: projectCategory,
      },
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Create Project Workspace"
      subtitle="Registers a PostgreSQL-backed project with file versioning, task tracking, and SWE sandbox support"
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="seq-create-project-form" isLoading={isSubmitting}>
            Create Project
          </Button>
        </>
      }
    >
      <form
        id="seq-create-project-form"
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4"
        noValidate
      >
        <Input
          label="Project Name"
          placeholder="e.g., Sequence Customer Portal"
          error={errors.name?.message}
          {...register('name')}
        />

        <Textarea
          label="Architecture & Scope Description"
          rows={3}
          placeholder="Describe goals, target users, and system constraints..."
          error={errors.description?.message}
          {...register('description')}
        />

        <Input
          label="Technology Stack (Comma-separated)"
          placeholder="React, TypeScript, Node.js, PostgreSQL"
          error={errors.techStackInput?.message}
          {...register('techStackInput')}
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <Input
              label="GitHub Repository URL (Optional)"
              placeholder="https://github.com/org/repo"
              error={errors.repositoryUrl?.message}
              {...register('repositoryUrl')}
            />
          </div>

          <Input
            label="Default Branch"
            placeholder="main"
            error={errors.defaultBranch?.message}
            {...register('defaultBranch')}
          />
        </div>
      </form>
    </Modal>
  );
};
