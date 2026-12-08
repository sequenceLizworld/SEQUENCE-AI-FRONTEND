import { httpClient, unwrapData } from '@/api/httpClient';
import type { ApiSuccessResponse } from '@/types/api.types';
import type {
  TechCatalogEntry,
  TechComparisonResult,
  TechSourceVerificationResult,
} from '@/types/techDiscovery.types';

export interface CreateTechEntryRequest {
  name: string;
  category: string;
  description: string;
  officialWebsite: string;
  sourceRepository?: string;
  license: string;
  commercialUseAllowed?: boolean | null;
  licenseNotes?: string;
  apiAvailable?: boolean;
  pricingSummary: string;
  hardwareRequirements?: string;
  compatibility?: string[];
  securityConsiderations?: string;
  integrationNotes?: string;
}

export const techDiscoveryApi = {
  list(params?: {
    q?: string;
    category?: string;
    commercialOnly?: boolean;
    apiAvailable?: boolean;
  }): Promise<TechCatalogEntry[]> {
    return unwrapData(
      httpClient.get<ApiSuccessResponse<TechCatalogEntry[]>>('/tech-discovery', { params })
    );
  },

  compare(ids: string[]): Promise<TechComparisonResult> {
    return unwrapData(
      httpClient.post<ApiSuccessResponse<TechComparisonResult>>('/tech-discovery/compare', {
        ids,
      })
    );
  },

  getById(id: string): Promise<TechCatalogEntry> {
    return unwrapData(
      httpClient.get<ApiSuccessResponse<TechCatalogEntry>>(
        `/tech-discovery/${encodeURIComponent(id)}`
      )
    );
  },

  create(payload: CreateTechEntryRequest): Promise<TechCatalogEntry> {
    return unwrapData(
      httpClient.post<ApiSuccessResponse<TechCatalogEntry>>('/tech-discovery', payload)
    );
  },

  update(id: string, payload: Partial<CreateTechEntryRequest>): Promise<TechCatalogEntry> {
    return unwrapData(
      httpClient.patch<ApiSuccessResponse<TechCatalogEntry>>(
        `/tech-discovery/${encodeURIComponent(id)}`,
        payload
      )
    );
  },

  verifySource(id: string): Promise<TechSourceVerificationResult> {
    return unwrapData(
      httpClient.post<ApiSuccessResponse<TechSourceVerificationResult>>(
        `/tech-discovery/${encodeURIComponent(id)}/verify`
      )
    );
  },
};
