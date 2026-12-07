import React from 'react';
import type { UserProfile } from '@/types/auth.types';
import { Sidebar } from './Sidebar';
import { MobileNav } from './MobileNav';
import { TopBar } from './TopBar';

export interface AppShellProps {
  user?: UserProfile | null;
  onLogout?: () => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ user, onLogout, children }) => {
  return (
    <div className="min-h-screen bg-seq-canvas text-seq-text flex">
      <Sidebar userRole={user?.role} />
      <MobileNav userRole={user?.role} />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar user={user} onLogout={onLogout} />

        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-8">
          {children}
        </main>
      </div>
    </div>
  );
};
