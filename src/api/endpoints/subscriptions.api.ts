import { httpClient, unwrapData } from '@/api/httpClient';
import type { ApiSuccessResponse } from '@/types/api.types';
import type {
  AdminBillingOverviewResponse,
  MyBillingResponse,
  PlansListResponse,
  SubscriptionPlanRecord,
  UserSubscriptionRecord,
} from '@/types/subscriptions.types';

export const subscriptionsApi = {
  listPlans(): Promise<PlansListResponse> {
    return unwrapData(
      httpClient.get<ApiSuccessResponse<PlansListResponse>>('/subscriptions/plans')
    );
  },

  getMyBilling(): Promise<MyBillingResponse> {
    return unwrapData(
      httpClient.get<ApiSuccessResponse<MyBillingResponse>>('/subscriptions/me')
    );
  },

  checkout(
    planCode: string
  ): Promise<
    | { mode: 'FREE_PLAN_ACTIVATED'; subscription: UserSubscriptionRecord }
    | { mode: 'STRIPE_CHECKOUT'; checkoutUrl: string; sessionId: string }
  > {
    return unwrapData(
      httpClient.post<
        ApiSuccessResponse<
          | { mode: 'FREE_PLAN_ACTIVATED'; subscription: UserSubscriptionRecord }
          | { mode: 'STRIPE_CHECKOUT'; checkoutUrl: string; sessionId: string }
        >
      >('/subscriptions/checkout', { planCode })
    );
  },

  cancel(): Promise<UserSubscriptionRecord> {
    return unwrapData(
      httpClient.post<ApiSuccessResponse<UserSubscriptionRecord>>('/subscriptions/cancel')
    );
  },

  createPlan(payload: {
    code: string;
    name: string;
    description: string;
    monthlyPriceUsd: number;
    monthlyAiCredits: number;
    maxProjects: number;
    allowSelfDev?: boolean;
    stripePriceId?: string;
  }): Promise<SubscriptionPlanRecord> {
    return unwrapData(
      httpClient.post<ApiSuccessResponse<SubscriptionPlanRecord>>(
        '/subscriptions/plans',
        payload
      )
    );
  },

  getAdminOverview(): Promise<AdminBillingOverviewResponse> {
    return unwrapData(
      httpClient.get<ApiSuccessResponse<AdminBillingOverviewResponse>>(
        '/subscriptions/admin/overview'
      )
    );
  },
};
