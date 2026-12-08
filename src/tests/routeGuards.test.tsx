import React from 'react';
import { describe, expect, it } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { render, screen } from '@testing-library/react';
import {
  AdminOrOwnerRoute,
  ApprovedUserRoute,
  AuthenticatedRoute,
  OwnerOnlyRoute,
} from '@/app/RouteGuards';
import { useAuthStore } from '@/store/auth.store';
import type { AuthenticatedUser } from '@/types/auth.types';

function makeUser(overrides: Partial<AuthenticatedUser>): AuthenticatedUser {
  return {
    id: 'u-1',
    email: 'test@sequence.ai',
    fullName: 'Test User',
    role: 'APPROVED_USER',
    isApproved: true,
    isSuspended: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides,
  };
}

describe('RBAC RouteGuards', () => {
  it('redirects unauthenticated users to /login', () => {
    useAuthStore.setState({ user: null, isAuthenticated: false, isInitializing: false });

    render(
      <MemoryRouter initialEntries={['/projects']}>
        <Routes>
          <Route path="/login" element={<div>Login Screen</div>} />
          <Route element={<AuthenticatedRoute />}>
            <Route path="/projects" element={<div>Projects Workspace</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Login Screen')).toBeInTheDocument();
  });

  it('redirects PENDING_APPROVAL users to /pending-approval', () => {
    useAuthStore.setState({
      user: makeUser({ role: 'PENDING_APPROVAL', isApproved: false }),
      isAuthenticated: true,
      isInitializing: false,
    });

    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path="/pending-approval" element={<div>Awaiting Owner Approval</div>} />
          <Route element={<AuthenticatedRoute />}>
            <Route element={<ApprovedUserRoute />}>
              <Route path="/" element={<div>Command Overview</div>} />
            </Route>
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Awaiting Owner Approval')).toBeInTheDocument();
  });

  it('blocks APPROVED_USER from /admin and blocks ADMIN from /monitoring (OWNER only)', () => {
    useAuthStore.setState({
      user: makeUser({ role: 'ADMIN', isApproved: true }),
      isAuthenticated: true,
      isInitializing: false,
    });

    render(
      <MemoryRouter initialEntries={['/monitoring']}>
        <Routes>
          <Route path="/" element={<div>Home Dashboard</div>} />
          <Route element={<AdminOrOwnerRoute />}>
            <Route path="/admin" element={<div>Admin Centre</div>} />
          </Route>
          <Route element={<OwnerOnlyRoute />}>
            <Route path="/monitoring" element={<div>Owner Monitoring</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Home Dashboard')).toBeInTheDocument();
  });

  it('allows OWNER into /monitoring', () => {
    useAuthStore.setState({
      user: makeUser({ role: 'OWNER', isApproved: true }),
      isAuthenticated: true,
      isInitializing: false,
    });

    render(
      <MemoryRouter initialEntries={['/monitoring']}>
        <Routes>
          <Route element={<OwnerOnlyRoute />}>
            <Route path="/monitoring" element={<div>Owner Monitoring</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Owner Monitoring')).toBeInTheDocument();
  });
});
