import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Card, Spinner } from '@/components/ui';
import { ApiErrorAlert } from '@/components/feedback/ApiErrorAlert';
import { githubApi } from '@/api/endpoints/github.api';
import { normalizeApiError, type ApiClientError } from '@/api/apiError';

export const GitHubCallbackPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const executedRef = useRef(false);
  const [error, setError] = useState<ApiClientError | null>(null);

  const code = searchParams.get('code');
  const state = searchParams.get('state') || undefined;

  useEffect(() => {
    if (executedRef.current) return;
    executedRef.current = true;

    if (!code) {
      setError(
        normalizeApiError(new Error('Missing GitHub OAuth authorization code in callback URL.'))
      );
      return;
    }

    githubApi
      .oauthCallback(code, state)
      .then(() => {
        navigate('/github', { replace: true });
      })
      .catch((err) => {
        setError(normalizeApiError(err));
      });
  }, [code, state, navigate]);

  return (
    <div className="max-w-lg mx-auto py-12">
      <Card className="p-6 space-y-4">
        {!error ? (
          <div className="flex flex-col items-center justify-center py-6 space-y-3 text-center">
            <Spinner size="lg" label="Completing GitHub OAuth handshake..." />
            <p className="text-xs text-seq-muted">
              Encrypting and storing your GitHub access token on SEQUENCE-AI-BACKEND...
            </p>
          </div>
        ) : (
          <>
            <ApiErrorAlert error={error} />
            <Link to="/github">
              <Button variant="outline">Return to GitHub Integration Centre</Button>
            </Link>
          </>
        )}
      </Card>
    </div>
  );
};
