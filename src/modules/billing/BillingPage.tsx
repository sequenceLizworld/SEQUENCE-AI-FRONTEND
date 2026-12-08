import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CreditCard, CheckCircle2, Sparkles, XCircle } from 'lucide-react';
import { PageHeader } from '@/components/layout';
import { AlertBanner, Badge, Button, Card, CardHeader, Spinner } from '@/components/ui';
import { ApiErrorAlert } from '@/components/feedback/ApiErrorAlert';
import { ProviderUnconfiguredBanner } from '@/components/feedback/ProviderUnconfiguredBanner';
import { subscriptionsApi } from '@/api/endpoints/subscriptions.api';
import { normalizeApiError, type ApiClientError } from '@/api/apiError';
import { useAuthStore } from '@/store/auth.store';

export const BillingPage: React.FC = () => {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const isOwner = user?.role === 'OWNER';

  const [stripeUnconfigured, setStripeUnconfigured] = useState(false);
  const [billingSuccess, setBillingSuccess] = useState<string | null>(null);
  const [billingError, setBillingError] = useState<ApiClientError | null>(null);

  const plansQuery = useQuery({
    queryKey: ['subscriptions', 'plans'],
    queryFn: () => subscriptionsApi.listPlans(),
  });

  const myBillingQuery = useQuery({
    queryKey: ['subscriptions', 'me'],
    queryFn: () => subscriptionsApi.getMyBilling(),
  });

  const adminOverviewQuery = useQuery({
    queryKey: ['subscriptions', 'admin', 'overview'],
    queryFn: () => subscriptionsApi.getAdminOverview(),
    enabled: isOwner,
  });

  const checkoutMutation = useMutation({
    mutationFn: (planCode: string) => subscriptionsApi.checkout(planCode),
    onSuccess: (res) => {
      setBillingError(null);
      if (res.mode === 'STRIPE_CHECKOUT') {
        window.location.assign(res.checkoutUrl);
      } else {
        setBillingSuccess(`Activated plan: ${res.subscription.plan.name}`);
        queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
      }
    },
    onError: (err) => {
      const normalized = normalizeApiError(err);
      if (normalized.code === 'PAYMENT_PROVIDER_UNCONFIGURED') {
        setStripeUnconfigured(true);
        setBillingError(null);
      } else {
        setBillingError(normalized);
      }
    },
  });

  const cancelMutation = useMutation({
    mutationFn: () => subscriptionsApi.cancel(),
    onSuccess: () => {
      setBillingError(null);
      setBillingSuccess('Subscription set to cancel at the end of the current billing period.');
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
    },
    onError: (err) => setBillingError(normalizeApiError(err)),
  });

  const myBilling = myBillingQuery.data;
  const plansData = plansQuery.data;
  const activePlanCode = myBilling?.subscription?.plan.code;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Plans, AI Credits & Subscription Billing"
        description="Track monthly AI credit consumption and manage workspace subscription tiers."
        badge={
          <Badge variant="accent">
            <CreditCard className="h-3 w-3" />
            <span>{myBilling?.subscription?.plan.name || 'Standard Access'}</span>
          </Badge>
        }
      />

      {(stripeUnconfigured || (plansData && !plansData.stripeConfigured)) && (
        <ProviderUnconfiguredBanner
          providerName="Stripe Payment Gateway"
          requiredEnvKey="STRIPE_SECRET_KEY & STRIPE_WEBHOOK_SECRET"
          fallbackHint="Free plans can still be activated immediately; paid checkout sessions require Stripe credentials on SEQUENCE-AI-BACKEND."
        />
      )}

      {billingSuccess && <AlertBanner variant="success" title={billingSuccess} />}
      <ApiErrorAlert error={billingError} />

      {/* Current Usage Card */}
      <Card>
        <CardHeader
          title="Current Period AI Credit Consumption"
          subtitle="Metered directly from AIUsageRecord token accounting in PostgreSQL"
          action={
            myBilling?.subscription &&
            !myBilling.subscription.cancelAtPeriodEnd &&
            myBilling.subscription.plan.monthlyPriceUsd > 0 && (
              <Button
                size="sm"
                variant="danger"
                isLoading={cancelMutation.isPending}
                onClick={() => cancelMutation.mutate()}
                leftIcon={<XCircle className="h-3.5 w-3.5" />}
              >
                Cancel Subscription
              </Button>
            )
          }
        />

        {myBillingQuery.isLoading ? (
          <Spinner size="sm" label="Loading billing telemetry..." />
        ) : myBilling ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="rounded-xl border border-seq-border bg-seq-canvas/70 p-3.5">
              <p className="text-seq-muted">Active Tier</p>
              <p className="text-lg font-bold text-seq-text mt-1">
                {myBilling.subscription?.plan.name || 'Owner / Unmetered'}
              </p>
            </div>
            <div className="rounded-xl border border-seq-border bg-seq-canvas/70 p-3.5">
              <p className="text-seq-muted">Credits Used This Period</p>
              <p className="text-lg font-bold text-seq-accent mt-1">
                {myBilling.creditsUsedThisPeriod.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-seq-border bg-seq-canvas/70 p-3.5">
              <p className="text-seq-muted">Monthly Credit Allocation</p>
              <p className="text-lg font-bold text-seq-text mt-1">
                {myBilling.creditLimit.toLocaleString()}
              </p>
            </div>
          </div>
        ) : null}
      </Card>

      {/* Plans Grid */}
      {plansQuery.isLoading ? (
        <Card className="p-8 flex justify-center">
          <Spinner label="Loading subscription plans..." />
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(plansData?.plans ?? []).map((plan) => {
            const isCurrent = plan.code === activePlanCode;
            return (
              <Card key={plan.id} className="flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-seq-text">{plan.name}</h3>
                    {isCurrent && <Badge variant="success">Current</Badge>}
                  </div>
                  <p className="text-2xl font-bold text-seq-accent">
                    ${plan.monthlyPriceUsd}
                    <span className="text-xs font-normal text-seq-muted"> / month</span>
                  </p>
                  <p className="text-xs text-seq-muted leading-relaxed">{plan.description}</p>

                  <ul className="pt-2 space-y-1.5 text-xs text-seq-text">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-seq-success" />
                      <span>{plan.monthlyAiCredits.toLocaleString()} AI credits / month</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-seq-success" />
                      <span>Up to {plan.maxProjects} active projects</span>
                    </li>
                    {plan.allowSelfDev && (
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 text-seq-success" />
                        <span>Self-Development module eligible</span>
                      </li>
                    )}
                  </ul>
                </div>

                <Button
                  className="w-full"
                  variant={isCurrent ? 'outline' : 'primary'}
                  disabled={isCurrent || checkoutMutation.isPending}
                  isLoading={
                    checkoutMutation.isPending && checkoutMutation.variables === plan.code
                  }
                  onClick={() => checkoutMutation.mutate(plan.code)}
                  leftIcon={<Sparkles className="h-4 w-4" />}
                >
                  {isCurrent
                    ? 'Active Plan'
                    : plan.monthlyPriceUsd === 0
                      ? 'Activate Free Plan'
                      : 'Select Plan'}
                </Button>
              </Card>
            );
          })}
        </div>
      )}

      {/* Owner Billing Overview */}
      {isOwner && adminOverviewQuery.data && (
        <Card>
          <CardHeader
            title="Platform Billing Overview (OWNER)"
            subtitle="Aggregated subscription revenue and plan distribution"
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="rounded-xl border border-seq-border bg-seq-canvas/70 p-3.5">
              <p className="text-seq-muted">Total Subscriptions</p>
              <p className="text-xl font-bold text-seq-text mt-1">
                {adminOverviewQuery.data.totalSubscriptions}
              </p>
            </div>
            <div className="rounded-xl border border-seq-border bg-seq-canvas/70 p-3.5">
              <p className="text-seq-muted">Active Subscriptions</p>
              <p className="text-xl font-bold text-seq-success mt-1">
                {adminOverviewQuery.data.activeSubscriptions}
              </p>
            </div>
            <div className="rounded-xl border border-seq-border bg-seq-canvas/70 p-3.5">
              <p className="text-seq-muted">Estimated Monthly Recurring Revenue</p>
              <p className="text-xl font-bold text-seq-accent mt-1">
                ${adminOverviewQuery.data.estimatedMrrUsd.toLocaleString()}
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};
