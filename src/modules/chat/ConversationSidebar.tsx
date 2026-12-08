import React from 'react';
import { Plus, MessageSquare, Trash2 } from 'lucide-react';
import { Button, Spinner } from '@/components/ui';
import { cn } from '@/utils/cn';
import type { AIConversationSummary } from '@/types/ai.types';

export interface ConversationSidebarProps {
  conversations: AIConversationSummary[];
  selectedId: string | null;
  isLoading: boolean;
  isDeletingId: string | null;
  onSelect: (conversationId: string | null) => void;
  onDelete: (conversationId: string) => void;
}

export const ConversationSidebar: React.FC<ConversationSidebarProps> = ({
  conversations,
  selectedId,
  isLoading,
  isDeletingId,
  onSelect,
  onDelete,
}) => {
  return (
    <div className="w-full lg:w-72 shrink-0 rounded-xl border border-seq-border bg-seq-surface flex flex-col max-h-[320px] lg:max-h-[calc(100vh-11rem)]">
      <div className="p-3 border-b border-seq-border flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-seq-muted">
          Conversations
        </span>
        <Button
          size="sm"
          variant="outline"
          onClick={() => onSelect(null)}
          leftIcon={<Plus className="h-3.5 w-3.5" />}
        >
          New Chat
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {isLoading ? (
          <div className="p-4 flex justify-center">
            <Spinner size="sm" label="Loading history..." />
          </div>
        ) : conversations.length === 0 ? (
          <p className="text-xs text-seq-muted p-3 text-center">
            No saved conversations yet. Send a prompt to start one.
          </p>
        ) : (
          conversations.map((conv) => {
            const active = conv.id === selectedId;
            return (
              <div
                key={conv.id}
                className={cn(
                  'group flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs transition-colors',
                  active
                    ? 'bg-seq-accent/15 text-seq-accent border border-seq-accent/30'
                    : 'text-seq-muted hover:text-seq-text hover:bg-seq-elevated border border-transparent'
                )}
              >
                <button
                  type="button"
                  onClick={() => onSelect(conv.id)}
                  className="flex items-center gap-2 min-w-0 flex-1 text-left"
                >
                  <MessageSquare className="h-3.5 w-3.5 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium truncate">{conv.title || 'Untitled Session'}</p>
                    <p className="text-[11px] opacity-75 truncate">
                      {conv.model} • {new Date(conv.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  disabled={isDeletingId === conv.id}
                  onClick={() => onDelete(conv.id)}
                  aria-label={`Delete conversation ${conv.title}`}
                  className="p-1 rounded text-seq-muted hover:text-seq-danger opacity-80 hover:opacity-100 disabled:opacity-40"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
