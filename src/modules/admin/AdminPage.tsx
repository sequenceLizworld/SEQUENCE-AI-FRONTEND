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
  
