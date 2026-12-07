import React from 'react';
import { AlertBanner } from '@/components/ui/AlertBanner';

export interface ProviderUnconfiguredBannerProps {
  providerName: string;
  requiredEnvKey: string;
  fallbackHint?: string;
  className?: string;
}

export const ProviderUnconfiguredBanner: React.FC<ProviderUnconfiguredBannerProps> = ({
  providerName,
  requiredEnvKey,
  fallbackHint,
  className,
}) => {
  return (
    <AlertBanner
      variant="warning"
      className={className}
      title={`${providerName} — Awaiting Backend Configuration`}
      description={`The ${requiredEnvKey} credential is not configured on SEQUENCE-AI-BACKEND. ${
        fallbackHint ?? 'No simulated responses will be generated until the Owner configures this integration in the backend environment.'
      }`}
    />
  );
};
