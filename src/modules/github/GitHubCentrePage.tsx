import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { GitBranch, ExternalLink } from 'lucide-react';
import { PageHeader } from '@/components/layout';
import { AlertBanner, Badge } from '@/components/ui';
import { ApiErrorAlert } from '@/components/feedback/ApiErrorAlert';
import { ProviderUnconfiguredBanner } from '@/components/feedback/ProviderUnconfiguredBanner';
import { githubApi } from '@/api/endpoints/github.api';
import { projectsApi } from '@/api/endpoints/projects.api';
import { normalizeApiError, type ApiClientError } from '@/api/apiError';
import { GitHubConnectionsPanel } from './GitHubConnectionsPanel';
import { GitHubRepoExplorer, type GitHubWriteActionType } from './GitHubRepoExplorer';
import { GitHubWriteOperationsModal } from './GitHubWriteOperationsModal';

export const GitHubCentrePage: React.FC = () => {
  const queryClient = useQueryClient();

  const [selectedConnectionId, setSelectedConnectionId] = useState('');
  const [selectedRepoId, setSelectedRepoId] = useState('');
  const [writeAction, setWriteAction] = useState<GitHubWriteActionType | null>(null);
  const [writeActiveBranch, setWriteActiveBranch] = useState('main');
  const [oauthUnconfigured, setOauthUnconfigured] = useState(false);
  const [githubError, setGithubError] = useState<ApiClientError | null>(null);
  const [actionSuccess, setActionSuccess] = useState<{
    message: string;
    url?: string;
  } | null>(null);

  const connectionsQuery = useQuery({
    queryKey: ['github', 'connections'],
    queryFn: () => githubApi.listConnections(),
  });

  const projectsQuery = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectsApi.list(),
  });

  const connections = connectionsQuery.data ?? [];
  const effectiveConnectionId = selectedConnectionId || connections[0]?.id || '';

  const repositoriesQuery = useQuery({
    queryKey: ['github', 'connections', effectiveConnectionId, 'repos'],
    queryFn: () => githubApi.listRepositories(effectiveConnectionId),
    enabled: Boolean(effectiveConnectionId),
  });

  const repositories = repositoriesQuery.data ?? [];
  const effectiveRepoId = selectedRepoId || repositories[0]?.id || '';
  const selectedRepo = repositories.find((r) => r.id === effectiveRepoId) ?? null;

  const connectTokenMutation = useMutation({
    mutationFn: (accessToken: string) => githubApi.connectWithToken(accessToken),
    onSuccess: (created) => {
      setGithubError(null);
      setSelectedConnectionId(created.id);
      setActionSuccess({ message: `Connected GitHub account @${created.githubLogin}.` });
      queryClient.invalidateQueries({ queryKey: ['github', 'connections'] });
    },
    onError: (err) => setGithubError(normalizeApiError(err)),
  });

  const startOAuthMutation = useMutation({
    mutationFn: () => githubApi.getOAuthUrl(),
    onSuccess: (data) => {
      setGithubError(null);
      setOauthUnconfigured(false);
      window.location.assign(data.authorizationUrl);
    },
    onError: (err) => {
      const normalized = normalizeApiError(err);
      if (normalized.code === 'GITHUB_OAUTH_UNCONFIGURED') {
        setOauthUnconfigured(true);
        setGithubError(null);
      } else {
        setGithubError(normalized);
      }
    },
  });

  const disconnectMutation = useMutation({
    mutationFn: (connectionId: string) => githubApi.deleteConnection(connectionId),
    onSuccess: (_res, removedId) => {
      setGithubError(null);
      if (selectedConnectionId === removedId) {
        setSelectedConnectionId('');
        setSelectedRepoId('');
      }
      queryClient.invalidateQueries({ queryKey: ['github', 'connections'] });
    },
    onError: (err) => setGithubError(normalizeApiError(err)),
  });

  const syncReposMutation = useMutation({
    mutationFn: (params: { connectionId: string; projectId?: string }) =>
      githubApi.syncRepositories(params),
    onSuccess: (synced) => {
      setGithubError(null);
      setActionSuccess({ message: `Synchronized ${synced.length} GitHub repositories.` });
      queryClient.invalidateQueries({
        queryKey: ['github', 'connections', effectiveConnectionId, 'repos'],
      });
    },
    onError: (err) => setGithubError(normalizeApiError(err)),
  });

  const createBranchMutation = useMutation({
    mutationFn: (payload: { branchName: string; fromBranch: string }) =>
      githubApi.createBranch(effectiveRepoId, payload),
    onSuccess: (res) => {
      setGithubError(null);
      setWriteAction(null);
      setActionSuccess({ message: `Created branch ${res.ref} (${res.sha.slice(0, 7)}).` });
      queryClient.invalidateQueries({ queryKey: ['github', 'repo', effectiveRepoId, 'branches'] });
    },
    onError: (err) => setGithubError(normalizeApiError(err)),
  });

  const commitFileMutation = useMutation({
    mutationFn: (payload: {
      branch: string;
      filePath: string;
      content: string;
      commitMessage: string;
    }) => githubApi.commitFile(effectiveRepoId, payload),
    onSuccess: (res) => {
      setGithubError(null);
      setWriteAction(null);
      setActionSuccess({
        message: `Committed ${res.filePath} (${res.commitSha.slice(0, 7)}).`,
      });
      queryClient.invalidateQueries({ queryKey: ['github', 'repo', effectiveRepoId, 'commits'] });
      queryClient.invalidateQueries({ queryKey: ['github', 'repo', effectiveRepoId, 'contents'] });
    },
    onError: (err) => setGithubError(normalizeApiError(err)),
  });

  const createPrMutation = useMutation({
    mutationFn: (payload: { title: string; head: string; base: string; body?: string }) =>
      githubApi.createPullRequest(effectiveRepoId, payload),
    onSuccess: (pr) => {
      setGithubError(null);
      setWriteAction(null);
      setActionSuccess({
        message: `Opened Pull Request #${pr.number}: ${pr.title}`,
        url: pr.htmlUrl,
      });
    },
    onError: (err) => setGithubError(normalizeApiError(err)),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="GitHub Integration Centre"
        description="Encrypted repository connections, branch & commit inspection, and controlled Pull Request workflows."
        badge={
          <Badge variant="indigo">
            <GitBranch className="h-3 w-3" />
            <span>{connections.length} Connected Account(s)</span>
          </Badge>
        }
      />

      {oauthUnconfigured && (
        <ProviderUnconfiguredBanner
          providerName="GitHub OAuth App"
          requiredEnvKey="GITHUB_CLIENT_ID & GITHUB_CLIENT_SECRET"
          fallbackHint="Connect directly using a GitHub Personal Access Token (PAT) below — PATs are encrypted at rest with AES-256-GCM on the backend."
        />
      )}

      {actionSuccess && (
        <AlertBanner
          variant="success"
          title={actionSuccess.message}
          action={
            actionSuccess.url && (
              <a
                href={actionSuccess.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-seq-accent hover:underline"
              >
                <span>Open PR on GitHub</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )
          }
        />
      )}

      <ApiErrorAlert error={githubError} />

      <GitHubConnectionsPanel
        connections={connections}
        selectedConnectionId={effectiveConnectionId}
        projects={projectsQuery.data ?? []}
        isConnectingToken={connectTokenMutation.isPending}
        isStartingOAuth={startOAuthMutation.isPending}
        isSyncing={syncReposMutation.isPending}
        isDisconnectingId={
          disconnectMutation.isPending ? (disconnectMutation.variables ?? null) : null
        }
        onSelectConnection={(id) => {
          setSelectedConnectionId(id);
          setSelectedRepoId('');
        }}
        onConnectToken={async (token) => {
          await connectTokenMutation.mutateAsync(token);
        }}
        onStartOAuth={() => startOAuthMutation.mutate()}
        onSyncRepos={(connectionId, projectId) =>
          syncReposMutation.mutate({ connectionId, projectId })
        }
        onDisconnect={(connectionId) => disconnectMutation.mutate(connectionId)}
      />

      {effectiveConnectionId && (
        <GitHubRepoExplorer
          repositories={repositories}
          selectedRepoId={effectiveRepoId}
          isLoadingRepos={repositoriesQuery.isLoading}
          onSelectRepo={(repoId) => setSelectedRepoId(repoId)}
          onOpenWriteAction={(action, branch) => {
            setWriteActiveBranch(branch);
            setWriteAction(action);
          }}
        />
      )}

      {selectedRepo && (
        <GitHubWriteOperationsModal
          action={writeAction}
          repoFullName={selectedRepo.fullName}
          activeBranch={writeActiveBranch}
          defaultBranch={selectedRepo.defaultBranch}
          isSubmitting={
            createBranchMutation.isPending ||
            commitFileMutation.isPending ||
            createPrMutation.isPending
          }
          onClose={() => setWriteAction(null)}
          onCreateBranch={async (payload) => {
            await createBranchMutation.mutateAsync(payload);
          }}
          onCommitFile={async (payload) => {
            await commitFileMutation.mutateAsync(payload);
          }}
          onCreatePullRequest={async (payload) => {
            await createPrMutation.mutateAsync(payload);
          }}
        />
      )}
    </div>
  );
};
