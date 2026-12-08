import React from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import { ShieldCheck, KeyRound, Lock } from 'lucide-react';
import { AlertBanner, Badge, Button, Card, Input, Spinner } from '@/components/ui';
import { ApiErrorAlert } from '@/components/feedback/ApiErrorAlert';
import { authApi } from '@/api/endpoints/auth.api';
import { normalizeApiError, type ApiClientError } from '@/api/apiError';
import { useAuthStore } from '@/store/auth.store';

const claimOwnerFormSchema = z
  .object({
    fullName: z.string().min(2, 'Full name must be at least 2 characters').max(120),
    email: z.string().email('Enter a valid administrator email address'),
    password: z
      .string()
      .min(12, 'Owner password must be at least 12 characters')
      .regex(/[A-Z]/, 'Include at least one uppercase letter')
      .regex(/[a-z]/, 'Include at least one lowercase letter')
      .regex(/[0-9]/, 'Include at least one number')
      .regex(/[^A-Za-z0-9]/, 'Include at least one special character'),
    confirmPassword: z.string(),
    bootstrapSecret: z.string().min(16, 'Enter the server OWNER_BOOTSTRAP_SECRET'),
  })
  .refine((vals) => vals.password === vals.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type ClaimOwnerFormValues = z.infer<typeof claimOwnerFormSchema>;

export const ClaimOwnerPage: React.FC = () => {
  const navigate = useNavigate();
  const setAuthenticatedSession = useAuthStore((s) => s.setAuthenticatedSession);
  const [claimError, setClaimError] = React.useState<ApiClientError | null>(null);

  const statusQuery = useQuery({
    queryKey: ['auth', 'bootstrap-status'],
    queryFn: () => authApi.getBootstrapStatus(),
    retry: false,
  });

  const {
    register,
    handleSubmit,
    resetField,
    formState: { errors },
  } = useForm<ClaimOwnerFormValues>({
    resolver: zodResolver(claimOwnerFormSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
      bootstrapSecret: '',
    },
  });

  const claimMutation = useMutation({
    mutationFn: (values: ClaimOwnerFormValues) =>
      authApi.claimOwner({
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        password: values.password,
        bootstrapSecret: values.bootstrapSecret,
      }),
    onSuccess: (session) => {
      resetField('bootstrapSecret');
      resetField('password');
      resetField('confirmPassword');
      setClaimError(null);
      setAuthenticatedSession(session.user);
      navigate('/', { replace: true });
    },
    onError: (err) => {
      resetField('bootstrapSecret');
      setClaimError(normalizeApiError(err));
    },
  });

  if (statusQuery.isLoading) {
    return (
      <div className="min-h-screen bg-seq-canvas flex items-center justify-center p-4">
        <Spinner size="lg" label="Verifying platform Owner bootstrap status..." />
      </div>
    );
  }

  if (statusQuery.data?.ownerExists) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-seq-canvas flex items-center justify-center p-4">
      <Card className="w-full max-w-lg p-6 sm:p-8 space-y-6">
        <div className="space-y-2">
          <Badge variant="accent">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>One-Time First-Owner Initialization</span>
          </Badge>
          <h1 className="text-xl sm:text-2xl font-bold text-seq-text">
            Claim Platform Owner Account
          </h1>
          <p className="text-xs sm:text-sm text-seq-muted leading-relaxed">
            No platform Owner exists yet. Enter the server{' '}
            <code className="text-seq-accent">OWNER_BOOTSTRAP_SECRET</code> to create the single
            root Owner account. Once created, this setup page permanently locks.
          </p>
        </div>

        {statusQuery.data && !statusQuery.data.claimAvailable && (
          <AlertBanner
            variant="warning"
            title="Server Bootstrap Secret Not Configured"
            description="Set OWNER_BOOTSTRAP_SECRET (32+ characters) in SEQUENCE-AI-BACKEND's .env file and restart the backend server."
          />
        )}

        <ApiErrorAlert error={claimError} />

        <form
          onSubmit={handleSubmit((vals) => claimMutation.mutate(vals))}
          className="space-y-4"
          noValidate
        >
          <Input
            label="Owner Full Name"
            placeholder="System Owner"
            error={errors.fullName?.message}
            {...register('fullName')}
          />

          <Input
            label="Owner Email Address"
            type="email"
            autoComplete="email"
            placeholder="owner@yourdomain.com"
            error={errors.email?.message}
            {...register('email')}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Strong Password (Min 12 chars)"
              type="password"
              autoComplete="new-password"
              error={errors.password?.message}
              {...register('password')}
            />
            <Input
              label="Confirm Password"
              type="password"
              autoComplete="new-password"
              error={errors.confirmPassword?.message}
              {...register('confirmPassword')}
            />
          </div>

          <Input
            label="Server Bootstrap Secret (OWNER_BOOTSTRAP_SECRET)"
            type="password"
            autoComplete="off"
            placeholder="Paste 32+ char secret from backend .env"
            leftAddon={<KeyRound className="h-4 w-4" />}
            error={errors.bootstrapSecret?.message}
            {...register('bootstrapSecret')}
          />

          <Button
            type="submit"
            className="w-full"
            isLoading={claimMutation.isPending}
            disabled={statusQuery.data?.claimAvailable === false || claimMutation.isPending}
            leftIcon={<Lock className="h-4 w-4" />}
          >
            Initialize & Sign In as Platform Owner
          </Button>
        </form>

        <div className="pt-3 border-t border-seq-border flex items-center justify-between text-xs text-seq-muted">
          <span>Already initialized?</span>
          <Link to="/login" className="text-seq-accent hover:underline font-medium">
            Sign in to SEQUENCE AI
          </Link>
        </div>
      </Card>
    </div>
  );
};
