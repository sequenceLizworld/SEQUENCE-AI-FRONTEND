import { httpClient, unwrapData } from '@/api/httpClient';
import type { ApiSuccessResponse } from '@/types/api.types';
import type {
  CodeChangeRecord,
  SandboxTestResultRecord,
  StaticAnalysisReport,
} from '@/types/swe.types';

export const sweApi = {
  analyzeProject(projectId: string): Promise<StaticAnalysisReport> {
    return unwrapData(
      httpClient.post<ApiSuccessResponse<StaticAnalysisReport>>(
        `/swe/projects/${encodeURIComponent(projectId)}/analyze`
      )
    );
  },

  proposeChanges(
    projectId: string,
    payload: {
      filePath: string;
      changeType?: 'CREATE' | 'UPDATE' | 'DELETE';
      proposedContent: string;
      rationale: string;
    }
  ): Promise<CodeChangeRecord> {
    return unwrapData(
      httpClient.post<ApiSuccessResponse<CodeChangeRecord>>(
        `/swe/projects/${encodeURIComponent(projectId)}/propose-changes`,
        payload
      )
    );
  },

  reviewChange(
    projectId: string,
    changeId: string,
    payload: { approved: boolean; applyImmediately?: boolean }
  ): Promise<CodeChangeRecord> {
    return unwrapData(
      httpClient.post<ApiSuccessResponse<CodeChangeRecord>>(
        `/swe/projects/${encodeURIComponent(projectId)}/changes/${encodeURIComponent(changeId)}/review`,
        payload
      )
    );
  },

  runTests(
    projectId: string,
    payload: {
      suiteName: string;
      runner: 'node-check' | 'python-syntax';
      entryFile: string;
    }
  ): Promise<SandboxTestResultRecord> {
    return unwrapData(
      httpClient.post<ApiSuccessResponse<SandboxTestResultRecord>>(
        `/swe/projects/${encodeURIComponent(projectId)}/run-tests`,
        payload
      )
    );
  },

  listChanges(projectId: string): Promise<CodeChangeRecord[]> {
    return unwrapData(
      httpClient.get<ApiSuccessResponse<CodeChangeRecord[]>>(
        `/swe/projects/${encodeURIComponent(projectId)}/changes`
      )
    );
  },

  listTestResults(projectId: string): Promise<SandboxTestResultRecord[]> {
    return unwrapData(
      httpClient.get<ApiSuccessResponse<SandboxTestResultRecord[]>>(
        `/swe/projects/${encodeURIComponent(projectId)}/test-results`
      )
    );
  },
};
