import type { LucideIcon } from 'lucide-react';
import {
  LayoutDashboard,
  MessageSquare,
  BrainCircuit,
  Database,
  FolderKanban,
  Globe,
  Smartphone,
  Code2,
  GitBranch,
  Compass,
  Cpu,
  Wrench,
  Activity,
  CreditCard,
  ShieldAlert,
  Settings,
} from 'lucide-react';
import type { UserRole } from '@/types/auth.types';

export type NavAccessLevel = 'APPROVED_USER' | 'ADMIN_OR_OWNER' | 'OWNER_ONLY';

export interface NavItem {
  id: string;
  label: string;
  path: string;
  icon: LucideIcon;
  access: NavAccessLevel;
  badge?: string;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export const NAV_SECTIONS: NavSection[] = [
  {
    title: 'Command',
    items: [
      {
        id: 'dashboard',
        label: 'Command Overview',
        path: '/',
        icon: LayoutDashboard,
        access: 'APPROVED_USER',
      },
      {
        id: 'chat',
        label: 'AI Chat',
        path: '/chat',
        icon: MessageSquare,
        access: 'APPROVED_USER',
      },
      {
        id: 'brain',
        label: 'AI Brain & Plans',
        path: '/brain',
        icon: BrainCircuit,
        access: 'APPROVED_USER',
      },
      {
        id: 'memory',
        label: 'Persistent Memory',
        path: '/memory',
        icon: Database,
        access: 'APPROVED_USER',
      },
    ],
  },
  {
    title: 'Engineering',
    items: [
      {
        id: 'projects',
        label: 'Projects Workspace',
        path: '/projects',
        icon: FolderKanban,
        access: 'APPROVED_USER',
      },
      {
        id: 'studio-website',
        label: 'Website Studio',
        path: '/studios/website',
        icon: Globe,
        access: 'APPROVED_USER',
      },
      {
        id: 'studio-mobile',
        label: 'Mobile App Studio',
        path: '/studios/mobile',
        icon: Smartphone,
        access: 'APPROVED_USER',
      },
      {
        id: 'swe',
        label: 'Software Engineering',
        path: '/swe',
        icon: Code2,
        access: 'APPROVED_USER',
      },
      {
        id: 'github',
        label: 'GitHub Centre',
        path: '/github',
        icon: GitBranch,
        access: 'APPROVED_USER',
      },
    ],
  },
  {
    title: 'Ecosystem',
    items: [
      {
        id: 'tech-discovery',
        label: 'Tech Discovery',
        path: '/tech-discovery',
        icon: Compass,
        access: 'APPROVED_USER',
      },
      {
        id: 'ai-providers',
        label: 'AI Providers & APIs',
        path: '/ai-providers',
        icon: Cpu,
        access: 'APPROVED_USER',
      },
      {
        id: 'subscriptions',
        label: 'Plans & Billing',
        path: '/subscriptions',
        icon: CreditCard,
        access: 'APPROVED_USER',
      },
    ],
  },
  {
    title: 'Governance',
    items: [
      {
        id: 'self-dev',
        label: 'Self-Development',
        path: '/self-dev',
        icon: Wrench,
        access: 'ADMIN_OR_OWNER',
      },
      {
        id: 'monitoring',
        label: 'System Monitoring',
        path: '/monitoring',
        icon: Activity,
        access: 'OWNER_ONLY',
      },
      {
        id: 'admin',
        label: 'Super Admin',
        path: '/admin',
        icon: ShieldAlert,
        access: 'ADMIN_OR_OWNER',
      },
      {
        id: 'settings',
        label: 'Account & Sessions',
        path: '/settings',
        icon: Settings,
        access: 'APPROVED_USER',
      },
    ],
  },
];

export const MOBILE_QUICK_ITEMS: NavItem[] = [
  {
    id: 'm-dashboard',
    label: 'Home',
    path: '/',
    icon: LayoutDashboard,
    access: 'APPROVED_USER',
  },
  {
    id: 'm-chat',
    label: 'Chat',
    path: '/chat',
    icon: MessageSquare,
    access: 'APPROVED_USER',
  },
  {
    id: 'm-brain',
    label: 'Brain',
    path: '/brain',
    icon: BrainCircuit,
    access: 'APPROVED_USER',
  },
  {
    id: 'm-projects',
    label: 'Projects',
    path: '/projects',
    icon: FolderKanban,
    access: 'APPROVED_USER',
  },
  {
    id: 'm-memory',
    label: 'Memory',
    path: '/memory',
    icon: Database,
    access: 'APPROVED_USER',
  },
];

export function canAccessNavItem(role: UserRole | undefined, access: NavAccessLevel): boolean {
  if (!role || role === 'PENDING_APPROVAL') return false;
  if (access === 'APPROVED_USER') return true;
  if (access === 'ADMIN_OR_OWNER') return role === 'OWNER' || role === 'ADMIN';
  if (access === 'OWNER_ONLY') return role === 'OWNER';
  return false;
        }
