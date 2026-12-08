import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Laptop, Shield, Trash2, KeyRound, UserCheck, LogOut } from 'lucide-react';
import { PageHeader } from '@/components/layout';
import { AlertBanner, Badge, Button, Card, CardHeader, Input, Spinner } from '@/components/ui';
import { ApiErrorAlert } from '@/components/feedback/ApiErrorAlert';
import { authApi } from '@/api/endpoints/auth.api';
import { usersApi } from '@/api/endpoints/users.api';
import { normalizeApiError, type ApiClientError } from '@/api/apiError';
import { useAuthStore } from '@/store/auth.store';

const profileSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters').max(120),
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z
      .string()
      .min(10, 'New password must be at least 10 characters')
      .regex(/[A-Z]/, 'Must contain an uppercase letter')
      .regex(/[a-z]/, 'Must contain a lowercase letter')
      .regex(/[0-9]/, 'Must contain a number')
      .regex(/[^A-Za-z0-9]/, 'Must contain a special character'),
    confirmNewPassword: z.string().min(1, 'Confirm your new password'),
  })
  .refine((d) => d.newPassword === d.confirmNewPassword, {
    message: 'New passwords do not match',
    path: ['confirmNewPassword'],
  });

type ProfileFormValues = z.infer<typeof profileSchema>;
type PasswordFormValues = z.infer<typeof passwordSchema>;

export const ProfileAndSessionsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { user, setUser, logoutAll } = useAuthStore();
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [actionError, setActionError] = useState<ApiClientError | null>(null);

  const sessionsQuery = useQuery({
    queryKey: ['users', 'sessions'],
    queryFn: () => usersApi.listSessions(),
  });

  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: user?.fullName ?? '',
    },
  });

  const passwordForm = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmNewPassword: '',
    },
  });

  const updateProfileMutation = useMutation({
    mutationFn: (values: ProfileFormValues) => usersApi.updateProfile(values),
    onSuccess: (updated) => {
      setUser(updated);
      setProfileSuccess('Profile details updated.');
      setActionError(null);
    },
    onError: (err) => {
      setProfileSuccess(null);
      setActionError(normalizeApiError(err));
    },
  });

  const changePasswordMutation = useMutation({
    mutationFn: (values: PasswordFormValues) =>
      authApi.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      }),
    onSuccess: () => {
      passwordForm.reset();
      setPasswordSuccess('Password updated successfully. Other sessions have been revoked.');
      setActionError(null);
      queryClient.invalidateQueries({ queryKey: ['users', 'sessions'] });
    },
    onError: (err) => {
      setPasswordSuccess(null);
      setActionError(normalizeApiError(err));
    },
  });

  const revokeSessionMutation = useMutation({
    mutationFn: (sessionId: string) => usersApi.revokeSession(sessionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users', 'sessions'] });
    },
    onError: (err) => {
      setActionError(normalizeApiError(err));
    },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Account & Security Sessions"
        description="Manage your operator identity, password credentials, and active PostgreSQL login sessions."
        badge={
          user && (
            <Badge variant={user.role === 'OWNER' ? 'accent' : 'indigo'}>
              <Shield className="h-3 w-3" />
              <span>{user.role}</span>
            </Badge>
          )
        }
      />

      <ApiErrorAlert error={actionError} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profile Card */}
        <Card>
          <CardHeader
            title="Operator Profile"
            subtitle="Update display name stored on your SEQUENCE AI account"
          />

          {profileSuccess && (
            <AlertBanner variant="success" title={profileSuccess} className="mb-4" />
          )}

          <form
            onSubmit={profileForm.handleSubmit((vals) => updateProfileMutation.mutate(vals))}
            className="space-y-4"
          >
            <Input
              label="Email Address"
              value={user?.email ?? ''}
              disabled
              hint="Primary account email is managed by platform governance."
            />

            <Input
              label="Full Name"
              error={profileForm.formState.errors.fullName?.message}
              {...profileForm.register('fullName')}
            />

            <Button
              type="submit"
              isLoading={updateProfileMutation.isPending}
              leftIcon={<UserCheck className="h-4 w-4" />}
            >
              Save Profile
            </Button>
          </form>
        </Card>

        {/* Password Change Card */}
        <Card>
          <CardHeader
            title="Change Password"
            subtitle="Enforces Argon2id hashing and revokes other active sessions"
          />

          {passwordSuccess && (
            <AlertBanner variant="success" title={passwordSuccess} className="mb-4" />
          )}

          <form
            onSubmit={passwordForm.handleSubmit((vals) => changePasswordMutation.mutate(vals))}
            className="space-y-4"
          >
            <Input
              label="Current Password"
              type="password"
              autoComplete="current-password"
              error={passwordForm.formState.errors.currentPassword?.message}
              {...passwordForm.register('currentPassword')}
            />

            <Input
              label="New Password"
              type="password"
              autoComplete="new-password"
              error={passwordForm.formState.errors.newPassword?.message}
              {...passwordForm.register('newPassword')}
            />

            <Input
              label="Confirm New Password"
              type="password"
              autoComplete="new-password"
              error={passwordForm.formState.errors.confirmNewPassword?.message}
              {...passwordForm.register('confirmNewPassword')}
            />

            <Button
              type="submit"
              variant="secondary"
              isLoading={changePasswordMutation.isPending}
              leftIcon={<KeyRound className="h-4 w-4" />}
            >
              Update Password
            </Button>
          </form>
        </Card>
      </div>

      {/* Active Sessions Card */}
      <Card>
        <CardHeader
          title="Active Login Sessions"
          subtitle="Sessions tracked in PostgreSQL for refresh-token rotation"
          action={
            <Button
              variant="danger"
              size="sm"
              onClick={() => logoutAll()}
              leftIcon={<LogOut className="h-3.5 w-3.5" />}
            >
              Sign Out All Devices
            </Button>
          }
        />

        {sessionsQuery.isLoading ? (
          <Spinner label="Loading active sessions..." />
        ) : sessionsQuery.data && sessionsQuery.data.length > 0 ? (
          <div className="divide-y divide-seq-border">
            {sessionsQuery.data.map((session) => (
              <div
                key={session.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <Laptop className="h-5 w-5 text-seq-accent shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-medium text-seq-text truncate">
                        {session.userAgent || 'Unknown Client'}
                      </p>
                      {session.isCurrent && <Badge variant="success">Current Session</Badge>}
                    </div>
                    <p className="text-xs text-seq-muted mt-0.5">
                      IP: {session.ipAddress || 'Unknown'} • Created:{' '}
                      {new Date(session.createdAt).toLocaleString()} • Expires:{' '}
                      {new Date(session.expiresAt).toLocaleString()}
                    </p>
                  </div>
                </div>

                {!session.isCurrent && (
                  <Button
                    variant="outline"
                    size="sm"
                    isLoading={revokeSessionMutation.isPending}
                    onClick={() => revokeSessionMutation.mutate(session.id)}
                    leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                  >
                    Revoke
                  </Button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-seq-muted">No active sessions returned by backend.</p>
        )}
      </Card>
    </div>
  );
};
