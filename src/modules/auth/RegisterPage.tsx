import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Terminal, Lock, Mail, User, ShieldCheck } from 'lucide-react';
import { AlertBanner, Button, Card, Input } from '@/components/ui';
import { ApiErrorAlert } from '@/components/feedback/ApiErrorAlert';
import { normalizeApiError, type ApiClientError } from '@/api/apiError';
import { useAuthStore } from '@/store/auth.store';
import { env } from '@/config/env';

const registerSchema = z
  .object({
    fullName: z.string().min(2, 'Full name must be at least 2 characters').max(120),
    email: z.string().email('Enter a valid email address'),
    password: z
      .string()
      .min(10, 'Password must be at least 10 characters')
      .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
      .regex(/[a-z]/, 'Must contain at least one lowercase letter')
      .regex(/[0-9]/, 'Must contain at least one number')
      .regex(/[^A-Za-z0-9]/, 'Must contain at least one special character'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const registerUser = useAuthStore((s) => s.register);
  const [apiError, setApiError] = useState<ApiClientError | null>(null);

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
      const created = await registerUser({
        fullName: values.fullName,
        email: values.email,
        password: values.password,
      });

      if (created.isApproved) {
        navigate('/login', { replace: true });
      } else {
        navigate('/pending-approval', { replace: true });
      }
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
            Request {env.appName} Access
          </h1>
          <p className="text-xs sm:text-sm text-seq-muted">
            Accounts require Owner or Admin approval before workspace activation
          </p>
        </div>

        <Card className="p-6 sm:p-7 space-y-5">
          <AlertBanner
            variant="info"
            title="Owner Governance Policy"
            description="New accounts are created in PENDING_APPROVAL state until approved by the platform Owner or an Admin."
          />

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
              type="password"
              autoComplete="new-password"
              placeholder="Minimum 10 chars, mixed case, number & symbol"
              leftAddon={<Lock className="h-4 w-4" />}
              error={errors.password?.message}
              {...register('password')}
            />

            <Input
              label="Confirm Password"
              type="password"
              autoComplete="new-password"
              placeholder="Re-enter password"
              leftAddon={<ShieldCheck className="h-4 w-4" />}
              error={errors.confirmPassword?.message}
              {...register('confirmPassword')}
            />

            <Button type="submit" className="w-full" isLoading={isSubmitting}>
              Create Account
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
