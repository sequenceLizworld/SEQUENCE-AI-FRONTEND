import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Spinner } from '@/components/ui/Spinner';
import { useAuthStore } from '@/store/auth.store';

const FullscreenAuthLoader: React.FC = () => (
  <div className="min-h-screen bg-seq-canvas flex items-center justify-center p-6">
    <Spinner size="lg" label="Verifying SEQUENCE AI session..." />
  </div>
);

export const PublicOnlyRoute: React.FC = () => {
  const { isAuthenticated, isInitializing, user } = useAuthStore();

  if (isInitializing) {
    return <FullscreenAuthLoader />;
  }

  if (isAuthenticated && user) {
    if (!user.isApproved || user.role === 'PENDING_APPROVAL') {
      return <Navigate to="/pending-approval" replace />;
    }
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export const AuthenticatedRoute: React.FC = () => {
  const { isAuthenticated, isInitializing } = useAuthStore();
  const location = useLocation();

  if (isInitializing) {
    return <FullscreenAuthLoader />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
};

export const ApprovedUserRoute: React.FC = () => {
  const { isAuthenticated, isInitializing, user } = useAuthStore();
  const location = useLocation();

  if (isInitializing) {
    return <FullscreenAuthLoader />;
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!user.isApproved || user.role === 'PENDING_APPROVAL') {
    return <Navigate to="/pending-approval" replace />;
  }

  return <Outlet />;
};

export const AdminOrOwnerRoute: React.FC = () => {
  const { user, isInitializing } = useAuthStore();

  if (isInitializing) {
    return <FullscreenAuthLoader />;
  }

  if (!user || (user.role !== 'OWNER' && user.role !== 'ADMIN')) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export const OwnerOnlyRoute: React.FC = () => {
  const { user, isInitializing } = useAuthStore();

  if (isInitializing) {
    return <FullscreenAuthLoader />;
  }

  if (!user || user.role !== 'OWNER') {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};
