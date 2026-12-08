import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Terminal, Lock, Mail, ArrowRight } from 'lucide-react';
import { Button, Card, Input } from '@/components/ui';
import { ApiErrorAlert } from '@/components/feedback/ApiErrorAlert';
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
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              leftAddon={<Lock className="h-4 w-4" />}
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
