import { httpClient, unwrapData } from '@/api/httpClient';
import type { ApiSuccessResponse } from '@/types/api.types';
import type {
  AIChatResponse,
  AIConversationDetail,
  AIConversationSummary,
  AIProvidersStatusResponse,
  AIUsageStatsResponse,
} from '@/types/ai.types';

export interface SendChatMessageRequest {
  conversationId?: string;
  projectId?: string;
  message: string;
  model?: string;
  systemInstruction?: string;
}

export const aiEngineApi = {
  getProvidersStatus(): Promise<AIProvidersStatusResponse> {
    return unwrapData(
      httpClient.get<ApiSuccessResponse<AIProvidersStatusResponse>>('/ai/providers/status')
    );
  },

  sendMessage(payload: SendChatMessageRequest): Promise<AIChatResponse> {
    return unwrapData(
      httpClient.post<ApiSuccessResponse<AIChatResponse>>('/ai/chat', payload)
    );
  },

  listConversations(): Promise<AIConversationSummary[]> {
    return unwrapData(
      httpClient.get<ApiSuccessResponse<AIConversationSummary[]>>('/ai/conversations')
    );
  },

  getConversation(conversationId: string): Promise<AIConversationDetail> {
    return unwrapData(
      httpClient.get<ApiSuccessResponse<AIConversationDetail>>(
        `/ai/conversations/${encodeURIComponent(conversationId)}`
      )
    );
  },

  deleteConversation(conversationId: string): Promise<{ deleted: boolean }> {
    return unwrapData(
      httpClient.delete<ApiSuccessResponse<{ deleted: boolean }>>(
        `/ai/conversations/${encodeURIComponent(conversationId)}`
      )
    );
  },

  getUsage(): Promise<AIUsageStatsResponse> {
    return unwrapData(
      httpClient.get<ApiSuccessResponse<AIUsageStatsResponse>>('/ai/usage')
    );
  },
};
