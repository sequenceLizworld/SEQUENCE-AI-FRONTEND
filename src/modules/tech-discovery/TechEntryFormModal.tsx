import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, Input, Modal, Select, Textarea } from '@/components/ui';
import type { CreateTechEntryRequest } from '@/api/endpoints/techDiscovery.api';
import type { TechCatalogEntry } from '@/types/techDiscovery.types';

const techEntrySchema = z.object({
  name: z.string().min(2, 'Technology name must be at least 2 characters').max(150),
  category: z.string().min(2, 'Category is required').max(100),
  description: z.string().min(10, 'Description must be at least 10 characters').max(4000),
  officialWebsite: z.string().url('Enter a valid https:// official website URL'),
  sourceRepository: z
    .string()
    .trim()
    .refine((val) => !val || /^https?:\/\/.+/.test(val), 'Enter a valid repository URL')
    .optional(),
  license: z.string().min(1, 'SPDX or license name is required').max(120),
  commercialUseMode: z.enum(['ALLOWED', 'RESTRICTED', 'UNKNOWN']),
  licenseNotes: z.string().max(1000).optional(),
  apiAvailable: z.boolean(),
  pricingSummary: z.string().min(2, 'Pricing summary is required').max(500),
  hardwareRequirements: z.string().max(500).optional(),
  compatibilityInput: z.string().optional(),
  securityConsiderations: z.string().max(2000).optional(),
  integrationNotes: z.string().max(2000).optional(),
});

type TechEntryFormValues = z.infer<typeof techEntrySchema>;

export interface TechEntryFormModalProps {
  open: boolean;
  editingEntry: TechCatalogEntry | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSave: (payload: CreateTechEntryRequest, editingId?: string) => Promise<void>;
}

export const TechEntryFormModal: React.FC<TechEntryFormModalProps> = ({
  open,
  editingEntry,
  isSubmitting,
  onClose,
  onSave,
}) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TechEntryFormValues>({
    resolver: zodResolver(techEntrySchema),
    defaultValues: {
      name: '',
      category: 'LLM Runtime',
      description: '',
      officialWebsite: '',
      sourceRepository: '',
      license: 'Apache-2.0',
      commercialUseMode: 'ALLOWED',
      licenseNotes: '',
      apiAvailable: true,
      pricingSummary: 'Open-source self-hosted / usage-based API',
      hardwareRequirements: '',
      compatibilityInput: 'Linux, Docker, Node.js, Python',
      securityConsiderations: '',
      integrationNotes: '',
    },
  });

  useEffect(() => {
    if (!open) return;
    if (editingEntry) {
      reset({
        name: editingEntry.name,
        category: editingEntry.category,
        description: editingEntry.description,
        officialWebsite: editingEntry.officialWebsite,
        sourceRepository: editingEntry.sourceRepository ?? '',
        license: editingEntry.license,
        commercialUseMode:
          editingEntry.commercialUseAllowed === true
            ? 'ALLOWED'
            : editingEntry.commercialUseAllowed === false
              ? 'RESTRICTED'
              : 'UNKNOWN',
        licenseNotes: editingEntry.licenseNotes ?? '',
        apiAvailable: editingEntry.apiAvailable,
        pricingSummary: editingEntry.pricingSummary,
        hardwareRequirements: editingEntry.hardwareRequirements ?? '',
        compatibilityInput: editingEntry.compatibility.join(', '),
        securityConsiderations: editingEntry.securityConsiderations ?? '',
        integrationNotes: editingEntry.integrationNotes ?? '',
      });
    } else {
      reset({
        name: '',
        category: 'LLM Runtime',
        description: '',
        officialWebsite: '',
        sourceRepository: '',
        license: 'Apache-2.0',
        commercialUseMode: 'ALLOWED',
        licenseNotes: '',
        apiAvailable: true,
        pricingSummary: 'Open-source self-hosted / usage-based API',
        hardwareRequirements: '',
        compatibilityInput: 'Linux, Docker, Node.js, Python',
        securityConsiderations: '',
        integrationNotes: '',
      });
    }
  }, [open, editingEntry, reset]);

  const onSubmit = async (values: TechEntryFormValues) => {
    const commercialUseAllowed =
      values.commercialUseMode === 'ALLOWED'
        ? true
        : values.commercialUseMode === 'RESTRICTED'
          ? false
          : null;

    const compatibility = (values.compatibilityInput ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    await onSave(
      {
        name: values.name.trim(),
        category: values.category.trim(),
        description: values.description.trim(),
        officialWebsite: values.officialWebsite.trim(),
        sourceRepository: values.sourceRepository?.trim() || undefined,
        license: values.license.trim(),
        commercialUseAllowed,
        licenseNotes: values.licenseNotes?.trim() || undefined,
        apiAvailable: values.apiAvailable,
        pricingSummary: values.pricingSummary.trim(),
        hardwareRequirements: values.hardwareRequirements?.trim() || undefined,
        compatibility,
        securityConsiderations: values.securityConsiderations?.trim() || undefined,
        integrationNotes: values.integrationNotes?.trim() || undefined,
      },
      editingEntry?.id
    );
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingEntry ? `Edit Catalog Entry: ${editingEntry.name}` : 'Register Verified Technology'}
      subtitle="Owner & Admin curated catalog with license compliance and live endpoint verification"
      size="xl"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="seq-tech-entry-form" isLoading={isSubmitting}>
            {editingEntry ? 'Save Updates' : 'Add to Catalog'}
          </Button>
        </>
      }
    >
      <form
        id="seq-tech-entry-form"
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4"
        noValidate
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Technology Name"
            placeholder="e.g., Ollama / vLLM / PostgreSQL pgvector"
            error={errors.name?.message}
            {...register('name')}
          />
          <Input
            label="Category"
            placeholder="e.g., LLM Runtime, Vector Database, Frontend Framework"
            error={errors.category?.message}
            {...register('category')}
          />
        </div>

        <Textarea
          label="Technical Overview"
          rows={3}
          placeholder="Capabilities, architectural strengths, and primary use cases..."
          error={errors.description?.message}
          {...register('description')}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Official Website URL"
            placeholder="https://..."
            error={errors.officialWebsite?.message}
            {...register('officialWebsite')}
          />
          <Input
            label="Source Repository URL (Optional)"
            placeholder="https://github.com/..."
            error={errors.sourceRepository?.message}
            {...register('sourceRepository')}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            label="License"
            placeholder="MIT, Apache-2.0, Proprietary"
            error={errors.license?.message}
            {...register('license')}
          />
          <Select
            label="Commercial Use Status"
            options={[
              { value: 'ALLOWED', label: 'Commercial Use Allowed' },
              { value: 'RESTRICTED', label: 'Non-Commercial / Restricted' },
              { value: 'UNKNOWN', label: 'Requires Legal Review' },
            ]}
            {...register('commercialUseMode')}
          />
          <Input
            label="Pricing Summary"
            placeholder="Free / MIT or $X per 1M tokens"
            error={errors.pricingSummary?.message}
            {...register('pricingSummary')}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Hardware Requirements (Optional)"
            placeholder="e.g., 16GB VRAM GPU or CPU-only"
            {...register('hardwareRequirements')}
          />
          <Input
            label="Platform Compatibility (Comma-separated)"
            placeholder="Linux, macOS, Docker, REST API"
            {...register('compatibilityInput')}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Textarea
            label="Security Considerations (Optional)"
            rows={2}
            placeholder="Data residency, telemetry defaults, sandboxing notes..."
            {...register('securityConsiderations')}
          />
          <Textarea
            label="Integration & License Notes (Optional)"
            rows={2}
            placeholder="SDK notes or specific license clauses..."
            {...register('integrationNotes')}
          />
        </div>

        <label className="flex items-center gap-2.5 rounded-lg border border-seq-border bg-seq-canvas/80 px-3 py-2.5 cursor-pointer select-none">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-seq-border bg-seq-canvas text-seq-accent focus:ring-seq-accent"
            {...register('apiAvailable')}
          />
          <span className="text-xs text-seq-text">
            Exposes programmatic REST / SDK API for SEQUENCE AI integration
          </span>
        </label>
      </form>
    </Modal>
  );
};
