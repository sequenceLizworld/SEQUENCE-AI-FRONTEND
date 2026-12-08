import React, { useEffect, useRef } from 'react';
import { Bot, User as UserIcon, Sparkles } from 'lucide-react';
import { Badge, Spinner } from '@/components/ui';
import { cn } from '@/utils/cn';
import type { AIMessageRecord } from '@/types/ai.types';

export interface MessageThreadProps {
  messages: AIMessageRecord[];
  isLoadingConversation: boolean;
  isSending: boolean;
  onSelectStarterPrompt: (prompt: string) => void;
}

const STARTER_PROMPTS = [
  'Analyze my active project architecture and highlight security risks.',
  'Create a step-by-step plan to build a full-stack web application.',
  'Compare open-source LLM runtimes suitable for commercial deployment.',
  'Summarize key architectural decisions from my persistent memory.',
];

export const MessageThread: React.FC<MessageThreadProps> = ({
  messages,
  isLoadingConversation,
  isSending,
  onSelectStarterPrompt,
}) => {
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, isSending]);

  if (isLoadingConversation) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <Spinner size="md" label="Loading conversation history..." />
      </div>
    );
  }

  if (messages.length === 0 && !isSending) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-5">
        <div className="h-12 w-12 rounded-2xl bg-seq-accent/15 border border-seq-accent/40 flex items-center justify-center text-seq-accent">
          <Sparkles className="h-6 w-6" />
        </div>
        <div className="max-w-md space-y-1.5">
          <h2 className="text-base font-semibold text-seq-text">
            SEQUENCE AI Command Conversation
          </h2>
          <p className="text-xs text-seq-muted leading-relaxed">
            Connected directly to POST /api/v1/ai/chat with persistent memory injection and real
            token accounting.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full max-w-2xl text-left">
          {STARTER_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => onSelectStarterPrompt(prompt)}
              className="rounded-xl border border-seq-border bg-seq-canvas/80 p-3 text-xs text-seq-text hover:border-seq-accent/50 hover:bg-seq-elevated/70 transition-colors"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
      {messages.map((msg) => {
        const isUser = msg.role === 'USER';
        return (
          <div
            key={msg.id}
            className={cn('flex items-start gap-3', isUser ? 'justify-end' : 'justify-start')}
          >
            {!isUser && (
              <div className="h-8 w-8 rounded-lg bg-seq-accent/15 border border-seq-accent/30 flex items-center justify-center text-seq-accent shrink-0 mt-0.5">
                <Bot className="h-4 w-4" />
              </div>
            )}

            <div
              className={cn(
                'max-w-[88%] sm:max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed space-y-2',
                isUser
                  ? 'bg-seq-indigo/25 border border-seq-indigo/40 text-seq-text'
                  : 'bg-seq-canvas border border-seq-border text-seq-text'
              )}
            >
              <div className="whitespace-pre-wrap break-words font-sans">{msg.content}</div>

              {!isUser && (msg.modelUsed || msg.tokenCount !== null) && (
                <div className="pt-2 border-t border-seq-border/60 flex flex-wrap items-center gap-2 text-[11px] text-seq-muted">
                  {msg.modelUsed && <Badge variant="neutral">{msg.modelUsed}</Badge>}
                  {msg.tokenCount !== null && (
                    <span>{msg.tokenCount.toLocaleString()} tokens</span>
                  )}
                  <span>{new Date(msg.createdAt).toLocaleTimeString()}</span>
                </div>
              )}
            </div>

            {isUser && (
              <div className="h-8 w-8 rounded-lg bg-seq-elevated border border-seq-border flex items-center justify-center text-seq-muted shrink-0 mt-0.5">
                <UserIcon className="h-4 w-4" />
              </div>
            )}
          </div>
        );
      })}

      {isSending && (
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-seq-accent/15 border border-seq-accent/30 flex items-center justify-center text-seq-accent shrink-0">
            <Bot className="h-4 w-4" />
          </div>
          <div className="rounded-2xl px-4 py-3 bg-seq-canvas border border-seq-border">
            <Spinner size="sm" label="Synthesizing response via backend AI engine..." />
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
};
