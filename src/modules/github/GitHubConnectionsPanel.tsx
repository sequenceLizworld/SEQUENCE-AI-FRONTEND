import React, { useState } from 'react';
import { GitBranch, KeyRound, ExternalLink, RefreshCw, Unplug, ShieldCheck } from 'lucide-react';
import { AlertBanner, Badge, Button, Card, CardHeader, Input, Select } from '@/components/ui';
import { cn } from '@/utils/cn';
import type { GitHubConnectionRecord } from '@/types/github.types';
import type { ProjectSummary } from '@/types/projects.types';

export interface GitHubConnectionsPanelProps {
  connections: GitHubConnectionRecord[];
  selectedConnectionId: string;
  projects: ProjectSummary[];
  isConnectingToken: boolean;
  isStartingOAuth: boolean;
  isSyncing: boolean;
  isDisconnectingId: string | null;
  onSelectConnection: (connectionId: string) => void;
  onConnectToken: (accessToken: string) => Promise<void>;
  onStartOAuth: () => void;
  onSyncRepos: (connectionId: string, projectId?: string) => void;
  onDisconnect: (connectionId: string) => void;
}

export const GitHubConnectionsPanel: React.FC<GitHubConnectionsPanelProps> = ({
  connections,
  selectedConnectionId,
  projects,
  isConnectingToken,
  isStartingOAuth,
  isSyncing,
  isDisconnectingId,
  onSelectConnection,
  onConnectToken,
  onStartOAuth,
  onSyncRepos,
  onDisconnect,
}) => {
  const [patInput, setPatInput] = useState('');
  const [linkProjectId, setLinkProjectId] = useState('');

  const handleTokenSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = patInput.trim();
    if (!trimmed) return;
    setPatInput('');
    await onConnectToken(trimmed);
  };

  return (
    <Card className="space-y-5">
      <CardHeader
        title="GitHub Account Connections"
        subtitle="Credentials are encrypted with AES-256-GCM on SEQUENCE-AI-BACKEND and never stored in browser storage"
        action={
          <Button
            size="sm"
            variant="outline"
            isLoading={isStartingOAuth}
            onClick={onStartOAuth}
            rightIcon={<ExternalLink className="h-3.5 w-3.5" />}
          >
            Connect via GitHub OAuth
          </Button>
        }
      />

      <AlertBanner
        variant="info"
        title="Credential Security Policy"
        description="Personal Access Tokens are transmitted once over HTTPS to POST /api/v1/github/connect/token, encrypted at rest in PostgreSQL, and never returned to the client."
      />

      <form
        onSubmit={handleTokenSubmit}
        className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
      >
        <div className="md:col-span-9">
          <Input
            label="Connect with GitHub Personal Access Token (PAT)"
            type="password"
            autoComplete="off"
            value={patInput}
            onChange={(e) => setPatInput(e.target.value)}
            placeholder="ghp_... or github_pat_... (fine-grained or classic repo scope)"
            leftAddon={<KeyRound className="h-4 w-4" />}
          />
        </div>
        <div className="md:col-span-3">
          <Button
            type="submit"
            className="w-full"
            isLoading={isConnectingToken}
            disabled={!patInput.trim() || isConnectingToken}
            leftIcon={<ShieldCheck className="h-4 w-4" />}
          >
            Save Encrypted Token
          </Button>
        </div>
      </form>

      {connections.length > 0 && (
        <div className="space-y-3 pt-3 border-t border-seq-border">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-seq-muted">
              Active User Connections ({connections.length})
            </h4>

            {selectedConnectionId && (
              <div className="flex flex-wrap items-end gap-2">
                <div className="w-48">
                  <Select
                    aria-label="Optional project to link synced repositories"
                    value={linkProjectId}
                    onChange={(e) => setLinkProjectId(e.target.value)}
                    options={[
                      { value: '', label: 'Sync Without Project Link' },
                      ...projects.map((p) => ({ value: p.id, label: p.name })),
                    ]}
                  />
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  isLoading={isSyncing}
                  onClick={() => onSyncRepos(selectedConnectionId, linkProjectId || undefined)}
                  leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
                >
                  Sync Repositories
                </Button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {connections.map((conn) => {
              const isSelected = conn.id === selectedConnectionId;
              return (
                <div
                  key={conn.id}
                  onClick={() => onSelectConnection(conn.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectConnection(conn.id);
                    }
                  }}
                  className={cn(
                    'rounded-xl border p-3.5 flex items-center justify-between gap-3 cursor-pointer transition-colors',
                    isSelected
                      ? 'border-seq-accent/60 bg-seq-accent/10'
                      : 'border-seq-border bg-seq-canvas/70 hover:bg-seq-elevated/70'
                  )}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {conn.avatarUrl ? (
                      <img
                        src={conn.avatarUrl}
                        alt={conn.githubLogin}
                        className="h-9 w-9 rounded-full border border-seq-border shrink-0"
                      />
                    ) : (
                      <div className="h-9 w-9 rounded-full bg-seq-elevated border border-seq-border flex items-center justify-center text-seq-accent shrink-0">
                        <GitBranch className="h-4 w-4" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-seq-text truncate">
                          @{conn.githubLogin}
                        </p>
                        <Badge variant="neutral">{conn.tokenType}</Badge>
                      </div>
                      <p className="text-[11px] text-seq-muted truncate">
                        Scopes: {conn.scopes.length > 0 ? conn.scopes.join(', ') : 'default'}
                      </p>
                    </div>
                  </div>

                  <Button
                    size="sm"
                    variant="ghost"
                    isLoading={isDisconnectingId === conn.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDisconnect(conn.id);
                    }}
                    aria-label={`Disconnect ${conn.githubLogin}`}
                    className="text-seq-muted hover:text-seq-danger shrink-0"
                  >
                    <Unplug className="h-4 w-4" />
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </Card>
  );
};
