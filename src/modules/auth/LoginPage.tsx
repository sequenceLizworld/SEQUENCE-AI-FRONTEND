import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery } from '@tanstack/react-query';
import { Terminal, Lock, Mail, ArrowRight, ShieldCheck, Eye, EyeOff } from 'lucide-react';
import { Button, Card, Input } from '@/components/ui';
import { ApiErrorAlert } from '@/components/feedback/ApiErrorAlert';
import { authApi } from '@/api/endpoints/auth.api';
import { normalizeApiError, type ApiClientError } from '@/api/apiError';
import { useAuthStore } from '@/store/auth.store';
import { env } from '@/config/env';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const login = useAuthStore((s) => s.login);
  const [apiError, setApiError] = useState<ApiClientError | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const bootstrapStatusQuery = useQuery({
    queryKey: ['auth', 'bootstrap-status'],
    queryFn: () => authApi.getBootstrapStatus(),
    retry: false,
  });

  const fromPath =
    (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || '/';

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setApiError(null);
    try {
      const user = await login(values);
      if (!user.isApproved || user.role === 'PENDING_APPROVAL') {
        navigate('/pending-approval', { replace: true });
      } else {
        navigate(fromPath, { replace: true });
      }
    } catch (err) {
      const normalized = normalizeApiError(err);
      if (normalized.code === 'ACCOUNT_PENDING_APPROVAL') {
        navigate('/pending-approval', { replace: true });
        return;
      }
      setApiError(normalized);
    }
  };

  return (
    <div className="min-h-screen bg-seq-canvas flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-seq-accent/15 border border-seq-accent/40 text-seq-accent mx-auto">
            <Terminal className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-seq-text">{env.appName}</h1>
          <p className="text-xs sm:text-sm text-seq-muted">
            Sign in to the private AI operating environment
          </p>
        </div>

        <Card className="p-6 sm:p-7 space-y-5">
          {bootstrapStatusQuery.data?.ownerExists === false && (
            <div className="rounded-xl border border-seq-accent/40 bg-seq-accent/10 p-3.5 text-xs space-y-1.5">
              <div className="flex items-center gap-1.5 font-semibold text-seq-text">
                <ShieldCheck className="h-4 w-4 text-seq-accent shrink-0" />
                <span>First-Time Platform Owner Setup</span>
              </div>
              <p className="text-seq-muted leading-relaxed">
                No Owner account exists yet. Complete the one-time Owner setup to activate the root
                administrator profile.
              </p>
              <Link
                to="/claim-owner"
                className="inline-block font-semibold text-seq-accent hover:underline"
              >
                Claim Platform Owner Account →
              </Link>
            </div>
          )}

          <ApiErrorAlert error={apiError} />

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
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
              autoComplete="current-password"
              placeholder="Enter your password"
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

            <Button
              type="submit"
              className="w-full"
              isLoading={isSubmitting}
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              Sign In
            </Button>
          </form>

          <div className="pt-4 border-t border-seq-border text-center text-xs text-seq-muted">
            Need an operator account?{' '}
            <Link to="/register" className="text-seq-accent font-medium hover:underline">
              Request access
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
};
