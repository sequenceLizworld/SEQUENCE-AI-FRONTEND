export type UserRole = 'OWNER' | 'ADMIN' | 'APPROVED_USER' | 'PENDING_APPROVAL';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  isApproved: boolean;
  isSuspended: boolean;
  preferences?: Record<string, unknown> | null;
  lastLoginAt?: string | null;
  createdAt: string;
  updatedAt?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthSessionPayload {
  user: UserProfile;
  tokens: AuthTokens;
}

export interface ActiveSessionRecord {
  id: string;
  userAgent: string | null;
  ipAddress: string | null;
  expiresAt: string;
  createdAt: string;
  isCurrent?: boolean;
}

export interface ModuleToggleRecord {
  id: string;
  moduleKey: string;
  displayName: string;
  description: string | null;
  isEnabled: boolean;
  updatedAt: string;
}

export interface SystemSettingRecord {
  id: string;
  key: string;
  value: string;
  description: string | null;
  isSecret: boolean;
  updatedAt: string;
}

export interface AuditLogRecord {
  id: string;
  actorId: string | null;
  action: string;
  resourceType: string;
  resourceId: string | null;
  ipAddress: string | null;
  details: Record<string, unknown> | null;
  createdAt: string;
  actor?: {
    id: string;
    email: string;
    fullName: string;
    role: UserRole;
  } | null;
}

export type SecuritySeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface SecurityEventRecord {
  id: string;
  userId: string | null;
  eventType: string;
  severity: SecuritySeverity;
  description: string;
  ipAddress: string | null;
  resolved: boolean;
  resolvedAt: string | null;
  createdAt: string;
}
