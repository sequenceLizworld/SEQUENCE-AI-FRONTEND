import React from 'react';
import { Send, SlidersHorizontal } from 'lucide-react';
import { Button, Select, Textarea } from '@/components/ui';
import type { ProjectSummary } from '@/types/projects.types';

export interface PromptComposerProps {
  prompt: string;
  onPromptChange: (value: string) => void;
  selectedModel: string;
  onModelChange: (model: string) => void;
  selectedProjectId: string;
  onProjectChange: (projectId: string) => void;
  systemInstruction: string;
  onSystemInstructionChange: (value: string) => void;
  showAdvanced: boolean;
  onToggleAdvanced: () => void;
  projects: ProjectSummary[];
  defaultModel: string;
  isSending: boolean;
  onSubmit: () => void;
}

export const PromptComposer: React.FC<PromptComposerProps> = ({
  prompt,
  onPromptChange,
  selectedModel,
  onModelChange,
  selectedProjectId,
  onProjectChange,
  systemInstruction,
  onSystemInstructionChange,
  showAdvanced,
  onToggleAdvanced,
  projects,
  defaultModel,
  isSending,
  onSubmit,
}) => {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (prompt.trim() && !isSending) {
        onSubmit();
      }
    }
  };

  return (
    <div className="border-t border-seq-border bg-seq-surface/90 p-3 sm:p-4 space-y-3">
      {/* Context Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="w-44">
            <Select
              aria-label="Select AI model"
              value={selectedModel}
              onChange={(e) => onModelChange(e.target.value)}
              options={[
                { value: defaultModel, label: `Default (${defaultModel})` },
                { value: 'gemini-2.5-pro', label: 'gemini-2.5-pro' },
                { value: 'gemini-2.5-flash', label: 'gemini-2.5-flash' },
              ]}
            />
          </div>

          <div className="w-48">
            <Select
              aria-label="Bind project context"
              value={selectedProjectId}
              onChange={(e) => onProjectChange(e.target.value)}
              options={[
                { value: '', label: 'No Project Context' },
                ...projects.map((p) => ({ value: p.id, label: p.name })),
              ]}
            />
          </div>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onToggleAdvanced}
          leftIcon={<SlidersHorizontal className="h-3.5 w-3.5" />}
        >
          {showAdvanced ? 'Hide System Prompt' : 'System Prompt'}
        </Button>
      </div>

      {showAdvanced && (
        <Textarea
          rows={2}
          value={systemInstruction}
          onChange={(e) => onSystemInstructionChange(e.target.value)}
          placeholder="Optional system instruction injected into this AI chat request..."
        />
      )}

      {/* Prompt Input Row */}
      <div className="flex items-end gap-2.5">
        <div className="flex-1">
          <Textarea
            rows={2}
            value={prompt}
            onChange={(e) => onPromptChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Message SEQUENCE AI... (Enter to send, Shift+Enter for newline)"
            disabled={isSending}
          />
        </div>

        <Button
          type="button"
          onClick={onSubmit}
          isLoading={isSending}
          disabled={!prompt.trim() || isSending}
          rightIcon={<Send className="h-4 w-4" />}
          className="h-[62px] px-4"
        >
          Send
        </Button>
      </div>
    </div>
  );
};
