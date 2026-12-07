export interface TechCatalogEntry {
  id: string;
  name: string;
  category: string;
  description: string;
  officialWebsite: string;
  sourceRepository: string | null;
  license: string;
  commercialUseAllowed: boolean | null;
  licenseNotes: string | null;
  apiAvailable: boolean;
  pricingSummary: string;
  hardwareRequirements: string | null;
  compatibility: string[];
  securityConsiderations: string | null;
  integrationNotes: string | null;
  lastVerifiedAt: string;
  createdAt: string;
  updatedAt: string;
  verificationStatus?: 'UNVERIFIED_LICENSE_TERMS' | 'VERIFIED_METADATA';
  sequenceAiCompatible?: boolean;
}

export interface TechComparisonResult {
  comparedCount: number;
  items: Array<
    Pick<
      TechCatalogEntry,
      | 'id'
      | 'name'
      | 'category'
      | 'license'
      | 'commercialUseAllowed'
      | 'apiAvailable'
      | 'pricingSummary'
      | 'hardwareRequirements'
      | 'compatibility'
      | 'securityConsiderations'
      | 'lastVerifiedAt'
    >
  >;
}

export interface TechSourceVerificationResult {
  id: string;
  name: string;
  officialWebsite: string;
  reachable: boolean;
  httpStatus: number;
  message: string;
  verifiedAt: string;
}
