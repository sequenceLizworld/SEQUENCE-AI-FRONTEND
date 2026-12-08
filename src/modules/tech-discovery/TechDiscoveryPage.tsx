import React, { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Compass,
  Plus,
  Search,
  ExternalLink,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ShieldCheck,
  Scale,
  Edit3,
  Globe,
} from 'lucide-react';
import { PageHeader } from '@/components/layout';
import {
  AlertBanner,
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Select,
  Spinner,
} from '@/components/ui';
import { ApiErrorAlert } from '@/components/feedback/ApiErrorAlert';
import {
  techDiscoveryApi,
  type CreateTechEntryRequest,
} from '@/api/endpoints/techDiscovery.api';
import { normalizeApiError, type ApiClientError } from '@/api/apiError';
import { useAuthStore } from '@/store/auth.store';
import type {
  TechCatalogEntry,
  TechComparisonResult,
  TechSourceVerificationResult,
} from '@/types/techDiscovery.types';
import { TechEntryFormModal } from './TechEntryFormModal';
import { TechComparisonDrawer } from './TechComparisonDrawer';

export const TechDiscoveryPage: React.FC = () => {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const canManageCatalog = user?.role === 'OWNER' || user?.role === 'ADMIN';

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [commercialOnly, setCommercialOnly] = useState(false);
  const [apiAvailableOnly, setApiAvailableOnly] = useState(false);

  const [selectedIdsForCompare, setSelectedIdsForCompare] = useState<string[]>([]);
  const [comparisonResult, setComparisonResult] = useState<TechComparisonResult | null>(null);
  const [verificationBanner, setVerificationBanner] =
    useState<TechSourceVerificationResult | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<TechCatalogEntry | null>(null);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [techError, setTechError] = useState<ApiClientError | null>(null);

  const entriesQuery = useQuery({
    queryKey: ['tech-discovery', search, categoryFilter, commercialOnly, apiAvailableOnly],
    queryFn: () =>
      techDiscoveryApi.list({
        q: search.trim() || undefined,
        category: categoryFilter || undefined,
        commercialOnly: commercialOnly || undefined,
        apiAvailable: apiAvailableOnly || undefined,
      }),
  });

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const entry of entriesQuery.data ?? []) {
      set.add(entry.category);
    }
    return Array.from(set).sort();
  }, [entriesQuery.data]);

  const saveEntryMutation = useMutation({
    mutationFn: (params: { payload: CreateTechEntryRequest; editingId?: string }) =>
      params.editingId
        ? techDiscoveryApi.update(params.editingId, params.payload)
        : techDiscoveryApi.create(params.payload),
    onSuccess: () => {
      setTechError(null);
      setFormOpen(false);
      setEditingEntry(null);
      queryClient.invalidateQueries({ queryKey: ['tech-discovery'] });
    },
    onError: (err) => setTechError(normalizeApiError(err)),
  });

  const verifyMutation = useMutation({
    mutationFn: (id: string) => techDiscoveryApi.verifySource(id),
    onMutate: (id) => setVerifyingId(id),
    onSuccess: (result) => {
      setTechError(null);
      setVerificationBanner(result);
      queryClient.invalidateQueries({ queryKey: ['tech-discovery'] });
    },
    onError: (err) => setTechError(normalizeApiError(err)),
    onSettled: () => setVerifyingId(null),
  });

  const compareMutation = useMutation({
    mutationFn: (ids: string[]) => techDiscoveryApi.compare(ids),
    onSuccess: (result) => {
      setTechError(null);
      setComparisonResult(result);
    },
    onError: (err) => setTechError(normalizeApiError(err)),
  });

  const toggleCompareSelection = (id: string) => {
    setSelectedIdsForCompare((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 5) {
        return prev;
      }
      return [...prev, id];
    });
  };

  const entries = entriesQuery.data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Technology Discovery & Verification Centre"
        description="Curated AI models, frameworks, and developer tools with license compliance and live URL verification."
        badge={
          <Badge variant="accent">
            <Compass className="h-3 w-3" />
            <span>{entries.length} Verified Entries</span>
          </Badge>
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {selectedIdsForCompare.length >= 2 && (
              <Button
                variant="secondary"
                isLoading={compareMutation.isPending}
                onClick={() => compareMutation.mutate(selectedIdsForCompare)}
                leftIcon={<Scale className="h-4 w-4" />}
              >
                Compare Selected ({selectedIdsForCompare.length})
              </Button>
            )}
            {canManageCatalog && (
              <Button
                onClick={() => {
                  setEditingEntry(null);
                  setFormOpen(true);
                }}
                leftIcon={<Plus className="h-4 w-4" />}
              >
                Add Technology
              </Button>
            )}
          </div>
        }
      />

      {verificationBanner && (
        <AlertBanner
          variant={verificationBanner.officialWebsiteReachable ? 'success' : 'warning'}
          title={`Source Verification: ${verificationBanner.name}`}
          description={`Official Website: ${
            verificationBanner.officialWebsiteReachable
              ? `Reachable (HTTP ${verificationBanner.officialStatusCode ?? 200})`
              : 'Unreachable'
          }${
            verificationBanner.sourceRepoReachable !== null
              ? ` • Source Repository: ${
                  verificationBanner.sourceRepoReachable
                    ? `Reachable (HTTP ${verificationBanner.sourceRepoStatusCode ?? 200})`
                    : 'Unreachable'
                }`
              : ''
          } • Checked ${new Date(verificationBanner.verifiedAt).toLocaleTimeString()}`}
        />
      )}

      <ApiErrorAlert error={techError} />

      {/* Search & Compliance Filter Bar */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-5">
            <Input
              label="Search Catalog"
              placeholder="Search technologies, licenses, or capabilities..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              leftAddon={<Search className="h-4 w-4" />}
            />
          </div>

          <div className="md:col-span-3">
            <Select
              label="Category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              options={[
                { value: '', label: 'All Categories' },
                ...categories.map((cat) => ({ value: cat, label: cat })),
              ]}
            />
          </div>

          <div className="md:col-span-4 flex flex-wrap items-center gap-3 pb-1">
            <label className="flex items-center gap-2 text-xs text-seq-text cursor-pointer select-none">
              <input
                type="checkbox"
                checked={commercialOnly}
                onChange={(e) => setCommercialOnly(e.target.checked)}
                className="h-4 w-4 rounded border-seq-border bg-seq-canvas text-seq-accent"
              />
              <span>Commercial Use OK</span>
            </label>

            <label className="flex items-center gap-2 text-xs text-seq-text cursor-pointer select-none">
              <input
                type="checkbox"
                checked={apiAvailableOnly}
                onChange={(e) => setApiAvailableOnly(e.target.checked)}
                className="h-4 w-4 rounded border-seq-border bg-seq-canvas text-seq-accent"
              />
              <span>API Available</span>
            </label>
          </div>
        </div>
      </Card>

      {/* Catalog Grid */}
      {entriesQuery.isLoading ? (
        <Card className="p-8 flex justify-center">
          <Spinner label="Loading technology catalog..." />
        </Card>
      ) : entries.length === 0 ? (
        <EmptyState
          icon={<Compass className="h-5 w-5" />}
          title="No Matching Technologies"
          description="Adjust your search filters or register a new technology entry if you hold Owner or Admin privileges."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {entries.map((entry) => {
            const isSelected = selectedIdsForCompare.includes(entry.id);
            return (
              <Card key={entry.id} className="flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-semibold text-seq-text">{entry.name}</h3>
                        <Badge variant="indigo">{entry.category}</Badge>
                        <Badge variant="neutral">{entry.license}</Badge>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        {entry.commercialUseAllowed === true && (
                          <span className="inline-flex items-center gap-1 text-seq-success">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Commercial OK</span>
                          </span>
                        )}
                        {entry.commercialUseAllowed === false && (
                          <span className="inline-flex items-center gap-1 text-seq-danger">
                            <XCircle className="h-3.5 w-3.5" />
                            <span>Restricted License</span>
                          </span>
                        )}
                        {entry.commercialUseAllowed === null && (
                          <span className="inline-flex items-center gap-1 text-seq-warning">
                            <HelpCircle className="h-3.5 w-3.5" />
                            <span>Review License</span>
                          </span>
                        )}
                        {entry.apiAvailable && <Badge variant="accent">API Ready</Badge>}
                      </div>
                    </div>

                    <label className="inline-flex items-center gap-1.5 text-xs text-seq-muted cursor-pointer select-none shrink-0">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        disabled={!isSelected && selectedIdsForCompare.length >= 5}
                        onChange={() => toggleCompareSelection(entry.id)}
                        className="h-4 w-4 rounded border-seq-border bg-seq-canvas text-seq-accent"
                      />
                      <span>Compare</span>
                    </label>
                  </div>

                  <p className="text-xs sm:text-sm text-seq-muted leading-relaxed">
                    {entry.description}
                  </p>

                  <div className="rounded-lg border border-seq-border bg-seq-canvas/70 p-2.5 text-xs space-y-1">
                    <p className="text-seq-text">
                      <span className="text-seq-muted">Pricing:</span> {entry.pricingSummary}
                    </p>
                    {entry.hardwareRequirements && (
                      <p className="text-seq-text">
                        <span className="text-seq-muted">Hardware:</span>{' '}
                        {entry.hardwareRequirements}
                      </p>
                    )}
                    {entry.securityConsiderations && (
                      <p className="text-seq-text">
                        <span className="text-seq-muted">Security:</span>{' '}
                        {entry.securityConsiderations}
                      </p>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-seq-border flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <a
                      href={entry.officialWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-seq-accent hover:underline"
                    >
                      <Globe className="h-3.5 w-3.5" />
                      <span>Website</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                    {entry.sourceRepository && (
                      <a
                        href={entry.sourceRepository}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-seq-accent hover:underline"
                      >
                        <span>Source Repo</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>

                  {canManageCatalog && (
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        isLoading={verifyingId === entry.id}
                        onClick={() => verifyMutation.mutate(entry.id)}
                        leftIcon={<ShieldCheck className="h-3.5 w-3.5" />}
                      >
                        Verify URLs
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setEditingEntry(entry);
                          setFormOpen(true);
                        }}
                        leftIcon={<Edit3 className="h-3.5 w-3.5" />}
                      >
                        Edit
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <TechEntryFormModal
        open={formOpen}
        editingEntry={editingEntry}
        isSubmitting={saveEntryMutation.isPending}
        onClose={() => {
          setFormOpen(false);
          setEditingEntry(null);
        }}
        onSave={async (payload, editingId) => {
          await saveEntryMutation.mutateAsync({ payload, editingId });
        }}
      />

      <TechComparisonDrawer
        comparison={comparisonResult}
        onClose={() => setComparisonResult(null)}
      />
    </div>
  );
};
