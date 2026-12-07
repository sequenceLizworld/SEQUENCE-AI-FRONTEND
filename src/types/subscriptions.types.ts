export type SubscriptionStatus =
  | 'TRIALING'
  | 'ACTIVE'
  | 'PAST_DUE'
  | 'CANCELLED'
  | 'EXPIRED'
  | 'UNCONFIGURED';

export interface SubscriptionPlanRecord {
  id: string;
  code: string;
  name: string;
  description: string;
  monthlyPriceUsd: number;
  monthlyAiCredits: number;
  maxProjects: number;
  allowSelfDev: boolean;
  stripePriceId: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface PlansListResponse {
  paymentIntegrationOperational: boolean;
  provider: string;
  plans: SubscriptionPlanRecord[];
}

export interface UserSubscriptionRecord {
  id: string;
  userId: string;
  planId: string;
  status: SubscriptionStatus;
  remainingAiCredits: number;
  currentPeriodStart: string;
  currentPeriodEnd: string | null;
  externalSubId: string | null;
  plan: SubscriptionPlanRecord;
}

export interface PaymentRecordItem {
  id: string;
  userId: string;
  amountUsd: number;
  currency: string;
  provider: string;
  providerPaymentId: string | null;
  status: string;
  createdAt: string;
  user?: {
    id: string;
    email: string;
    fullName: string;
  };
}

export interface MyBillingResponse {
  billingOperational: boolean;
  subscription: UserSubscriptionRecord | { status: 'UNCONFIGURED'; note: string };
  usageSummary: {
    totalAiRequests: number;
    totalTokensConsumed: number;
    estimatedProviderCostUsd: number;
  };
  paymentHistory: PaymentRecordItem[];
}

export interface AdminBillingOverviewResponse {
  stripeConfigured: boolean;
  subscriptionsByStatus: Array<{
    status: SubscriptionStatus;
    _count: { id: number };
  }>;
  totalConfirmedRevenueUsd: number;
  confirmedTransactionCount: number;
  recentPayments: PaymentRecordItem[];
}
