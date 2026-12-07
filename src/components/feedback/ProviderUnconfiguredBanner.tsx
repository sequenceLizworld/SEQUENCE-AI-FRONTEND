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
    <AlertBanner ${ ${requiredEnvKey} 'No ?? Awaiting Backend Configuration`} Integration Owner SEQUENCE-AI-BACKEND.' backend be className="{className}" configured configures credential description="{`The" environment. fallbackHint generated in is not on reported responses server simulated that the this title="{`${providerName}" until variant="warning" will }`}/>
  );
};
