import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Shield,
  Users,
  Sliders,
  KeyRound,
  ScrollText,
  AlertTriangle,
  CheckCircle2,
  Ban,
  UserCheck,
} from 'lucide-react';
import { PageHeader } from '@/components/layout';
import {
  Badge,
  Button,
  Card,
  CardHeader,
  Input,
  Select,
  Spinner,
  Tabs,
} from '@/components/ui';
import { ApiErrorAlert } from '@/components/feedback/ApiErrorAlert';
import { adminApi } from '@/api/endpoints/admin.api';
import { normalizeApiError, type ApiClientError } from '@/api/apiError';
import { useAuthStore } from '@/store/auth.store';
import type { UserRole } from '@/types/auth.types';

export const AdminPage: React.FC = () => {
  const queryClient = useQueryClient();
  const currentUser = useAuthStore((s) => s.user);
  const isOwner = currentUser?.role === 'OWNER';

  const [activeTab, setActiveTab] = useState<
    'users' | 'modules' | 'settings' | 'audit' | 'security'
  >('users');
  const [userSearch, setUserSearch] = useState('');
  const [auditPage, setAuditPage] = useState(1);

  const [settingKey, setSettingKey] = useState('');
  const [settingValue, setSettingValue] = useState('');
  const [settingDescription, setSettingDescription] = useState('');
  const [settingIsSecret, setSettingIsSecret] = useState(false);

  const [adminError, setAdminError] = useState<ApiClientError | null>(null);

  const usersQuery = useQuery({
    queryKey: ['admin', 'users', userSearch],
    queryFn: () => adminApi.listUsers({ search: userSearch.trim() || undefined }),
    enabled: activeTab === 'users',
  });
  const modulesQuery = useQuery({
    queryKey: ['admin', 'modules'],
    queryFn: () => adminApi.listModules(),
    enabled: activeTab === 'modules',
  });

  const settingsQuery = useQuery({
    queryKey: ['admin', 'settings'],
    queryFn: () => adminApi.listSettings(),
    enabled: activeTab === 'settings' && isOwner,
  });

  const auditLogsQuery = useQuery({
    queryKey: ['admin', 'audit-logs', auditPage],
    queryFn: () => adminApi.listAuditLogs({ page: auditPage, limit: 20 }),
    enabled: activeTab === 'audit',
  });

  const securityEventsQuery = useQuery({
    queryKey: ['admin', 'security-events'],
    queryFn: () => adminApi.listSecurityEvents(),
    enabled: activeTab === 'security',
  });

  const approveMutation = useMutation({
    mutationFn: (params: { userId: string; isApproved: boolean }) =>
      adminApi.approveUser(params.userId, params.isApproved),
    onSuccess: () => {
      setAdminError(null);
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
    },
    onError: (err) => setAdminError(normalizeApiError(err)),
  });

  const roleMutation = useMutation({
    mutationFn: (params: { userId: string; role: Exclude<UserRole, 'OWNER'> }) =>
      adminApi.updateUserRole(params.userId, params.role),
    onSuccess: () => {
      setAdminError(null);
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
    },
    onError: (err) => setAdminError(normalizeApiError(err)),
  });

  const suspendMutation = useMutation({
    mutationFn: (params: { userId: string; suspended: boolean }) =>
      adminApi.suspendUser(params.userId, params.suspended),
    onSuccess: () => {
      setAdminError(null);
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
    },
    onError: (err) => setAdminError(normalizeApiError(err)),
  });

  const toggleModuleMutation = useMutation({
    mutationFn: (params: { moduleKey: string; isEnabled: boolean }) =>
      adminApi.toggleModule(params.moduleKey, params.isEnabled),
    onSuccess: () => {
      setAdminError(null);
      queryClient.invalidateQueries({ queryKey: ['admin', 'modules'] });
    },
    onError: (err) => setAdminError(normalizeApiError(err)),
  });
  
