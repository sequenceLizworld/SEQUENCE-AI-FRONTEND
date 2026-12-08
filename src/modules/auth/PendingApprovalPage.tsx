import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldAlert, LogOut, ArrowLeft } from 'lucide-react';
import { AlertBanner, Badge, Button, Card } from '@/components/ui';
import { useAuthStore } from '@/store/auth.store';
import { env } from '@/config/env';

export const PendingApprovalPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, pendingRegistrationEmail, logout, clearPendingRegistration } =
    useAuthStore();

  const displayEmail = user?.email || pendingRegistrationEmail;

  const handleReturnToLogin = async () => {
    if (isAuthenticated) {
      await logout();
    } else {
      clearPendingRegistration();
    }
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-seq-canvas flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        <Card className="p-6 sm:p-8 space-y-6">
          <div className="flex items-start gap-4">
            <div className="h-12 w-12 rounded-2xl bg-amber-950/80 border border-amber-800/70 flex items-center justify-center text-seq-warning shrink-0">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold text-seq-text">Account Awaiting Approval</h1>
                <Badge variant="warning">PENDING_APPROVAL</Badge>
              </div>
              <p className="text-xs sm:text-sm text-seq-muted leading-relaxed">
                Your {env.appName} registration has been recorded
                {displayEmail ? ` for ${displayEmail}` : ''}. Access to AI workspaces, projects,
                and repositories remains locked until the platform Owner or an Admin approves your
                account.
              </p>
            </div>
          </div>

          <AlertBanner
            variant="info"
            title="What Happens Next"
            description="Once an Owner or Admin approves your account in the Super Admin Command Centre, return to the sign-in screen and log in with your credentials."
          />

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-seq-border">
            <Button
              variant="outline"
              onClick={handleReturnToLogin}
              leftIcon={isAuthenticated ? <LogOut className="h-4 w-4" /> : <ArrowLeft className="h-4 w-4" />}
              className="w-full sm:w-auto"
            >
              {isAuthenticated ? 'Sign Out & Return to Login' : 'Back to Sign In'}
            </Button>

            <Link
              to="/login"
              className="text-xs text-seq-accent hover:underline font-medium"
            >
              Try signing in again
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
};
