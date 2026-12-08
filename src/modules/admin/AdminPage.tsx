import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Shield,
  Users,
  Sliders,
  KeyRound,
  ScrollText,
  AlertTriangle,
  CheckCircle2,
  Ban,
  UserCheck,
} from 'lucide-react';
import { PageHeader } from '@/components/layout';
import {
  Badge,
  Button,
  Card,
  CardHeader,
  Input,
  Select,
  Spinner,
  Tabs,
} from '@/components/ui';
import { ApiErrorAlert } from '@/components/feedback/ApiErrorAlert';
import { adminApi } from '@/api/endpoints/admin.api';
import { normalizeApiError, type ApiClientError } from '@/api/apiError';
import { useAuthStore } from '@/store/auth.store';
import type { UserRole } from '@/types/auth.types';

export const AdminPage: React.FC = () => {
  const queryClient = useQueryClient();
  const currentUser = useAuthStore((s) => s.user);
  const isOwner = currentUser?.role === 'OWNER';

  const [activeTab, setActiveTab] = useState<
    'users' | 'modules' | 'settings' | 'audit' | 'security'
  >('users');
  const [userSearch, setUserSearch] = useState('');
  const [auditPage, setAuditPage] = useState(1);

  const [settingKey, setSettingKey] = useState('');
  const [settingValue, setSettingValue] = useState('');
  const [settingDescription, setSettingDescription] = useState('');
  const [settingIsSecret, setSettingIsSecret] = useState(false);

  const [adminError, setAdminError] = useState<ApiClientError | null>(null);

  const usersQuery = useQuery({
    queryKey: ['admin', 'users', userSearch],
    queryFn: () => adminApi.listUsers({ search: userSearch.trim() || undefined }),
    enabled: activeTab === 'users',
  });
  const modulesQuery = useQuery({
    queryKey: ['admin', 'modules'],
    queryFn: () => adminApi.listModules(),
    enabled: activeTab === 'modules',
  });

  const settingsQuery = useQuery({
    queryKey: ['admin', 'settings'],
    queryFn: () => adminApi.listSettings(),
    enabled: activeTab === 'settings' && isOwner,
  });

  const auditLogsQuery = useQuery({
    queryKey: ['admin', 'audit-logs', auditPage],
    queryFn: () => adminApi.listAuditLogs({ page: auditPage, limit: 20 }),
    enabled: activeTab === 'audit',
  });

  const securityEventsQuery = useQuery({
    queryKey: ['admin', 'security-events'],
    queryFn: () => adminApi.listSecurityEvents(),
    enabled: activeTab === 'security',
  });

  const approveMutation = useMutation({
    mutationFn: (params: { userId: string; isApproved: boolean }) =>
      adminApi.approveUser(params.userId, params.isApproved),
    onSuccess: () => {
      setAdminError(null);
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
    },
    onError: (err) => setAdminError(normalizeApiError(err)),
  });

  const roleMutation = useMutation({
    mutationFn: (params: { userId: string; role: Exclude<UserRole, 'OWNER'> }) =>
      adminApi.updateUserRole(params.userId, params.role),
    onSuccess: () => {
      setAdminError(null);
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
    },
    onError: (err) => setAdminError(normalizeApiError(err)),
  });

  const suspendMutation = useMutation({
    mutationFn: (params: { userId: string; suspended: boolean }) =>
      adminApi.suspendUser(params.userId, params.suspended),
    onSuccess: () => {
      setAdminError(null);
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
    },
    onError: (err) => setAdminError(normalizeApiError(err)),
  });

  const toggleModuleMutation = useMutation({
    mutationFn: (params: { moduleKey: string; isEnabled: boolean }) =>
      adminApi.toggleModule(params.moduleKey, params.isEnabled),
    onSuccess: () => {
      setAdminError(null);
      queryClient.invalidateQueries({ queryKey: ['admin', 'modules'] });
    },
    onError: (err) => setAdminError(normalizeApiError(err)),
  });
  const suspendMutation = useMutation({
    mutationFn: (params: { userId: string; suspended: boolean }) =>
      adminApi.suspendUser(params.userId, params.suspended),
    onSuccess: () => {
      setAdminError(null);
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
    },
    onError: (err) => setAdminError(normalizeApiError(err)),
  });

  const toggleModuleMutation = useMutation({
    mutationFn: (params: { moduleKey: string; isEnabled: boolean }) =>
      adminApi.toggleModule(params.moduleKey, params.isEnabled),
    onSuccess: () => {
      setAdminError(null);
      queryClient.invalidateQueries({ queryKey: ['admin', 'modules'] });
    },
    onError: (err) => setAdminError(normalizeApiError(err)),
  });

  const upsertSettingMutation = useMutation({
    mutationFn: () =>
      adminApi.upsertSetting(settingKey.trim(), {
        value: settingValue,
        description: settingDescription.trim() || undefined,
        isSecret: settingIsSecret,
      }),
    onSuccess: () => {
      setAdminError(null);
      setSettingKey('');
      setSettingValue('');
      setSettingDescription('');
      setSettingIsSecret(false);
      queryClient.invalidateQueries({ queryKey: ['admin', 'settings'] });
    },
    onError: (err) => setAdminError(normalizeApiError(err)),
  });

  const resolveSecurityMutation = useMutation({
    mutationFn: (eventId: string) => adminApi.resolveSecurityEvent(eventId),
    onSuccess: () => {
      setAdminError(null);
      queryClient.invalidateQueries({ queryKey: ['admin', 'security-events'] });
    },
    onError: (err) => setAdminError(normalizeApiError(err)),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Super Admin Command Centre"
        description="User approval governance, RBAC role control, runtime module switches, audit logs, and security incidents."
        badge={
          <Badge variant={isOwner ? 'accent' : 'indigo'}>
            <Shield className="h-3 w-3" />
            <span>{currentUser?.role}</span>
          </Badge>
        }
      />
      <ApiErrorAlert error={adminError} />

      <Tabs
        activeId={activeTab}
        onChange={(id) =>
          setActiveTab(id as 'users' | 'modules' | 'settings' | 'audit' | 'security')
        }
        items={[
          { id: 'users', label: 'Users & Approvals', icon: <Users className="h-4 w-4" /> },
          { id: 'modules', label: 'Module Toggles', icon: <Sliders className="h-4 w-4" /> },
          ...(isOwner
            ? [{ id: 'settings', label: 'System Settings', icon: <KeyRound className="h-4 w-4" /> }]
            : []),
          { id: 'audit', label: 'Audit Logs', icon: <ScrollText className="h-4 w-4" /> },
          {
            id: 'security',
            label: 'Security Events',
            icon: <AlertTriangle className="h-4 w-4" />,
          },
        ]}
      />

      {/* Users Tab */}
      {activeTab === 'users' && (
        <Card className="space-y-4">
          <CardHeader
            title="Registered Accounts & Access Governance"
            subtitle="Approve PENDING_APPROVAL accounts, adjust roles (OWNER only), or suspend compromised users"
          />

          <div className="max-w-md">
            <Input
              label="Search Users"
              placeholder="Filter by email or full name..."
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
            />
          </div>

          {usersQuery.isLoading ? (
            <Spinner label="Loading user accounts..." />
          ) : (
            <div className="divide-y divide-seq-border">
              {(usersQuery.data ?? []).map((u) => {
                const targetIsOwner = u.role === 'OWNER';
                return (
                  <div
                    key={u.id}
                    className="py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-seq-text">{u.fullName}</p>
                        <Badge variant={targetIsOwner ? 'accent' : 'indigo'}>{u.role}</Badge>
                        <Badge variant={u.isApproved ? 'success' : 'warning'}>
                          {u.isApproved ? 'Approved' : 'Pending Approval'}
                        </Badge>
                        {u.isSuspended && <Badge variant="danger">Suspended</Badge>}
                      </div>
                      <p className="text-xs text-seq-muted">
                        {u.email} • Joined {new Date(u.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    {!targetIsOwner && (
                      <div className="flex flex-wrap items-center gap-2">
                        {!u.isApproved && (
                          <Button
                            size="sm"
                            variant="primary"
                            isLoading={approveMutation.isPending}
                            onClick={() =>
                              approveMutation.mutate({ userId: u.id, isApproved: true })
                            }
                            leftIcon={<UserCheck className="h-3.5 w-3.5" />}
                          >
                            Approve User
                          </Button>
                        )}

                        {isOwner && u.isApproved && (
                          <div className="w-40">
                            <Select
                              aria-label={`Role for ${u.email}`}
                              value={u.role}
                              onChange={(e) =>
                                roleMutation.mutate({
                                  userId: u.id,
                                  role: e.target.value as Exclude<UserRole, 'OWNER'>,
                                })
                              }
                              options={[
                                { value: 'APPROVED_USER', label: 'APPROVED_USER' },
                                { value: 'ADMIN', label: 'ADMIN' },
                              ]}
                            />
                          </div>
                        )}

                        <Button
                          size="sm"
                          variant={u.isSuspended ? 'outline' : 'danger'}
                          onClick={() =>
                            suspendMutation.mutate({
                              userId: u.id,
                              suspended: !u.isSuspended,
                            })
                          }
                          leftIcon={<Ban className="h-3.5 w-3.5" />}
                        >
                          {u.isSuspended ? 'Unsuspend' : 'Suspend'}
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      )}
      {/* Modules Tab */}
      {activeTab === 'modules' && (
        <Card className="space-y-4">
          <CardHeader
            title="Runtime Feature & Module Switches"
            subtitle="Dynamically enable or disable platform subsystems across SEQUENCE-AI-BACKEND"
          />
          {modulesQuery.isLoading ? (
            <Spinner label="Loading module switches..." />
          ) : (
            <div className="divide-y divide-seq-border">
              {(modulesQuery.data ?? []).map((mod) => (
                <div
                  key={mod.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-seq-text">{mod.displayName}</p>
                      <Badge variant="neutral">{mod.moduleKey}</Badge>
                      <Badge variant={mod.isEnabled ? 'success' : 'danger'}>
                        {mod.isEnabled ? 'Enabled' : 'Disabled'}
                      </Badge>
                    </div>
                    {mod.description && (
                      <p className="text-xs text-seq-muted mt-0.5">{mod.description}</p>
                    )}
                  </div>
                  <Button
                    size="sm"
                    variant={mod.isEnabled ? 'outline' : 'primary'}
                    isLoading={toggleModuleMutation.isPending}
                    onClick={() =>
                      toggleModuleMutation.mutate({
                        moduleKey: mod.moduleKey,
                        isEnabled: !mod.isEnabled,
                      })
                    }
                  >
                    {mod.isEnabled ? 'Disable Module' : 'Enable Module'}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
      {/* System Settings Tab (OWNER only) */}
      {activeTab === 'settings' && isOwner && (
        <Card className="space-y-5">
          <CardHeader
            title="Encrypted System Configuration (OWNER Only)"
            subtitle="Secrets are encrypted with AES-256-GCM in PostgreSQL and masked on retrieval"
          />

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            <div className="md:col-span-3">
              <Input
                label="Config Key"
                placeholder="MAX_TOKENS_PER_REQUEST"
                value={settingKey}
                onChange={(e) => setSettingKey(e.target.value)}
              />
            </div>
            <div className="md:col-span-4">
              <Input
                label="Value"
                type={settingIsSecret ? 'password' : 'text'}
                placeholder="Configuration value..."
                value={settingValue}
                onChange={(e) => setSettingValue(e.target.value)}
              />
            </div>
            <div className="md:col-span-3">
              <Input
                label="Description (Optional)"
                placeholder="Notes..."
                value={settingDescription}
                onChange={(e) => setSettingDescription(e.target.value)}
              />
            </div>
            <div className="md:col-span-2">
              <Button
                className="w-full"
                isLoading={upsertSettingMutation.isPending}
                disabled={!settingKey.trim() || !settingValue.trim()}
                onClick={() => upsertSettingMutation.mutate()}
              >
                Save Setting
              </Button>
            </div>
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-seq-text cursor-pointer select-none">
            <input
              type="checkbox"
              checked={settingIsSecret}
              onChange={(e) => setSettingIsSecret(e.target.checked)}
              className="h-4 w-4 rounded border-seq-border bg-seq-canvas text-seq-accent"
            />
            <span>Store as encrypted secret (masked in UI and audit logs)</span>
          </label>

          {settingsQuery.isLoading ? (
            <Spinner label="Loading settings..." />
          ) : (
            <div className="divide-y divide-seq-border border-t border-seq-border pt-2">
              {(settingsQuery.data ?? []).map((setting) => (
                <div key={setting.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-semibold text-seq-accent">
                        {setting.key}
                      </span>
                      {setting.isSecret && <Badge variant="warning">Secret</Badge>}
                    </div>
                    {setting.description && (
                      <p className="text-xs text-seq-muted">{setting.description}</p>
                    )}
                  </div>
                  <span className="text-xs font-mono text-seq-text">{setting.value}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
      {/* Audit Logs Tab */}
      {activeTab === 'audit' && (
        <Card className="space-y-4">
          <CardHeader
            title="Immutable Platform Audit Trail"
            subtitle="Every privileged mutation, login, approval, and proposal action recorded in PostgreSQL"
          />

          {auditLogsQuery.isLoading ? (
            <Spinner label="Loading audit logs..." />
          ) : (
            <>
              <div className="divide-y divide-seq-border">
                {(auditLogsQuery.data?.items ?? []).map((log) => (
                  <div
                    key={log.id}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-semibold text-seq-text">{log.action}</span>
                        <Badge variant={log.status === 'SUCCESS' ? 'success' : 'danger'}>
                          {log.status}
                        </Badge>
                        <Badge variant="neutral">{log.resourceType}</Badge>
                      </div>
                      <p className="text-seq-muted">
                        Actor: {log.actor?.email || log.actorId || 'System'} • IP:{' '}
                        {log.ipAddress || 'n/a'}
                      </p>
                    </div>
                    <span className="text-seq-muted shrink-0">
                      {new Date(log.createdAt).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
              {auditLogsQuery.data && auditLogsQuery.data.pagination.totalPages > 1 && (
                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs text-seq-muted">
                    Page {auditLogsQuery.data.pagination.page} of{' '}
                    {auditLogsQuery.data.pagination.totalPages}
                  </span>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={auditPage <= 1}
                      onClick={() => setAuditPage((p) => Math.max(1, p - 1))}
                    >
                      Previous
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={auditPage >= auditLogsQuery.data.pagination.totalPages}
                      onClick={() => setAuditPage((p) => p + 1)}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </Card>
      )}
      {/* Security Events Tab */}
      {activeTab === 'security' && (
        <Card className="space-y-4">
          <CardHeader
            title="Security Telemetry & Anomaly Events"
            subtitle="Failed auth bursts, RBAC denials, sandbox blocks, and rate-limit events"
          />
          {securityEventsQuery.isLoading ? (
            <Spinner label="Loading security events..." />
          ) : (securityEventsQuery.data ?? []).length === 0 ? (
            <p className="text-xs text-seq-muted">No security events recorded.</p>
          ) : (
            <div className="divide-y divide-seq-border">
              {(securityEventsQuery.data ?? []).map((evt) => (
                <div
                  key={evt.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant={
                          evt.severity === 'CRITICAL' || evt.severity === 'HIGH'
                            ? 'danger'
                            : 'warning'
                        }
                      >
                        {evt.severity}
                      </Badge>
                      <span className="text-sm font-semibold text-seq-text">{evt.eventType}</span>
                      <Badge variant={evt.resolved ? 'success' : 'warning'}>
                        {evt.resolved ? 'Resolved' : 'Open'}
                      </Badge>
                    </div>
                    <p className="text-xs text-seq-muted">{evt.description}</p>
                    <p className="text-[11px] text-seq-muted">
                      IP: {evt.ipAddress || 'n/a'} • {new Date(evt.createdAt).toLocaleString()}
                    </p>
                  </div>
                  {!evt.resolved && (
                    <Button
                      size="sm"
                      variant="outline"
                      isLoading={resolveSecurityMutation.isPending}
                      onClick={() => resolveSecurityMutation.mutate(evt.id)}
                      leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                    >
                      Mark Resolved
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  );
};
