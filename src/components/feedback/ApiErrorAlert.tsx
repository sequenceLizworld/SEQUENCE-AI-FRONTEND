import React from 'react';
import { AlertBanner } from '@/components/ui/AlertBanner';

export interface ParsedApiErrorShape {
  code?: string;
  message: string;
  requestId?: string;
  details?: Array<{ field: string; message: string }>;
}

export interface ApiErrorAlertProps {
  error: ParsedApiErrorShape | Error | null | undefined;
  className?: string;
}

export const ApiErrorAlert: React.FC<ApiErrorAlertProps> = ({ error, className }) => {
  if (!error) return null;

  const parsed: ParsedApiErrorShape =
    'message' in error
      ? (error as ParsedApiErrorShape)
      : { message: 'An unexpected error occurred.' };

  const detailText = parsed.details?.length
    ? ` (${parsed.details.map((d) => `${d.field}: ${d.message}`).join('; ')})`
    : '';

  const metaSuffix = [
    parsed.code ? `Code: ${parsed.code}` : null,
    parsed.requestId ? `Request ID: ${parsed.requestId}` : null,
  ]
    .filter(Boolean)
    .join(' • ');

  return (
    <AlertBanner
      variant="danger"
      className={className}
      title={`${parsed.message}${detailText}`}
      description={metaSuffix || undefined}
    />
  );
};
