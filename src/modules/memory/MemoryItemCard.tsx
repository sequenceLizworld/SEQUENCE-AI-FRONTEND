import React from 'react';
import { Pin, Edit3, Trash2, Tag, Clock, Sparkles } from 'lucide-react';
import { Badge, type BadgeVariant, Button, Card } from '@/components/ui';
import type { MemoryCategory, MemoryRecord } from '@/types/memory.types';

export interface MemoryItemCardProps {
  memory: MemoryRecord;
  projectName?: string;
  isBusy: boolean;
  onTogglePin: (memory: MemoryRecord) => void;
  onEdit: (memory: MemoryRecord) => void;
  onDelete: (memoryId: string) => void;
}

const categoryVariants: Record<MemoryCategory, BadgeVariant> = {
  SYSTEM_RULE: 'danger',
  ARCHITECTURE_DECISION: 'accent',
  PROJECT_CONTEXT: 'indigo',
  TECHNICAL_PATTERN: 'success',
  USER_PREFERENCE: 'warning',
  FACT: 'neutral',
};

export const MemoryItemCard: React.FC<MemoryItemCardProps> = ({
  memory,
  projectName,
  isBusy,
  onTogglePin,
  onEdit,
  onDelete,
}) => {
  return (
    <Card className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={categoryVariants[memory.category]}>{memory.category}</Badge>
            <Badge variant="neutral">
              <Sparkles className="h-3 w-3 text-seq-accent" />
              <span>Importance {memory.importance}/10</span>
            </Badge>
            {memory.isPinned && (
              <Badge variant="warning">
                <Pin className="h-3 w-3" />
                <span>Pinned</span>
              </Badge>
            )}
            {projectName && <Badge variant="indigo">Project: {projectName}</Badge>}
          </div>

          <h3 className="text-sm sm:text-base font-semibold text-seq-text break-words">
            {memory.title}
          </h3>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <Button
            size="sm"
            variant={memory.isPinned ? 'warning' : 'outline'}
            disabled={isBusy}
            onClick={() => onTogglePin(memory)}
            leftIcon={<Pin className="h-3.5 w-3.5" />}
          >
            {memory.isPinned ? 'Unpin' : 'Pin'}
          </Button>

          <Button
            size="sm"
            variant="outline"
            disabled={isBusy}
            onClick={() => onEdit(memory)}
            leftIcon={<Edit3 className="h-3.5 w-3.5" />}
          >
            Edit
          </Button>

          <Button
            size="sm"
            variant="ghost"
            disabled={isBusy}
            onClick={() => onDelete(memory.id)}
            aria-label={`Delete memory ${memory.title}`}
            className="text-seq-muted hover:text-seq-danger"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <p className="text-xs sm:text-sm text-seq-text/90 whitespace-pre-wrap break-words leading-relaxed bg-seq-canvas/70 rounded-lg border border-seq-border/80 p-3">
        {memory.content}
      </p>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-seq-muted pt-1">
        <div className="flex flex-wrap items-center gap-1.5">
          {memory.tags.length > 0 ? (
            memory.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 rounded bg-seq-elevated px-2 py-0.5 text-seq-muted"
              >
                <Tag className="h-2.5 w-2.5" />
                <span>{tag}</span>
              </span>
            ))
          ) : (
            <span>No tags</span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {memory.expiresAt && (
            <span className="inline-flex items-center gap-1 text-seq-warning">
              <Clock className="h-3 w-3" />
              <span>Expires {new Date(memory.expiresAt).toLocaleDateString()}</span>
            </span>
          )}
          <span>Updated {new Date(memory.updatedAt).toLocaleString()}</span>
        </div>
      </div>
    </Card>
  );
};
