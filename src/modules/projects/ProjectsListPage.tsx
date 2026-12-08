import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  FolderKanban,
  Plus,
  Search,
  FileCode2,
  CheckSquare,
  GitBranch,
  ArrowUpRight,
  CheckCircle2,
} from 'lucide-react';
import { PageHeader } from '@/components/layout';
import {
  Badge,
  type BadgeVariant,
  Button,
  Card,
  EmptyState,
  Input,
  Select,
  Spinner,
} from '@/components/ui';
import { ApiErrorAlert } from '@/components/feedback/ApiErrorAlert';
import { projectsApi, type CreateProjectRequest } from '@/api/endpoints/projects.api';
import { normalizeApiError, type ApiClientError } from '@/api/apiError';
import { useUIStore } from '@/store/ui.store';
import type { ProjectStatus } from '@/types/projects.types';
import { CreateProjectModal } from './CreateProjectModal';

const statusBadgeMap: Record<ProjectStatus, BadgeVariant> = {
  PLANNING: 'indigo',
  ACTIVE: 'success',
  PAUSED: 'warning',
  COMPLETED: 'accent',
  ARCHIVED: 'neutral',
};

export const ProjectsListPage: React.FC = () => {
  const queryClient = useQueryClient();
  const activeProjectId = useUIStore((s) => s.activeProjectId);
  const setActiveProjectId = useUIStore((s) => s.setActiveProjectId);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [projectError, setProjectError] = useState<ApiClientError | null>(null);

  const projectsQuery = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectsApi.list(),
  });

  const createMutation = useMutation({
    mutationFn: (payload: CreateProjectRequest) => projectsApi.create(payload),
    onSuccess: (created) => {
      setProjectError(null);
      setCreateOpen(false);
      setActiveProjectId(created.id);
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
    onError: (err) => {
      setProjectError(normalizeApiError(err));
    },
  });

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (projectsQuery.data ?? []).filter((project) => {
      if (statusFilter && project.status !== statusFilter) return false;
      if (!q) return true;
      return (
        project.name.toLowerCase().includes(q) ||
        (project.description ?? '').toLowerCase().includes(q) ||
        project.techStack.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [projectsQuery.data, search, statusFilter]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Projects Workspace"
        description="Manage versioned files, development tasks, static analysis, and sandbox test suites per project."
        badge={
          <Badge variant="indigo">
            <FolderKanban className="h-3 w-3" />
            <span>{projectsQuery.data?.length ?? 0} Projects</span>
          </Badge>
        }
        actions={
          <Button onClick={() => setCreateOpen(true)} leftIcon={<Plus className="h-4 w-4" />}>
            New Project
          </Button>
        }
      />

      <ApiErrorAlert error={projectError} />

      <Card>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-8">
            <Input
              label="Filter Projects"
              placeholder="Search by project name, description, or tech stack..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              leftAddon={<Search className="h-4 w-4" />}
            />
          </div>
          <div className="md:col-span-4">
            <Select
              label="Lifecycle Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={[
                { value: '', label: 'All Statuses' },
                { value: 'PLANNING', label: 'PLANNING' },
                { value: 'ACTIVE', label: 'ACTIVE' },
                { value: 'PAUSED', label: 'PAUSED' },
                { value: 'COMPLETED', label: 'COMPLETED' },
                { value: 'ARCHIVED', label: 'ARCHIVED' },
              ]}
            />
          </div>
        </div>
      </Card>

      {projectsQuery.isLoading ? (
        <Card className="p-8 flex justify-center">
          <Spinner label="Loading projects..." />
        </Card>
      ) : filteredProjects.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="h-5 w-5" />}
          title="No Matching Projects"
          description="Create a project workspace to store versioned source files, track tasks, and run Software Engineering sandbox checks."
          action={
            <Button onClick={() => setCreateOpen(true)} leftIcon={<Plus className="h-4 w-4" />}>
              Create First Project
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredProjects.map((project) => {
            const isSelected = project.id === activeProjectId;
            return (
              <Card key={project.id} className="flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link
                        to={`/projects/${project.id}`}
                        className="text-base font-semibold text-seq-text hover:text-seq-accent transition-colors line-clamp-1"
                      >
                        {project.name}
                      </Link>
                      <p className="text-[11px] text-seq-muted mt-0.5">/{project.slug}</p>
                    </div>
                    <Badge variant={statusBadgeMap[project.status]}>{project.status}</Badge>
                  </div>

                  {project.description && (
                    <p className="text-xs text-seq-muted line-clamp-2 leading-relaxed">
                      {project.description}
                    </p>
                  )}

                  {project.techStack.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {project.techStack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded bg-seq-elevated px-2 py-0.5 text-[11px] text-seq-text"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-seq-border space-y-3">
                  <div className="flex flex-wrap items-center gap-3 text-xs text-seq-muted">
                    <span className="inline-flex items-center gap-1">
                      <FileCode2 className="h-3.5 w-3.5 text-seq-accent" />
                      <span>{project._count?.files ?? 0} files</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <CheckSquare className="h-3.5 w-3.5 text-seq-indigo" />
                      <span>{project._count?.tasks ?? 0} tasks</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <GitBranch className="h-3.5 w-3.5" />
                      <span>{project.defaultBranch}</span>
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <Button
                      size="sm"
                      variant={isSelected ? 'secondary' : 'outline'}
                      onClick={() => setActiveProjectId(project.id)}
                      leftIcon={isSelected ? <CheckCircle2 className="h-3.5 w-3.5" /> : undefined}
                    >
                      {isSelected ? 'Active Context' : 'Set Active'}
                    </Button>

                    <Link to={`/projects/${project.id}`}>
                      <Button size="sm" rightIcon={<ArrowUpRight className="h-3.5 w-3.5" />}>
                        Open
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <CreateProjectModal
        open={createOpen}
        isSubmitting={createMutation.isPending}
        onClose={() => setCreateOpen(false)}
        onCreate={async (payload) => {
          await createMutation.mutateAsync(payload);
        }}
      />
    </div>
  );
};
