import React, { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Database, Plus, Search, X } from 'lucide-react';
import { PageHeader } from '@/components/layout';
import { Badge, Button, Card, EmptyState, Input, Select, Spinner } from '@/components/ui';
import { ApiErrorAlert } from '@/components/feedback/ApiErrorAlert';
import { memoryApi } from '@/api/endpoints/memory.api';
import { projectsApi } from '@/api/endpoints/projects.api';
import { normalizeApiError, type ApiClientError } from '@/api/apiError';
import { useUIStore } from '@/store/ui.store';
import type { MemoryCategory, MemoryRecord } from '@/types/memory.types';
import {
  MEMORY_CATEGORY_OPTIONS,
  MemoryFormModal,
  type NormalizedMemoryPayload,
} from './MemoryFormModal';
import { MemoryItemCard } from './MemoryItemCard';

export const MemoryPage: React.FC = () => {
  const queryClient = useQueryClient();
  const activeProjectId = useUIStore((s) => s.activeProjectId);

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('');
  const [projectFilter, setProjectFilter] = useState<string>('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMemory, setEditingMemory] = useState<MemoryRecord | null>(null);
  const [memoryError, setMemoryError] = useState<ApiClientError | null>(null);

  const projectsQuery = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectsApi.list(),
  });

  const projectMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of projectsQuery.data ?? []) {
      map.set(p.id, p.name);
    }
    return map;
  }, [projectsQuery.data]);

  const trimmedSearch = searchQuery.trim();
  const isSearchMode = trimmedSearch.length >= 2;

  const listQuery = useQuery({
    queryKey: ['memory', 'list', page, categoryFilter, projectFilter],
    queryFn: () =>
      memoryApi.list({
        page,
        limit: 12,
        category: (categoryFilter as MemoryCategory) || undefined,
        projectId: projectFilter || undefined,
      }),
    enabled: !isSearchMode,
  });

  const searchResultsQuery = useQuery({
    queryKey: ['memory', 'search', trimmedSearch, categoryFilter, projectFilter],
    queryFn: () =>
      memoryApi.search({
        q: trimmedSearch,
        category: (categoryFilter as MemoryCategory) || undefined,
        projectId: projectFilter || undefined,
      }),
    enabled: isSearchMode,
  });

  const saveMutation = useMutation({
    mutationFn: async (params: { payload: NormalizedMemoryPayload; editingId?: string }) => {
      if (params.editingId) {
        return memoryApi.update(params.editingId, {
          title: params.payload.title,
          content: params.payload.content,
          tags: params.payload.tags,
          importance: params.payload.importance,
          isPinned: params.payload.isPinned,
          retentionDays: params.payload.retentionDays,
        });
      }
      return memoryApi.create(params.payload);
    },
    onSuccess: () => {
      setMemoryError(null);
      setModalOpen(false);
      setEditingMemory(null);
      queryClient.invalidateQueries({ queryKey: ['memory'] });
    },
    onError: (err) => {
      setMemoryError(normalizeApiError(err));
    },
  });

  const togglePinMutation = useMutation({
    mutationFn: (memory: MemoryRecord) =>
      memoryApi.update(memory.id, { isPinned: !memory.isPinned }),
    onSuccess: () => {
      setMemoryError(null);
      queryClient.invalidateQueries({ queryKey: ['memory'] });
    },
    onError: (err) => {
      setMemoryError(normalizeApiError(err));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (memoryId: string) => memoryApi.remove(memoryId),
    onSuccess: () => {
      setMemoryError(null);
      queryClient.invalidateQueries({ queryKey: ['memory'] });
    },
    onError: (err) => {
      setMemoryError(normalizeApiError(err));
    },
  });

  const openCreateModal = () => {
    setEditingMemory(null);
    setModalOpen(true);
  };

  const openEditModal = (memory: MemoryRecord) => {
    setEditingMemory(memory);
    setModalOpen(true);
  };

  const items: MemoryRecord[] = isSearchMode
    ? (searchResultsQuery.data ?? [])
    : (listQuery.data?.items ?? []);

  const isLoading = isSearchMode ? searchResultsQuery.isLoading : listQuery.isLoading;
  const pagination = !isSearchMode ? listQuery.data?.pagination : undefined;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Persistent Memory & Knowledge Explorer"
        description="Structured long-term context stored in PostgreSQL with category isolation, importance ranking, and retention policies."
        badge={
          <Badge variant="accent">
            <Database className="h-3 w-3" />
            <span>
              {pagination ? `${pagination.total} Stored` : `${items.length} Matched`}
            </span>
          </Badge>
        }
        actions={
          <Button onClick={openCreateModal} leftIcon={<Plus className="h-4 w-4" />}>
            Store Memory
          </Button>
        }
      />

      <ApiErrorAlert error={memoryError} />

      {/* Search & Filter Controls */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-6">
            <Input
              label="Search Knowledge Store"
              placeholder="Search titles, content, or tags (min 2 chars)..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              leftAddon={<Search className="h-4 w-4" />}
            />
          </div>

          <div className="md:col-span-3">
            <Select
              label="Category"
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              options={[
                { value: '', label: 'All Categories' },
                ...MEMORY_CATEGORY_OPTIONS,
              ]}
            />
          </div>

          <div className="md:col-span-3 flex items-end gap-2">
            <div className="flex-1">
              <Select
                label="Project Scope"
                value={projectFilter}
                onChange={(e) => {
                  setProjectFilter(e.target.value);
                  setPage(1);
                }}
                options={[
                  { value: '', label: 'All Scopes' },
                  ...(projectsQuery.data ?? []).map((p) => ({ value: p.id, label: p.name })),
                ]}
              />
            </div>

            {(searchQuery || categoryFilter || projectFilter) && (
              <Button
                variant="outline"
                onClick={() => {
                  setSearchQuery('');
                  setCategoryFilter('');
                  setProjectFilter('');
                  setPage(1);
                }}
                aria-label="Clear filters"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Memory Records List */}
      {isLoading ? (
        <Card className="p-8 flex justify-center">
          <Spinner label="Querying persistent memory store..." />
        </Card>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Database className="h-5 w-5" />}
          title="No Memory Entries Found"
          description={
            isSearchMode
              ? 'No stored memories matched your current search and filter criteria.'
              : 'Record architectural decisions, project rules, or technical patterns so SEQUENCE AI retains long-term context across sessions.'
          }
          action={
            <Button onClick={openCreateModal} leftIcon={<Plus className="h-4 w-4" />}>
              Create First Memory
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {items.map((memory) => (
            <MemoryItemCard
              key={memory.id}
              memory={memory}
              projectName={memory.projectId ? projectMap.get(memory.projectId) : undefined}
              isBusy={togglePinMutation.isPending || deleteMutation.isPending}
              onTogglePin={(m) => togglePinMutation.mutate(m)}
              onEdit={openEditModal}
              onDelete={(id) => deleteMutation.mutate(id)}
            />
          ))}
        </div>
      )}

      {/* Pagination Controls (List Mode) */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between gap-3 pt-2">
          <p className="text-xs text-seq-muted">
            Page {pagination.page} of {pagination.totalPages} ({pagination.total} total memories)
          </p>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      <MemoryFormModal
        open={modalOpen}
        editingMemory={editingMemory}
        projects={projectsQuery.data ?? []}
        defaultProjectId={activeProjectId ?? ''}
        isSubmitting={saveMutation.isPending}
        onClose={() => {
          setModalOpen(false);
          setEditingMemory(null);
        }}
        onSave={async (payload, editingId) => {
          await saveMutation.mutateAsync({ payload, editingId });
        }}
      />
    </div>
  );
};
