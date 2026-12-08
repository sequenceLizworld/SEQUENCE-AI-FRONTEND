import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery } from '@tanstack/react-query';
import {
  Terminal,
  Lock,
  Mail,
  User,
  ArrowRight,
  ShieldAlert,
  ShieldCheck,
  Eye,
  EyeOff,
} from 'lucide-react';
import { Button, Card, Input } from '@/components/ui';
import { ApiErrorAlert } from '@/components/feedback/ApiErrorAlert';
import { authApi } from '@/api/endpoints/auth.api';
import { normalizeApiError, type ApiClientError } from '@/api/apiError';
import { env } from '@/config/env';

const registerSchema = z
  .object({
    fullName: z.string().min(2, 'Full name must be at least 2 characters').max(120),
    email: z.string().email('Enter a valid email address'),
    password: z
      .string()
      .min(10, 'Password must be at least 10 characters')
      .regex(/[A-Z]/, 'Include at least one uppercase letter')
      .regex(/[a-z]/, 'Include at least one lowercase letter')
      .regex(/[0-9]/, 'Include at least one number'),
    confirmPassword: z.string(),
  })
  .refine((vals) => vals.password === vals.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const [apiError, setApiError] = useState<ApiClientError | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const bootstrapStatusQuery = useQuery({
    queryKey: ['auth', 'bootstrap-status'],
    queryFn: () => authApi.getBootstrapStatus(),
    retry: false,
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setApiError(null);
    try {
      await authApi.register({
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        password: values.password,
      });
      navigate('/pending-approval', {
        replace: true,
        state: { email: values.email.trim(), justRegistered: true },
      });
    } catch (err) {
      setApiError(normalizeApiError(err));
    }
  };

  return (
    <div className="min-h-screen bg-seq-canvas flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-seq-accent/15 border border-seq-accent/40 text-seq-accent mx-auto">
            <Terminal className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-seq-text">
            Request Operator Access
          </h1>
          <p className="text-xs sm:text-sm text-seq-muted">
            Create an account for {env.appName}
          </p>
        </div>

        <Card className="p-6 sm:p-7 space-y-5">
          <div className="rounded-xl border border-seq-border bg-seq-canvas/80 p-3 flex items-start gap-2.5 text-xs text-seq-muted">
            <ShieldAlert className="h-4 w-4 text-seq-warning shrink-0 mt-0.5" />
            <div className="space-y-1.5">
              <p>
                <span className="font-semibold text-seq-text">Owner Governance Policy:</span> New
                accounts are created in <code className="text-seq-warning">PENDING_APPROVAL</code>{' '}
                state until approved by the platform Owner or an Admin.
              </p>
              {bootstrapStatusQuery.data?.ownerExists === false && (
                <p className="pt-1 border-t border-seq-border/60">
                  <Link
                    to="/claim-owner"
                    className="inline-flex items-center gap-1 font-semibold text-seq-accent hover:underline"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>First-time setup? Claim Platform Owner Account →</span>
                  </Link>
                </p>
              )}
            </div>
          </div>

          <ApiErrorAlert error={apiError} />

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <Input
              label="Full Name"
              type="text"
              autoComplete="name"
              placeholder="Ada Lovelace"
              leftAddon={<User className="h-4 w-4" />}
              error={errors.fullName?.message}
              {...register('fullName')}
            />

            <Input
              label="Email Address"
              type="email"
              autoComplete="email"
              placeholder="operator@sequence-ai.local"
              leftAddon={<Mail className="h-4 w-4" />}
              error={errors.email?.message}
              {...register('email')}
            />

            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Min 10 chars, upper, lower & number"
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
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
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

            <Button
              type="submit"
              className="w-full"
              isLoading={isSubmitting}
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              Submit Access Request
            </Button>
          </form>

          <div className="pt-4 border-t border-seq-border text-center text-xs text-seq-muted">
            Already approved?{' '}
            <Link to="/login" className="text-seq-accent font-medium hover:underline">
              Sign in
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
};
