export interface GitHubConnectionRecord {
  id: string;
  userId: string;
  githubUserId: string;
  githubUsername: string;
  scopes: string[];
  isActive: boolean;
  lastSyncedAt: string | null;
  createdAt: string;
  updatedAt?: string;
  _count?: {
    repositories: number;
  };
}

export interface GitHubRepositoryRecord {
  id: string;
  connectionId: string;
  projectId: string | null;
  githubRepoId: string;
  fullName: string;
  defaultBranch: string;
  isPrivate: boolean;
  htmlUrl: string;
  description: string | null;
  language: string | null;
  lastSyncedAt: string | null;
  updatedAt: string;
}

export interface GitHubBranchItem {
  name: string;
  protected: boolean;
  commit: {
    sha: string;
  };
}

export interface GitHubCommitItem {
  sha: string;
  html_url: string;
  commit: {
    message: string;
    author: {
      name: string;
      date: string;
    };
  };
}

export interface GitHubContentEntry {
  name: string;
  path: string;
  sha: string;
  size: number;
  type: 'file' | 'dir' | 'symlink' | 'submodule';
  content?: string;
  encoding?: string;
  html_url?: string;
}

export interface GitHubPullRequestResponse {
  number: number;
  html_url: string;
  state: string;
  title: string;
}
