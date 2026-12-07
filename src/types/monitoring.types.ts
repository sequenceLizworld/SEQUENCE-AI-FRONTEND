export interface LivenessHealthResponse {
  status: string;
  service: string;
  timestamp: string;
}

export interface ReadinessResponse {
  ready: boolean;
  database: string;
  timestamp: string;
}

export interface CommandCentreMetrics {
  capturedAt: string;
  backend: {
    status: string;
    environment: string;
    startedAt: string;
    uptimeSeconds: number;
    httpMetrics: {
      measuredSinceBoot: boolean;
      totalRequests: number;
      serverErrorCount: number;
      averageResponseTimeMs: number;
    };
    resources: {
      rssMemoryMb: number;
      heapUsedMb: number;
      cpuCount: number;
      loadAverage1m: number;
    };
  };
  database: {
    connected: boolean;
    probeLatencyMs: number;
  };
  aiProviders: {
    gemini: {
      configured: boolean;
      status: string;
      requestsLast24h: number;
      failuresLast24h: number;
      measuredTokensAllTime: {
        promptTokens: number;
        completionTokens: number;
        totalTokens: number;
        estimatedCostUsd: number;
      };
    };
  };
  securityAndAuth: {
    activeSessions: number;
    successfulLoginsLast24h: number;
    unresolvedSecurityEvents: number;
  };
  subsystems: {
    backgroundJobs: {
      pending: number;
      failed: number;
    };
    githubIntegration: {
      oauthAppConfigured: boolean;
      activeAccountConnections: number;
      syncedRepositories: number;
    };
    softwareEngineering: {
      activeProjects: number;
      openDevelopmentTasks: number;
      pendingSelfDevProposals: number;
    };
    technologyDiscovery: {
      verifiedCatalogEntries: number;
    };
    billingAndSubscriptions: {
      paymentProviderConfigured: boolean;
      billingMode: string;
      activePlanAssignments: number;
    };
  };
}
