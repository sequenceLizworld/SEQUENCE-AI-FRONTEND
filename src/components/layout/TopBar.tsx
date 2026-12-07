import React from 'react';
import { Link } from 'react-router-dom';
import { Menu, LogOut, Shield, User as UserIcon } from 'lucide-react';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { env } from '@/config/env';
import { useUIStore } from '@/store/ui.store';
import type { UserProfile, UserRole } from '@/types/auth.types';

export interface TopBarProps {
  user?: UserProfile | null;
  onLogout?: () => void;
}

const roleBadgeVariant: Record<UserRole, BadgeVariant> = {
  OWNER: 'accent',
  ADMIN: 'indigo',
  APPROVED_USER: 'success',
  PENDING_APPROVAL: 'warning',
};

export const TopBar: React.FC<TopBarProps> = ({ user, onLogout }) => {
  const setMobileNavOpen = useUIStore((s) => s.setMobileNavOpen);

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-seq-border bg-seq-surface/95 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={() => setMobileNavOpen(true)}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 rounded-lg text-seq-muted hover:text-seq-text hover:bg-seq-elevated transition-colors"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2 min-w-0">
          <span className="lg:hidden text-sm font-bold tracking-wide text-seq-text truncate">
            {env.appName}
          </span>
          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-seq-muted">
            <span className="h-2 w-2 rounded-full bg-seq-success" />
            <span>API v1 Connected</span>
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        {user && (
          <>
            <Badge variant={roleBadgeVariant[user.role]}>
              <Shield className="h-3 w-3" />
              <span>{user.role}</span>
            </Badge>

            <Link
              to="/settings"
              className="inline-flex items-center gap-2 rounded-lg border border-seq-border bg-seq-canvas/80 px-2.5 py-1.5 text-xs text-seq-text hover:bg-seq-elevated transition-colors"
            >
              <UserIcon className="h-3.5 w-3.5 text-seq-accent" />
              <span className="hidden sm:inline max-w-[140px] truncate">{user.fullName}</span>
            </Link>

            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                aria-label="Sign out"
                title="Sign out"
                className="p-2 rounded-lg text-seq-muted hover:text-seq-danger hover:bg-seq-elevated transition-colors"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </>
        )}
      </div>
    </header>
  );
};
