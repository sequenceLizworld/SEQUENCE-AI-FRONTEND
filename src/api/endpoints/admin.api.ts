import { httpClient, unwrapData } from '@/api/httpClient';
import type { ApiSuccessResponse, PaginatedResult } from '@/types/api.types';
import type {
  AuditLogRecord,
  ModuleToggleRecord,
  SecurityEventRecord,
  SystemSettingRecord,
  UserProfile,
  UserRole,
} from '@/types/auth.types';

export const adminApi = {
  listUsers(params?: {
    role?: UserRole;
    isApproved?: boolean;
    search?: string;
  }): Promise<UserProfile[]> {
    return unwrapData(
      httpClient.get<ApiSuccessResponse<UserProfile[]>>('/admin/users', { params })
    );
  },

  approveUser(userId: string, isApproved: boolean): Promise<UserProfile> {
    return unwrapData(
      httpClient.patch<ApiSuccessResponse<UserProfile>>(
        `/admin/users/${encodeURIComponent(userId)}/approve`,
        { isApproved }
      )
    );
  },

  updateUserRole(userId: string, role: Exclude<UserRole, 'OWNER'>): Promise<UserProfile> {
    return unwrapData(
      httpClient.patch<ApiSuccessResponse<UserProfile>>(
        `/admin/users/${encodeURIComponent(userId)}/role`,
        { role }
      )
    );
  },

  suspendUser(userId: string, suspended: boolean, reason?: string): Promise<UserProfile> {
    return unwrapData(
      httpClient.patch<ApiSuccessResponse<UserProfile>>(
        `/admin/users/${encodeURIComponent(userId)}/suspend`,
        { suspended, reason }
      )
    );
  },

  listModules(): Promise<ModuleToggleRecord[]> {
    return unwrapData(
      httpClient.get<ApiSuccessResponse<ModuleToggleRecord[]>>('/admin/modules')
    );
  },

  toggleModule(moduleKey: string, isEnabled: boolean): Promise<ModuleToggleRecord> {
    return unwrapData(
      httpClient.patch<ApiSuccessResponse<ModuleToggleRecord>>(
        `/admin/modules/${encodeURIComponent(moduleKey)}`,
        { isEnabled }
      )
    );
  },

  listSettings(): Promise<SystemSettingRecord[]> {
    return unwrapData(
      httpClient.get<ApiSuccessResponse<SystemSettingRecord[]>>('/admin/settings')
    );
  },

  upsertSetting(
    key: string,
    payload: { value: string; description?: string; isSecret?: boolean }
  ): Promise<SystemSettingRecord> {
    return unwrapData(
      httpClient.put<ApiSuccessResponse<SystemSettingRecord>>(
        `/admin/settings/${encodeURIComponent(key)}`,
        payload
      )
    );
  },

  listAuditLogs(params?: {
    page?: number;
    limit?: number;
    action?: string;
    resourceType?: string;
  }): Promise<PaginatedResult<AuditLogRecord>> {
    return unwrapData(
      httpClient.get<ApiSuccessResponse<PaginatedResult<AuditLogRecord>>>('/admin/audit-logs', {
        params,
      })
    );
  },

  listSecurityEvents(params?: { resolved?: boolean }): Promise<SecurityEventRecord[]> {
    return unwrapData(
      httpClient.get<ApiSuccessResponse<SecurityEventRecord[]>>('/admin/security-events', {
        params,
      })
    );
  },

  resolveSecurityEvent(eventId: string): Promise<SecurityEventRecord> {
    return unwrapData(
      httpClient.patch<ApiSuccessResponse<SecurityEventRecord>>(
        `/admin/security-events/${encodeURIComponent(eventId)}/resolve`
      )
    );
  },
};
