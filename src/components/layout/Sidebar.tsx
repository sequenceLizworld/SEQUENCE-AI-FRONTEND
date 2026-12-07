import React from 'react';
import { NavLink } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Terminal } from 'lucide-react';
import { cn } from '@/utils/cn';
import { env } from '@/config/env';
import { useUIStore } from '@/store/ui.store';
import type { UserRole } from '@/types/auth.types';
import { NAV_SECTIONS, canAccessNavItem } from './navConfig';

export interface SidebarProps {
  userRole?: UserRole;
}

export const Sidebar: React.FC<SidebarProps> = ({ userRole }) => {
  const collapsed = useUIStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useUIStore((s) => s.toggleSidebarCollapsed);

  return (
    <aside
      aria-label="Primary workspace navigation"
      className={cn(
        'hidden lg:flex flex-col shrink-0 border-r border-seq-border bg-seq-surface transition-all duration-200',
        collapsed ? 'w-[72px]' : 'w-64'
      )}
    >
      {/* Brand Header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-seq-border">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-9 w-9 rounded-lg bg-seq-accent/15 border border-seq-accent/40 flex items-center justify-center text-seq-accent shrink-0">
            <Terminal className="h-5 w-5" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-sm font-bold tracking-wide text-seq-text truncate">
                {env.appName}
              </p>
              <p className="text-[11px] text-seq-muted truncate">AI Operating System</p>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={toggleSidebar}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="p-1.5 rounded-lg text-seq-muted hover:text-seq-text hover:bg-seq-elevated transition-colors"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      {/* Navigation Sections */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-4 space-y-5">
        {NAV_SECTIONS.map((section) => {
          const visibleItems = section.items.filter((item) =>
            canAccessNavItem(userRole, item.access)
          );
          if (visibleItems.length === 0) return null;

          return (
            <div key={section.title} className="space-y-1">
              {!collapsed && (
                <p className="px-2.5 text-[11px] font-semibold uppercase tracking-wider text-seq-muted/80">
                  {section.title}
                </p>
              )}
              {visibleItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.id}
                    to={item.path}
                    end={item.path === '/'}
                    title={collapsed ? item.label : undefined}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors',
                        collapsed && 'justify-center px-2',
                        isActive
                          ? 'bg-seq-accent/15 text-seq-accent border border-seq-accent/30'
                          : 'text-seq-muted hover:text-seq-text hover:bg-seq-elevated/80 border border-transparent'
                      )
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </NavLink>
                );
              })}
            </div>
          );
        })}
      </nav>
    </aside>
  );
};
