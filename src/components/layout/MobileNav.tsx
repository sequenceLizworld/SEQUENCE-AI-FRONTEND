import React, { useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { X, Terminal, Menu } from 'lucide-react';
import { cn } from '@/utils/cn';
import { env } from '@/config/env';
import { useUIStore } from '@/store/ui.store';
import type { UserRole } from '@/types/auth.types';
import { MOBILE_QUICK_ITEMS, NAV_SECTIONS, canAccessNavItem } from './navConfig';

export interface MobileNavProps {
  userRole?: UserRole;
}

export const MobileNav: React.FC<MobileNavProps> = ({ userRole }) => {
  const open = useUIStore((s) => s.mobileNavOpen);
  const setOpen = useUIStore((s) => s.setMobileNavOpen);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname, setOpen]);

  return (
    <>
      {/* Slide-Over Mobile & Tablet Drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />

          <div
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation menu"
            className="relative z-10 w-72 max-w-[85vw] bg-seq-surface border-r border-seq-border h-full flex flex-col"
          >
            <div className="h-16 px-4 flex items-center justify-between border-b border-seq-border">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-seq-accent/15 border border-seq-accent/40 flex items-center justify-center text-seq-accent">
                  <Terminal className="h-4 w-4" />
                </div>
                <span className="text-sm font-bold text-seq-text">{env.appName}</span>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 rounded-lg text-seq-muted hover:text-seq-text hover:bg-seq-elevated"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
              {NAV_SECTIONS.map((section) => {
                const visibleItems = section.items.filter((item) =>
                  canAccessNavItem(userRole, item.access)
                );
                if (visibleItems.length === 0) return null;

                return (
                  <div key={section.title} className="space-y-1">
                    <p className="px-2.5 text-[11px] font-semibold uppercase tracking-wider text-seq-muted/80">
                      {section.title}
                    </p>
                    {visibleItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <NavLink
                          key={item.id}
                          to={item.path}
                          end={item.path === '/'}
                          className={({ isActive }) =>
                            cn(
                              'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                              isActive
                                ? 'bg-seq-accent/15 text-seq-accent border border-seq-accent/30'
                                : 'text-seq-muted hover:text-seq-text hover:bg-seq-elevated'
                            )
                          }
                        >
                          <Icon className="h-4 w-4 shrink-0" />
                          <span>{item.label}</span>
                        </NavLink>
                      );
                    })}
                  </div>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Mobile Bottom Quick-Action Bar (< md) */}
      <nav
        aria-label="Mobile quick navigation"
        className="fixed bottom-0 inset-x-0 z-40 md:hidden border-t border-seq-border bg-seq-surface/95 backdrop-blur-md px-1 py-1.5"
      >
        <div className="grid grid-cols-6 gap-0.5">
          {MOBILE_QUICK_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.id}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  cn(
                    'flex flex-col items-center justify-center py-1 rounded-lg text-[10px] font-medium transition-colors min-h-[44px]',
                    isActive ? 'text-seq-accent' : 'text-seq-muted hover:text-seq-text'
                  )
                }
              >
                <Icon className="h-4 w-4 mb-0.5" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}

          <button
            type="button"
            onClick={() => setOpen(true)}
            className="flex flex-col items-center justify-center py-1 rounded-lg text-[10px] font-medium text-seq-muted hover:text-seq-text min-h-[44px]"
          >
            <Menu className="h-4 w-4 mb-0.5" />
            <span>All</span>
          </button>
        </div>
      </nav>
    </>
  );
};
