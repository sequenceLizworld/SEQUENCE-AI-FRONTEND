import { httpClient, unwrapData } from '@/api/httpClient';
import type { ApiSuccessResponse } from '@/types/api.types';
import type {
  GitHubBranchItem,
  GitHubCommitItem,
  GitHubConnectionRecord,
  GitHubContentEntry,
  GitHubPullRequestResponse,
  GitHubRepositoryRecord,
} from '@/types/github.types';

export const githubApi = {
  getOAuthUrl(): Promise<{ authorizationUrl: string; state: string }> {
    return unwrapData(
      httpClient.get<ApiSuccessResponse<{ authorizationUrl: string; state: string }>>(
        '/github/oauth/url'
      )
    );
  },

  oauthCallback(code: string, state?: string): Promise<GitHubConnectionRecord> {
    return unwrapData(
      httpClient.get<ApiSuccessResponse<GitHubConnectionRecord>>('/github/oauth/callback', {
        params: { code, state },
      })
    );
  },

  connectWithToken(accessToken: string): Promise<GitHubConnectionRecord> {
    return unwrapData(
      httpClient.post<ApiSuccessResponse<GitHubConnectionRecord>>('/github/connect/token', {
        accessToken,
      })
    );
  },

  listConnections(): Promise<GitHubConnectionRecord[]> {
    return unwrapData(
      httpClient.get<ApiSuccessResponse<GitHubConnectionRecord[]>>('/github/connections')
    );
  },

  deleteConnection(connectionId: string): Promise<{ disconnected: boolean }> {
    return unwrapData(
      httpClient.delete<ApiSuccessResponse<{ disconnected: boolean }>>(
        `/github/connections/${encodeURIComponent(connectionId)}`
      )
    );
  },

  syncRepositories(payload: {
    connectionId: string;
    projectId?: string;
  }): Promise<GitHubRepositoryRecord[]> {
    return unwrapData(
      httpClient.post<ApiSuccessResponse<GitHubRepositoryRecord[]>>('/github/repos/sync', payload)
    );
  },

  listRepositories(connectionId: string): Promise<GitHubRepositoryRecord[]> {
    return unwrapData(
      httpClient.get<ApiSuccessResponse<GitHubRepositoryRecord[]>>(
        `/github/connections/${encodeURIComponent(connectionId)}/repos`
      )
    );
  },

  listBranches(repoId: string): Promise<GitHubBranchItem[]> {
    return unwrapData(
      httpClient.get<ApiSuccessResponse<GitHubBranchItem[]>>(
        `/github/repos/${encodeURIComponent(repoId)}/branches`
      )
    );
  },

  listCommits(repoId: string, branch?: string): Promise<GitHubCommitItem[]> {
    return unwrapData(
      httpClient.get<ApiSuccessResponse<GitHubCommitItem[]>>(
        `/github/repos/${encodeURIComponent(repoId)}/commits`,
        { params: branch ? { branch } : undefined }
      )
    );
  },

  getContents(
    repoId: string,
    params?: { path?: string; ref?: string }
  ): Promise<GitHubContentEntry | GitHubContentEntry[]> {
    return unwrapData(
      httpClient.get<ApiSuccessResponse<GitHubContentEntry | GitHubContentEntry[]>>(
        `/github/repos/${encodeURIComponent(repoId)}/contents`,
        { params }
      )
    );
  },

  createBranch(
    repoId: string,
    payload: { branchName: string; fromBranch?: string }
  ): Promise<{ ref: string; sha: string }> {
    return unwrapData(
      httpClient.post<ApiSuccessResponse<{ ref: string; sha: string }>>(
        `/github/repos/${encodeURIComponent(repoId)}/branches`,
        payload
      )
    );
  },

  commitFile(
    repoId: string,
    payload: {
      branch: string;
      filePath: string;
      content: string;
      commitMessage: string;
    }
  ): Promise<{ commitSha: string; filePath: string }> {
    return unwrapData(
      httpClient.post<ApiSuccessResponse<{ commitSha: string; filePath: string }>>(
        `/github/repos/${encodeURIComponent(repoId)}/commits`,
        payload
      )
    );
  },

  createPullRequest(
    repoId: string,
    payload: {
      title: string;
      head: string;
      base: string;
      body?: string;
    }
  ): Promise<GitHubPullRequestResponse> {
    return unwrapData(
      httpClient.post<ApiSuccessResponse<GitHubPullRequestResponse>>(
        `/github/repos/${encodeURIComponent(repoId)}/pulls`,
        payload
      )
    );
  },
};
