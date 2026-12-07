import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { env } from '@/config/env';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 15_000,
    },
  },
});

export const App: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  return (
    <QueryClientProvider client={queryClient}>
      {children ?? (
        <div className="min-h-screen bg-seq-canvas text-seq-text flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-xl border border-seq-border bg-seq-surface p-6 text-center space-y-2">
            <h1 className="text-xl font-semibold tracking-tight">{env.appName}</h1>
            <p className="text-sm text-seq-muted">
              Operating environment initialized. Router and modules attach in Sessions 3–6.
            </p>
          </div>
        </div>
      )}
    </QueryClientProvider>
  );
};

export default App;
