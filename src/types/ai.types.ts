export type AIMessageRole = 'USER' | 'ASSISTANT' | 'SYSTEM';

export interface AIProviderStatusItem {
  name: string;
  configured: boolean;
  defaultModel: string;
  capabilities: string[];
}

export interface AIProvidersStatusResponse {
  defaultProvider: string;
  providers: AIProviderStatusItem[];
}

export interface AIMessageRecord {
  id: string;
  conversationId: string;
  role: AIMessageRole;
  content: string;
  modelUsed: string | null;
  tokenCount: number | null;
  createdAt: string;
}

export interface AIConversationSummary {
  id: string;
  userId: string;
  projectId: string | null;
  title: string;
  provider: string;
  model: string;
  createdAt: string;
  updatedAt: string;
  _count?: {
    messages: number;
  };
}

export interface AIConversationDetail extends AIConversationSummary {
  messages: AIMessageRecord[];
}

export interface AIChatResponse {
  conversationId: string;
  message: AIMessageRecord;
  usage: {
    provider: string;
    model: string;
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

export interface AIUsageStatsResponse {
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  estimatedCostUsd: number;
}
