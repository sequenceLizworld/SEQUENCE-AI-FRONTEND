import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  FileCode2,
  CheckSquare,
  History,
  Plus,
  Trash2,
  Code2,
  Save,
} from 'lucide-react';
import { PageHeader } from '@/components/layout';
import {
  Badge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  Input,
  Modal,
  Select,
  Spinner,
  Tabs,
  Textarea,
} from '@/components/ui';
import { OwnerApprovalBadge } from '@/components/feedback/OwnerApprovalBadge';
import { ApiErrorAlert } from '@/components/feedback/ApiErrorAlert';
import { projectsApi } from '@/api/endpoints/projects.api';
import { normalizeApiError, type ApiClientError } from '@/api/apiError';
import type { TaskStatus } from '@/types/brain.types';
import type { ProjectStatus } from '@/types/projects.types';

export const ProjectDetailPage: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState<'files' | 'tasks' | 'activity'>('files');
  const [fileModalOpen, setFileModalOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [filePath, setFilePath] = useState('');
  const [fileLanguage, setFileLanguage] = useState('typescript');
  const [fileContent, setFileContent] = useState('');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [taskPriority, setTaskPriority] = useState('2');
  const [detailError, setDetailError] = useState<ApiClientError | null>(null);

  const projectQuery = useQuery({
    queryKey: ['projects', projectId],
    queryFn: () => projectsApi.getById(projectId!),
    enabled: Boolean(projectId),
  });

  const updateStatusMutation = useMutation({
    mutationFn: (status: ProjectStatus) => projectsApi.update(projectId!, { status }),
    onSuccess: () => {
      setDetailError(null);
      queryClient.invalidateQueries({ queryKey: ['projects', projectId] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
    onError: (err) => setDetailError(normalizeApiError(err)),
  });

  const upsertFileMutation = useMutation({
    mutationFn: () =>
      projectsApi.upsertFile(projectId!, {
        filePath: filePath.trim(),
        language: fileLanguage.trim() || 'plaintext',
        content: fileContent,
      }),
    onSuccess: () => {
      setDetailError(null);
      setFileModalOpen(false);
      setFilePath('');
      setFileContent('');
      queryClient.invalidateQueries({ queryKey: ['projects', projectId] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
    onError: (err) => setDetailError(normalizeApiError(err)),
  });

  const createTaskMutation = useMutation({
    mutationFn: () =>
      projectsApi.createTask(projectId!, {
        title: taskTitle.trim(),
        description: taskDescription.trim() || undefined,
        priority: Number.parseInt(taskPriority, 10) || 2,
      }),
    onSuccess: () => {
      setDetailError(null);
      setTaskModalOpen(false);
      setTaskTitle('');
      setTaskDescription('');
      queryClient.invalidateQueries({ queryKey: ['projects', projectId] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
    onError: (err) => setDetailError(normalizeApiError(err)),
  });

  const updateTaskStatusMutation = useMutation({
    mutationFn: (params: { taskId: string; status: TaskStatus }) =>
      projectsApi.updateTask(projectId!, params.taskId, {
        status: params.status,
        progressPercent: params.status === 'COMPLETED' ? 100 : undefined,
      }),
    onSuccess: () => {
      setDetailError(null);
      queryClient.invalidateQueries({ queryKey: ['projects', projectId] });
    },
    onError: (err) => setDetailError(normalizeApiError(err)),
  });

  const deleteProjectMutation = useMutation({
    mutationFn: () => projectsApi.remove(projectId!, true),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      navigate('/projects', { replace: true });
    },
    onError: (err) => setDetailError(normalizeApiError(err)),
  });

  if (projectQuery.isLoading) {
    return (
      <Card className="p-8 flex justify-center">
        <Spinner label="Loading project workspace..." />
      </Card>
    );
  }

  const project = projectQuery.data;
  if (!project) {
    return (
      <EmptyState
        title="Project Not Found"
        description="The requested project does not exist or you do not have access to view it."
        action={
          <Link to="/projects">
            <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Back to Projects
            </Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={project.name}
        description={project.description || 'PostgreSQL-backed project workspace'}
        badge={<Badge variant="accent">{project.status}</Badge>}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link to="/projects">
              <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                All Projects
              </Button>
            </Link>
            <Link to={`/swe?projectId=${project.id}`}>
              <Button variant="secondary" size="sm" leftIcon={<Code2 className="h-4 w-4" />}>
                Open in SWE
              </Button>
            </Link>
            <Button
              variant="danger"
              size="sm"
              isLoading={deleteProjectMutation.isPending}
              onClick={() => deleteProjectMutation.mutate()}
              leftIcon={<Trash2 className="h-3.5 w-3.5" />}
            >
              Delete
            </Button>
          </div>
        }
      />

      <ApiErrorAlert error={detailError} />

      <Card>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <p className="text-xs text-seq-muted">Default Branch</p>
            <p className="text-sm font-medium text-seq-text mt-1">{project.defaultBranch}</p>
          </div>
          <div>
            <p className="text-xs text-seq-muted">Repository URL</p>
            <p className="text-sm font-medium text-seq-text mt-1 truncate">
              {project.repositoryUrl || 'Not linked'}
            </p>
          </div>
          <Select
            label="Project Status"
            value={project.status}
            onChange={(e) => updateStatusMutation.mutate(e.target.value as ProjectStatus)}
            options={[
              { value: 'PLANNING', label: 'PLANNING' },
              { value: 'ACTIVE', label: 'ACTIVE' },
              { value: 'PAUSED', label: 'PAUSED' },
              { value: 'COMPLETED', label: 'COMPLETED' },
              { value: 'ARCHIVED', label: 'ARCHIVED' },
            ]}
          />
        </div>
      </Card>

      <Tabs
        activeId={activeTab}
        onChange={(id) => setActiveTab(id as 'files' | 'tasks' | 'activity')}
        items={[
          {
            id: 'files',
            label: 'Versioned Files',
            badge: project.files.length,
            icon: <FileCode2 className="h-4 w-4" />,
          },
          {
            id: 'tasks',
            label: 'Development Tasks',
            badge: project.tasks.length,
            icon: <CheckSquare className="h-4 w-4" />,
          },
          {
            id: 'activity',
            label: 'Audit Trail',
            badge: project.activityHistory.length,
            icon: <History className="h-4 w-4" />,
          },
        ]}
      />

      {activeTab === 'files' && (
        <Card className="space-y-4">
          <CardHeader
            title="Project Source Files"
            subtitle="SHA-256 hashed and versioned in PostgreSQL"
            action={
              <Button
                size="sm"
                onClick={() => setFileModalOpen(true)}
                leftIcon={<Plus className="h-3.5 w-3.5" />}
              >
                Add / Update File
              </Button>
            }
          />

          {project.files.length === 0 ? (
            <EmptyState
              icon={<FileCode2 className="h-5 w-5" />}
              title="No Files Stored Yet"
              description="Add source files to run SWE static analysis, propose code diffs, and execute sandbox verification."
            />
          ) : (
            <div className="divide-y divide-seq-border">
              {project.files.map((file) => (
                <div
                  key={file.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-mono font-medium text-seq-text truncate">
                      {file.filePath}
                    </p>
                    <p className="text-xs text-seq-muted">
                      {file.language} • v{file.version} • {file.sizeBytes} bytes • Hash:{' '}
                      {file.contentHash.slice(0, 12)}...
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setFilePath(file.filePath);
                      setFileLanguage(file.language);
                      setFileContent(file.content ?? '');
                      setFileModalOpen(true);
                    }}
                  >
                    Edit File
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {activeTab === 'tasks' && (
        <Card className="space-y-4">
          <CardHeader
            title="Development Tasks"
            subtitle="Track engineering deliverables and completion progress"
            action={
              <Button
                size="sm"
                onClick={() => setTaskModalOpen(true)}
                leftIcon={<Plus className="h-3.5 w-3.5" />}
              >
                New Task
              </Button>
            }
          />

          {project.tasks.length === 0 ? (
            <EmptyState
              icon={<CheckSquare className="h-5 w-5" />}
              title="No Development Tasks"
              description="Create engineering tasks to track implementation milestones for this project."
            />
          ) : (
            <div className="space-y-3">
              {project.tasks.map((task) => (
                <div
                  key={task.id}
                  className="rounded-xl border border-seq-border bg-seq-canvas/70 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-seq-text">{task.title}</p>
                      <OwnerApprovalBadge status={task.status} />
                      <Badge variant="neutral">Priority {task.priority}</Badge>
                    </div>
                    {task.description && (
                      <p className="text-xs text-seq-muted">{task.description}</p>
                    )}
                  </div>

                  <div className="w-44 shrink-0">
                    <Select
                      aria-label={`Status for ${task.title}`}
                      value={task.status}
                      onChange={(e) =>
                        updateTaskStatusMutation.mutate({
                          taskId: task.id,
                          status: e.target.value as TaskStatus,
                        })
                      }
                      options={[
                        { value: 'PENDING', label: 'PENDING' },
                        { value: 'IN_PROGRESS', label: 'IN_PROGRESS' },
                        { value: 'COMPLETED', label: 'COMPLETED' },
                        { value: 'CANCELLED', label: 'CANCELLED' },
                      ]}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {activeTab === 'activity' && (
        <Card>
          <CardHeader
            title="Project Audit History"
            subtitle="Immutable backend audit entries scoped to this project"
          />
          {project.activityHistory.length === 0 ? (
            <p className="text-xs text-seq-muted">No audit entries recorded yet.</p>
          ) : (
            <div className="divide-y divide-seq-border">
              {project.activityHistory.map((entry) => (
                <div key={entry.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-seq-text">{entry.action}</p>
                    <p className="text-[11px] text-seq-muted">
                      {entry.resourceType} • {entry.status}
                    </p>
                  </div>
                  <span className="text-[11px] text-seq-muted">
                    {new Date(entry.createdAt).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Upsert File Modal */}
      <Modal
        open={fileModalOpen}
        onClose={() => setFileModalOpen(false)}
        title="Upsert Project Source File"
        subtitle="Creates or increments file version in PostgreSQL"
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setFileModalOpen(false)}>
              Cancel
            </Button>
            <Button
              isLoading={upsertFileMutation.isPending}
              disabled={!filePath.trim()}
              onClick={() => upsertFileMutation.mutate()}
              leftIcon={<Save className="h-4 w-4" />}
            >
              Save File Version
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <Input
              label="Relative File Path"
              placeholder="src/index.ts"
              value={filePath}
              onChange={(e) => setFilePath(e.target.value)}
            />
          </div>
          <Input
            label="Language"
            placeholder="typescript"
            value={fileLanguage}
            onChange={(e) => setFileLanguage(e.target.value)}
          />
        </div>
        <Textarea
          label="Source Content"
          rows={10}
          className="font-mono text-xs"
          value={fileContent}
          onChange={(e) => setFileContent(e.target.value)}
          placeholder="// Paste or write source code..."
        />
      </Modal>

      {/* Create Task Modal */}
      <Modal
        open={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        title="Create Development Task"
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setTaskModalOpen(false)}>
              Cancel
            </Button>
            <Button
              isLoading={createTaskMutation.isPending}
              disabled={!taskTitle.trim()}
              onClick={() => createTaskMutation.mutate()}
            >
              Create Task
            </Button>
          </>
        }
      >
        <Input
          label="Task Title"
          placeholder="Implement API rate-limiter middleware"
          value={taskTitle}
          onChange={(e) => setTaskTitle(e.target.value)}
        />
        <Textarea
          label="Description (Optional)"
          rows={3}
          value={taskDescription}
          onChange={(e) => setTaskDescription(e.target.value)}
        />
        <Select
          label="Priority"
          value={taskPriority}
          onChange={(e) => setTaskPriority(e.target.value)}
          options={[
            { value: '1', label: '1 — Critical' },
            { value: '2', label: '2 — High' },
            { value: '3', label: '3 — Medium' },
            { value: '4', label: '4 — Low' },
          ]}
        />
      </Modal>
    </div>
  );
};
