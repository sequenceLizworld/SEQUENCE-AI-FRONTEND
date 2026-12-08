import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  GitBranch,
  GitCommit,
  Folder,
  FileCode2,
  ExternalLink,
  Lock,
  Globe,
  GitPullRequest,
  FilePlus2,
  ArrowLeft,
} from 'lucide-react';
import { Badge, Button, Card, CardHeader, EmptyState, Select, Spinner, Tabs } from '@/components/ui';
import { githubApi } from '@/api/endpoints/github.api';
import type { GitHubContentEntry, GitHubRepositoryRecord } from '@/types/github.types';

export type GitHubWriteActionType = 'branch' | 'commit' | 'pull';

export interface GitHubRepoExplorerProps {
  repositories: GitHubRepositoryRecord[];
  selectedRepoId: string;
  isLoadingRepos: boolean;
  onSelectRepo: (repoId: string) => void;
  onOpenWriteAction: (action: GitHubWriteActionType, activeBranch: string) => void;
}

export const GitHubRepoExplorer: React.FC<GitHubRepoExplorerProps> = ({
  repositories,
  selectedRepoId,
  isLoadingRepos,
  onSelectRepo,
  onOpenWriteAction,
}) => {
  const [selectedBranch, setSelectedBranch] = useState('');
  const [activeTab, setActiveTab] = useState<'files' | 'commits' | 'branches'>('files');
  const [currentPath, setCurrentPath] = useState('');

  const selectedRepo = repositories.find((r) => r.id === selectedRepoId) ?? null;
  const effectiveBranch = selectedBranch || selectedRepo?.defaultBranch || 'main';

  const branchesQuery = useQuery({
    queryKey: ['github', 'repo', selectedRepoId, 'branches'],
    queryFn: () => githubApi.listBranches(selectedRepoId),
    enabled: Boolean(selectedRepoId),
  });

  const commitsQuery = useQuery({
    queryKey: ['github', 'repo', selectedRepoId, 'commits', effectiveBranch],
    queryFn: () => githubApi.listCommits(selectedRepoId, effectiveBranch),
    enabled: Boolean(selectedRepoId) && activeTab === 'commits',
  });

  const contentsQuery = useQuery({
    queryKey: ['github', 'repo', selectedRepoId, 'contents', currentPath, effectiveBranch],
    queryFn: () =>
      githubApi.getContents(selectedRepoId, {
        path: currentPath || undefined,
        ref: effectiveBranch,
      }),
    enabled: Boolean(selectedRepoId) && activeTab === 'files',
  });

  const handleRepoChange = (newRepoId: string) => {
    setSelectedBranch('');
    setCurrentPath('');
    onSelectRepo(newRepoId);
  };

  const handleNavigateUp = () => {
    if (!currentPath) return;
    const segments = currentPath.split('/').filter(Boolean);
    segments.pop();
    setCurrentPath(segments.join('/'));
  };

  if (isLoadingRepos) {
    return (
      <Card className="p-8 flex justify-center">
        <Spinner label="Loading synchronized repositories..." />
      </Card>
    );
  }

  if (repositories.length === 0) {
    return (
      <EmptyState
        icon={<GitBranch className="h-5 w-5" />}
        title="No Repositories Synchronized"
        description="Select a connected GitHub account above and click Sync Repositories to browse branches, commits, and files."
      />
    );
  }

  const rawContents = contentsQuery.data;
  const directoryEntries: GitHubContentEntry[] = Array.isArray(rawContents) ? rawContents : [];
  const singleFileEntry: GitHubContentEntry | null =
    rawContents && !Array.isArray(rawContents) ? rawContents : null;

  return (
    <Card className="space-y-5">
      <CardHeader
        title="Repository Inspector & Controlled Git Operations"
        subtitle="Inspect repository state and execute explicit branch, commit, or Pull Request actions"
        action={
          selectedRepo && (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => onOpenWriteAction('branch', effectiveBranch)}
                leftIcon={<GitBranch className="h-3.5 w-3.5" />}
              >
                New Branch
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onOpenWriteAction('commit', effectiveBranch)}
                leftIcon={<FilePlus2 className="h-3.5 w-3.5" />}
              >
                Commit File
              </Button>
              <Button
                size="sm"
                variant="primary"
                onClick={() => onOpenWriteAction('pull', effectiveBranch)}
                leftIcon={<GitPullRequest className="h-3.5 w-3.5" />}
              >
                Open Pull Request
              </Button>
            </div>
          )
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        <div className="md:col-span-7">
          <Select
            label="Synchronized Repository"
            value={selectedRepoId}
            onChange={(e) => handleRepoChange(e.target.value)}
            options={repositories.map((repo) => ({
              value: repo.id,
              label: `${repo.fullName} ${repo.isPrivate ? '(Private)' : '(Public)'}`,
            }))}
          />
        </div>

        <div className="md:col-span-5">
          <Select
            label="Active Branch / Ref"
            value={effectiveBranch}
            onChange={(e) => {
              setSelectedBranch(e.target.value);
              setCurrentPath('');
            }}
            options={
              branchesQuery.data && branchesQuery.data.length > 0
                ? branchesQuery.data.map((b) => ({
                    value: b.name,
                    label: `${b.name}${b.protected ? ' [protected]' : ''}`,
                  }))
                : [{ value: effectiveBranch, label: effectiveBranch }]
            }
          />
        </div>
      </div>

      {selectedRepo && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-seq-border bg-seq-canvas/70 px-4 py-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={selectedRepo.isPrivate ? 'warning' : 'success'}>
              {selectedRepo.isPrivate ? (
                <>
                  <Lock className="h-3 w-3" />
                  <span>Private</span>
                </>
              ) : (
                <>
                  <Globe className="h-3 w-3" />
                  <span>Public</span>
                </>
              )}
            </Badge>
            <span className="font-mono text-seq-text">{selectedRepo.fullName}</span>
            <span className="text-seq-muted">Default: {selectedRepo.defaultBranch}</span>
          </div>

          <a
            href={selectedRepo.htmlUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-seq-accent hover:underline"
          >
            <span>View on GitHub</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      )}

      <Tabs
        activeId={activeTab}
        onChange={(id) => setActiveTab(id as 'files' | 'commits' | 'branches')}
        items={[
          { id: 'files', label: 'Code & Files', icon: <FileCode2 className="h-4 w-4" /> },
          { id: 'commits', label: 'Commit History', icon: <GitCommit className="h-4 w-4" /> },
          {
            id: 'branches',
            label: 'Branches',
            badge: branchesQuery.data?.length ?? 0,
            icon: <GitBranch className="h-4 w-4" />,
          },
        ]}
      />

      {activeTab === 'files' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-mono text-seq-muted">
              /{currentPath || '(repository root)'} @ {effectiveBranch}
            </p>
            {currentPath && (
              <Button
                size="sm"
                variant="ghost"
                onClick={handleNavigateUp}
                leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
              >
                Up One Level
              </Button>
            )}
          </div>

          {contentsQuery.isLoading ? (
            <Spinner size="sm" label="Fetching repository contents..." />
          ) : singleFileEntry ? (
            <div className="rounded-xl border border-seq-border bg-seq-canvas p-4 space-y-2">
              <div className="flex items-center justify-between text-xs text-seq-muted">
                <span className="font-mono text-seq-text">{singleFileEntry.path}</span>
                <span>{singleFileEntry.size} bytes</span>
              </div>
              <pre className="text-xs font-mono text-seq-text overflow-x-auto max-h-96">
                {singleFileEntry.content || '(Binary or empty file)'}
              </pre>
            </div>
          ) : directoryEntries.length === 0 ? (
            <p className="text-xs text-seq-muted py-4 text-center">
              Empty directory or repository has no commits yet.
            </p>
          ) : (
            <div className="divide-y divide-seq-border rounded-xl border border-seq-border bg-seq-canvas/70">
              {directoryEntries.map((entry) => (
                <button
                  key={entry.path}
                  type="button"
                  onClick={() => setCurrentPath(entry.path)}
                  className="w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-seq-elevated/70 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {entry.type === 'dir' ? (
                      <Folder className="h-4 w-4 text-seq-indigo shrink-0" />
                    ) : (
                      <FileCode2 className="h-4 w-4 text-seq-accent shrink-0" />
                    )}
                    <span className="text-xs font-mono text-seq-text truncate">{entry.name}</span>
                  </div>
                  <span className="text-[11px] text-seq-muted shrink-0">
                    {entry.type === 'dir' ? 'Directory' : `${entry.size} B`}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'commits' && (
        <div>
          {commitsQuery.isLoading ? (
            <Spinner size="sm" label="Loading commit history..." />
          ) : !commitsQuery.data || commitsQuery.data.length === 0 ? (
            <p className="text-xs text-seq-muted py-4 text-center">No commits found on branch.</p>
          ) : (
            <div className="divide-y divide-seq-border rounded-xl border border-seq-border bg-seq-canvas/70">
              {commitsQuery.data.map((commit) => (
                <div
                  key={commit.sha}
                  className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-xs sm:text-sm font-medium text-seq-text truncate">
                      {commit.message}
                    </p>
                    <p className="text-[11px] text-seq-muted">
                      {commit.authorName} • {new Date(commit.authorDate).toLocaleString()}
                    </p>
                  </div>
                  <a
                    href={commit.htmlUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-xs text-seq-accent hover:underline shrink-0"
                  >
                    <span>{commit.sha.slice(0, 7)}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'branches' && (
        <div>
          {branchesQuery.isLoading ? (
            <Spinner size="sm" label="Loading branches..." />
          ) : !branchesQuery.data || branchesQuery.data.length === 0 ? (
            <p className="text-xs text-seq-muted py-4 text-center">No branches found.</p>
          ) : (
            <div className="divide-y divide-seq-border rounded-xl border border-seq-border bg-seq-canvas/70">
              {branchesQuery.data.map((branch) => (
                <div
                  key={branch.name}
                  className="px-4 py-3 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2">
                    <GitBranch className="h-4 w-4 text-seq-accent" />
                    <span className="text-xs font-mono font-medium text-seq-text">
                      {branch.name}
                    </span>
                    {branch.protected && <Badge variant="warning">Protected</Badge>}
                  </div>
                  <span className="text-[11px] font-mono text-seq-muted">
                    {branch.commitSha.slice(0, 10)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </Card>
  );
};
