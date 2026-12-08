import React, { useState } from 'react';
import { Plus, Trash2, ShieldAlert } from 'lucide-react';
import { AlertBanner, Button, Input, Modal, Textarea } from '@/components/ui';
import type { InspectSelfDevRequest } from '@/api/endpoints/selfDev.api';

export interface SelfDevInspectModalProps {
  open: boolean;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmitInspect: (payload: InspectSelfDevRequest) => Promise<void>;
}

interface ModificationDraft {
  filePath: string;
  proposedContent: string;
}

export const SelfDevInspectModal: React.FC<SelfDevInspectModalProps> = ({
  open,
  isSubmitting,
  onClose,
  onSubmitInspect,
}) => {
  const [title, setTitle] = useState('');
  const [rationale, setRationale] = useState('');
  const [targetFilesInput, setTargetFilesInput] = useState('');
  const [runSandboxVerification, setRunSandboxVerification] = useState(true);
  const [modifications, setModifications] = useState<ModificationDraft[]>([]);

  const addModificationRow = () => {
    setModifications((prev) => [...prev, { filePath: '', proposedContent: '' }]);
  };

  const updateModificationRow = (
    index: number,
    field: keyof ModificationDraft,
    value: string
  ) => {
    setModifications((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  };

  const removeModificationRow = (index: number) => {
    setModifications((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleConfirm = async () => {
    const targetFiles = targetFilesInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (title.trim().length < 5 || rationale.trim().length < 10 || targetFiles.length === 0) {
      return;
    }

    const cleanedMods = modifications
      .filter((m) => m.filePath.trim().length > 0)
      .map((m) => ({
        filePath: m.filePath.trim(),
        proposedContent: m.proposedContent,
      }));

    await onSubmitInspect({
      title: title.trim(),
      rationale: rationale.trim(),
      targetFiles,
      proposedModifications: cleanedMods.length > 0 ? cleanedMods : undefined,
      runSandboxVerification,
    });

    setTitle('');
    setRationale('');
    setTargetFilesInput('');
    setModifications([]);
  };

  const targetFilesCount = targetFilesInput
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean).length;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Submit Self-Development Inspection Proposal"
      subtitle="Analyzes target backend modules, validates path allowlists, and queues proposal in AWAITING_OWNER_APPROVAL"
      size="xl"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            isLoading={isSubmitting}
            disabled={
              title.trim().length < 5 ||
              rationale.trim().length < 10 ||
              targetFilesCount === 0 ||
              isSubmitting
            }
            onClick={handleConfirm}
          >
            Run Inspection & Queue Proposal
          </Button>
        </>
      }
    >
      <AlertBanner
        variant="warning"
        title="Zero Autonomous Self-Modification"
        description="Submitting an inspection never alters live source code. Protected paths (.env, secrets, migrations, lockfiles) are rejected by the backend, and execution requires explicit OWNER approval and confirmation."
      />

      <Input
        label="Proposal Title"
        placeholder="e.g., Harden rate-limiter headers on /api/v1/ai/chat"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <Textarea
        label="Engineering Rationale & Security Impact"
        rows={3}
        placeholder="Explain the architectural reason, expected behavior, and rollback safety..."
        value={rationale}
        onChange={(e) => setRationale(e.target.value)}
      />

      <Input
        label="Target Source File Paths (Comma-separated relative paths)"
        placeholder="src/modules/ai-engine/aiEngine.routes.ts, src/config/security.ts"
        value={targetFilesInput}
        onChange={(e) => setTargetFilesInput(e.target.value)}
      />

      <label className="flex items-center gap-2.5 rounded-lg border border-seq-border bg-seq-canvas/80 px-3 py-2.5 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={runSandboxVerification}
          onChange={(e) => setRunSandboxVerification(e.target.checked)}
          className="h-4 w-4 rounded border-seq-border bg-seq-canvas text-seq-accent focus:ring-seq-accent"
        />
        <span className="text-xs text-seq-text">
          Run isolated sandbox syntax verification on proposed file modifications before review
        </span>
      </label>

      <div className="space-y-3 pt-2 border-t border-seq-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-seq-warning" />
            <span className="text-xs font-semibold uppercase tracking-wider text-seq-muted">
              Proposed File Modifications ({modifications.length})
            </span>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={addModificationRow}
            leftIcon={<Plus className="h-3.5 w-3.5" />}
          >
            Add File Diff
          </Button>
        </div>

        {modifications.map((mod, idx) => (
          <div
            key={idx}
            className="rounded-xl border border-seq-border bg-seq-canvas/70 p-3.5 space-y-3"
          >
            <div className="flex items-end gap-2">
              <div className="flex-1">
                <Input
                  label={`Modification #${idx + 1} — File Path`}
                  placeholder="src/modules/..."
                  value={mod.filePath}
                  onChange={(e) => updateModificationRow(idx, 'filePath', e.target.value)}
                />
              </div>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => removeModificationRow(idx)}
                aria-label="Remove file modification"
                className="text-seq-muted hover:text-seq-danger"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>

            <Textarea
              label="Proposed Full File Content"
              rows={6}
              className="font-mono text-xs"
              value={mod.proposedContent}
              onChange={(e) => updateModificationRow(idx, 'proposedContent', e.target.value)}
              placeholder="// Complete proposed replacement file content..."
            />
          </div>
        ))}
      </div>
    </Modal>
  );
};
