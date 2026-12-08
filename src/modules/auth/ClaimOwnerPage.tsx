import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ShieldCheck, KeyRound, Lock, Mail, User, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { AlertBanner, Badge, Button, Card, Input, Spinner } from '@/components/ui';
import { ApiErrorAlert } from '@/components/feedback/ApiErrorAlert';
import { authApi } from '@/api/endpoints/auth.api';
import { normalizeApiError, type ApiClientError } from '@/api/apiError';
import { useAuthStore } from '@/store/auth.store';
import { env } from '@/config/env';

const claimOwnerFormSchema = z
  .object({
    fullName: z.string().min(2, 'Full name must be at least 2 characters').max(120),
    email: z.string().email('Enter a valid Gmail or administrator email address'),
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
  const queryClient = useQueryClient();
  const login = useAuthStore((s) => s.login);
  const [claimError, setClaimError] = useState<ApiClientError | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showSecret, setShowSecret] = useState(false);

  const statusQuery = useQuery({
    queryKey: ['auth', 'bootstrap-status'],
    queryFn: () => authApi.getBootstrapStatus(),
    retry: false,
  });

  const {
    register,
    handleSubmit,
    resetField,
    formState: { errors, isSubmitting },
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

  const onSubmit = async (values: ClaimOwnerFormValues) => {
    setClaimError(null);
    const trimmedEmail = values.email.trim();
    const trimmedName = values.fullName.trim();

    try {
      await authApi.claimOwner({
        fullName: trimmedName,
        email: trimmedEmail,
        password: values.password,
        bootstrapSecret: values.bootstrapSecret,
      });

      resetField('bootstrapSecret');
      await queryClient.invalidateQueries({ queryKey: ['auth', 'bootstrap-status'] });

      await login({
        email: trimmedEmail,
        password: values.password,
      });

      resetField('password');
      resetField('confirmPassword');
      navigate('/', { replace: true });
    } catch (err) {
      resetField('bootstrapSecret');
      setClaimError(normalizeApiError(err));
    }
  };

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
    <div className="min-h-screen bg-seq-canvas flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg space-y-6">
        <Card className="p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <Badge variant="accent">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>One-Time First-Owner Initialization</span>
            </Badge>
            <h1 className="text-xl sm:text-2xl font-bold text-seq-text">
              Claim {env.appName} Owner Account
            </h1>
            <p className="text-xs sm:text-sm text-seq-muted leading-relaxed">
              Enter your Gmail/administrator email, a strong password, and the server{' '}
              <code className="text-seq-accent">OWNER_BOOTSTRAP_SECRET</code> to activate the
              single root Owner profile. Once created, this setup page permanently locks.
            </p>
          </div>

          {statusQuery.data && !statusQuery.data.claimAvailable && (
            <AlertBanner
              variant="warning"
              title="Server Bootstrap Secret Not Configured"
              description="Add OWNER_BOOTSTRAP_SECRET (32+ characters) to SEQUENCE-AI-BACKEND's .env file and restart the backend server before submitting."
            />
          )}

          <ApiErrorAlert error={claimError} />

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <Input
              label="Owner Full Name"
              placeholder="Your Full Name"
              leftAddon={<User className="h-4 w-4" />}
              error={errors.fullName?.message}
              {...register('fullName')}
            />

            <Input
              label="Owner Gmail / Email Address"
              type="email"
              autoComplete="email"
              placeholder="you@gmail.com"
              leftAddon={<Mail className="h-4 w-4" />}
              error={errors.email?.message}
              {...register('email')}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Password (Min 12 chars)"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Upper, lower, number & symbol"
                leftAddon={<Lock className="h-4 w-4" />}
                rightAddon={
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="text-seq-muted hover:text-seq-text focus:outline-none"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                }
                error={errors.password?.message}
                {...register('password')}
              />
              <Input
                label="Confirm Password"
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Repeat password"
                leftAddon={<Lock className="h-4 w-4" />}
                rightAddon={
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={
                      showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                    }
                    className="text-seq-muted hover:text-seq-text focus:outline-none"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                }
                error={errors.confirmPassword?.message}
                {...register('confirmPassword')}
              />
            </div>

            <Input
              label="Server Bootstrap Secret (OWNER_BOOTSTRAP_SECRET)"
              type={showSecret ? 'text' : 'password'}
              autoComplete="off"
              placeholder="Paste secret from SEQUENCE-AI-BACKEND .env"
              leftAddon={<KeyRound className="h-4 w-4" />}
              rightAddon={
                <button
                  type="button"
                  onClick={() => setShowSecret((prev) => !prev)}
                  aria-label={showSecret ? 'Hide bootstrap secret' : 'Show bootstrap secret'}
                  className="text-seq-muted hover:text-seq-text focus:outline-none"
                >
                  {showSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              }
              error={errors.bootstrapSecret?.message}
              {...register('bootstrapSecret')}
            />

            <Button
              type="submit"
              className="w-full"
              isLoading={isSubmitting}
              disabled={statusQuery.data?.claimAvailable === false || isSubmitting}
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              Claim Owner & Sign In
            </Button>
          </form>

          <div className="pt-3 border-t border-seq-border flex items-center justify-between text-xs text-seq-muted">
            <span>Already initialized?</span>
            <Link to="/login" className="text-seq-accent hover:underline font-medium">
              Sign in with Gmail & password
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
};
