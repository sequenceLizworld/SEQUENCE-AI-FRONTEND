export type ProposalStatus =
  | 'DRAFT'
  | 'AWAITING_OWNER_APPROVAL'
  | 'APPROVED'
  | 'REJECTED'
  | 'APPLIED'
  | 'ROLLED_BACK';

export interface StaticAnalysisFinding {
  filePath: string;
  severity: 'INFO' | 'WARNING' | 'HIGH' | 'CRITICAL';
  category: 'SYNTAX' | 'SECURITY' | 'DEPENDENCY' | 'ARCHITECTURE';
  message: string;
  line?: number;
}

export interface StaticAnalysisReport {
  projectId: string;
  projectName: string;
  analyzedAt: string;
  metrics: {
    fileCount: number;
    totalLines: number;
    languageBreakdown: Record<string, number>;
    criticalCount: number;
    highCount: number;
    warningCount: number;
  };
  findings: StaticAnalysisFinding[];
}

export interface CodeChangeRecord {
  id: string;
  projectId: string;
  filePath: string;
  changeType: string;
  diffPatch: string;
  rationale: string;
  status: ProposalStatus;
  approvedById: string | null;
  appliedAt: string | null;
  createdAt: string;
}

export interface SandboxTestResultRecord {
  id: string;
  projectId: string;
  suiteName: string;
  passed: boolean;
  totalTests: number;
  passedTests: number;
  failedTests: number;
  durationMs: number;
  outputLog: string;
  createdAt: string;
}
