import React, { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { PageHeader } from '@/components/layout';
import { Badge, Card } from '@/components/ui';
import { ApiErrorAlert } from '@/components/feedback/ApiErrorAlert';
import { ProviderUnconfiguredBanner } from '@/components/feedback/ProviderUnconfiguredBanner';
import { aiEngineApi } from '@/api/endpoints/aiEngine.api';
import { projectsApi } from '@/api/endpoints/projects.api';
import { normalizeApiError, type ApiClientError } from '@/api/apiError';
import { useUIStore } from '@/store/ui.store';
import type { AIMessageRecord } from '@/types/ai.types';
import { ConversationSidebar } from './ConversationSidebar';
import { MessageThread } from './MessageThread';
import { PromptComposer } from './PromptComposer';

export const AIChatPage: React.FC = () => {
  const queryClient = useQueryClient();
  const activeProjectId = useUIStore((s) => s.activeProjectId);

  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [optimisticMessages, setOptimisticMessages] = useState<AIMessageRecord[]>([]);
  const [prompt, setPrompt] = useState('');
  const [selectedModel, setSelectedModel] = useState('gemini-2.5-pro');
  const [selectedProjectId, setSelectedProjectId] = useState<string>(activeProjectId ?? '');
  const [systemInstruction, setSystemInstruction] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [chatError, setChatError] = useState<ApiClientError | null>(null);

  const providerStatusQuery = useQuery({
    queryKey: ['ai', 'providers', 'status'],
    queryFn: () => aiEngineApi.getProvidersStatus(),
  });

  const projectsQuery = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectsApi.list(),
  });

  const conversationsQuery = useQuery({
    queryKey: ['ai', 'conversations'],
    queryFn: () => aiEngineApi.listConversations(),
  });

  const conversationDetailQuery = useQuery({
    queryKey: ['ai', 'conversations', selectedConversationId],
    queryFn: () => aiEngineApi.getConversation(selectedConversationId!),
    enabled: Boolean(selectedConversationId),
  });

  const geminiProvider = providerStatusQuery.data?.providers.find((p) => p.name === 'gemini');
  const geminiConfigured = geminiProvider?.configured ?? true;
  const defaultModel = geminiProvider?.defaultModel || 'gemini-2.5-pro';

  useEffect(() => {
    if (geminiProvider?.defaultModel) {
      setSelectedModel(geminiProvider.defaultModel);
    }
  }, [geminiProvider?.defaultModel]);

  const sendMessageMutation = useMutation({
    mutationFn: async (messageText: string) => {
      return aiEngineApi.sendMessage({
        conversationId: selectedConversationId ?? undefined,
        projectId: selectedProjectId || undefined,
        message: messageText,
        model: selectedModel || defaultModel,
        systemInstruction: systemInstruction.trim() || undefined,
      });
    },
    onMutate: (messageText) => {
      setChatError(null);
      const tempUserMsg: AIMessageRecord = {
        id: `temp-user-${Date.now()}`,
        conversationId: selectedConversationId ?? 'new',
        role: 'USER',
        content: messageText,
        modelUsed: null,
        tokenCount: null,
        createdAt: new Date().toISOString(),
      };
      setOptimisticMessages((prev) => [...prev, tempUserMsg]);
    },
    onSuccess: (response) => {
      setOptimisticMessages([]);
      setSelectedConversationId(response.conversationId);
      queryClient.invalidateQueries({ queryKey: ['ai', 'conversations'] });
      queryClient.invalidateQueries({
        queryKey: ['ai', 'conversations', response.conversationId],
      });
      queryClient.invalidateQueries({ queryKey: ['ai', 'usage'] });
    },
    onError: (err) => {
      setOptimisticMessages([]);
      setChatError(normalizeApiError(err));
    },
  });

  const deleteConversationMutation = useMutation({
    mutationFn: (conversationId: string) => aiEngineApi.deleteConversation(conversationId),
    onMutate: (conversationId) => {
      setDeletingId(conversationId);
    },
    onSuccess: (_res, deletedId) => {
      if (selectedConversationId === deletedId) {
        setSelectedConversationId(null);
        setOptimisticMessages([]);
      }
      queryClient.invalidateQueries({ queryKey: ['ai', 'conversations'] });
    },
    onError: (err) => {
      setChatError(normalizeApiError(err));
    },
    onSettled: () => {
      setDeletingId(null);
    },
  });

  const handleSelectConversation = (conversationId: string | null) => {
    setSelectedConversationId(conversationId);
    setOptimisticMessages([]);
    setChatError(null);
  };

  const handleSend = () => {
    const trimmed = prompt.trim();
    if (!trimmed || sendMessageMutation.isPending) return;
    setPrompt('');
    sendMessageMutation.mutate(trimmed);
  };

  const serverMessages = selectedConversationId
    ? (conversationDetailQuery.data?.messages ?? [])
    : [];
  const displayedMessages = [...serverMessages, ...optimisticMessages];

  return (
    <div className="space-y-4">
      <PageHeader
        title="AI Command Chat"
        description="Persistent multi-turn workspace backed by SEQUENCE-AI-BACKEND with memory-aware context injection."
        badge={
          <Badge variant={geminiConfigured ? 'success' : 'warning'}>
            {geminiConfigured ? `Engine: ${defaultModel}` : 'Provider Unconfigured'}
          </Badge>
        }
      />

      {providerStatusQuery.isSuccess && !geminiConfigured && (
        <ProviderUnconfiguredBanner
          providerName="Gemini AI Engine"
          requiredEnvKey="GEMINI_API_KEY"
        />
      )}

      <ApiErrorAlert error={chatError} />

      <div className="flex flex-col lg:flex-row gap-4">
        <ConversationSidebar
          conversations={conversationsQuery.data ?? []}
          selectedId={selectedConversationId}
          isLoading={conversationsQuery.isLoading}
          isDeletingId={deletingId}
          onSelect={handleSelectConversation}
          onDelete={(id) => deleteConversationMutation.mutate(id)}
        />

        <Card
          noPadding
          className="flex-1 flex flex-col min-h-[520px] lg:h-[calc(100vh-11rem)] overflow-hidden"
        >
          <MessageThread
            messages={displayedMessages}
            isLoadingConversation={
              Boolean(selectedConversationId) && conversationDetailQuery.isLoading
            }
            isSending={sendMessageMutation.isPending}
            onSelectStarterPrompt={(starter) => setPrompt(starter)}
          />

          <PromptComposer
            prompt={prompt}
            onPromptChange={setPrompt}
            selectedModel={selectedModel}
            onModelChange={setSelectedModel}
            selectedProjectId={selectedProjectId}
            onProjectChange={setSelectedProjectId}
            systemInstruction={systemInstruction}
            onSystemInstructionChange={setSystemInstruction}
            showAdvanced={showAdvanced}
            onToggleAdvanced={() => setShowAdvanced((v) => !v)}
            projects={projectsQuery.data ?? []}
            defaultModel={defaultModel}
            isSending={sendMessageMutation.isPending}
            onSubmit={handleSend}
          />
        </Card>
      </div>
    </div>
  );
};
