import React, { useEffect, useState } from 'react';
import { AlertBanner, Button, Input, Modal, Textarea } from '@/components/ui';
import type { GitHubWriteActionType } from './GitHubRepoExplorer';

export interface GitHubWriteOperationsModalProps {
  action: GitHubWriteActionType | null;
  repoFullName: string;
  activeBranch: string;
  defaultBranch: string;
  isSubmitting: boolean;
  onClose: () => void;
  onCreateBranch: (payload: { branchName: string; fromBranch: string }) => Promise<void>;
  onCommitFile: (payload: {
    branch: string;
    filePath: string;
    content: string;
    commitMessage: string;
  }) => Promise<void>;
  onCreatePullRequest: (payload: {
    title: string;
    head: string;
    base: string;
    body?: string;
  }) => Promise<void>;
}

export const GitHubWriteOperationsModal: React.FC<GitHubWriteOperationsModalProps> = ({
  action,
  repoFullName,
  activeBranch,
  defaultBranch,
  isSubmitting,
  onClose,
  onCreateBranch,
  onCommitFile,
  onCreatePullRequest,
}) => {
  const [branchName, setBranchName] = useState('');
  const [fromBranch, setFromBranch] = useState(activeBranch);
  const [targetBranch, setTargetBranch] = useState(activeBranch);
  const [filePath, setFilePath] = useState('');
  const [fileContent, setFileContent] = useState('');
  const [commitMessage, setCommitMessage] = useState('');
  const [prTitle, setPrTitle] = useState('');
  const [prHead, setPrHead] = useState(activeBranch);
  const [prBase, setPrBase] = useState(defaultBranch);
  const [prBody, setPrBody] = useState('');

  useEffect(() => {
    if (!action) return;
    setBranchName('');
    setFromBranch(activeBranch);
    setTargetBranch(activeBranch);
    setFilePath('');
    setFileContent('');
    setCommitMessage('');
    setPrTitle('');
    setPrHead(activeBranch);
    setPrBase(defaultBranch);
    setPrBody('');
  }, [action, activeBranch, defaultBranch]);

  if (!action) return null;

  const titleMap: Record<GitHubWriteActionType, string> = {
    branch: `Create Branch in ${repoFullName}`,
    commit: `Commit File to ${repoFullName}`,
    pull: `Open Pull Request in ${repoFullName}`,
  };

  const handleConfirm = async () => {
    if (action === 'branch') {
      if (!branchName.trim()) return;
      await onCreateBranch({
        branchName: branchName.trim(),
        fromBranch: fromBranch.trim() || defaultBranch,
      });
    } else if (action === 'commit') {
      if (!targetBranch.trim() || !filePath.trim() || !commitMessage.trim()) return;
      await onCommitFile({
        branch: targetBranch.trim(),
        filePath: filePath.trim(),
        content: fileContent,
        commitMessage: commitMessage.trim(),
      });
    } else if (action === 'pull') {
      if (!prTitle.trim() || !prHead.trim() || !prBase.trim()) return;
      await onCreatePullRequest({
        title: prTitle.trim(),
        head: prHead.trim(),
        base: prBase.trim(),
        body: prBody.trim() || undefined,
      });
    }
  };

  return (
    <Modal
      open={Boolean(action)}
      onClose={onClose}
      title={titleMap[action]}
      subtitle="Explicit operator confirmation required before mutating remote GitHub state"
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button isLoading={isSubmitting} onClick={handleConfirm}>
            {action === 'branch'
              ? 'Create Branch'
              : action === 'commit'
                ? 'Push Commit'
                : 'Create Pull Request'}
          </Button>
        </>
      }
    >
      <AlertBanner
        variant="warning"
        title="Remote GitHub Mutation"
        description="This action writes directly to GitHub via your encrypted backend connection and is recorded in the SEQUENCE AI audit log."
      />

      {action === 'branch' && (
        <div className="space-y-4">
          <Input
            label="New Branch Name"
            placeholder="feat/sequence-ai-hardening"
            value={branchName}
            onChange={(e) => setBranchName(e.target.value)}
          />
          <Input
            label="Source Base Branch"
            placeholder="main"
            value={fromBranch}
            onChange={(e) => setFromBranch(e.target.value)}
          />
        </div>
      )}

      {action === 'commit' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Target Branch"
              value={targetBranch}
              onChange={(e) => setTargetBranch(e.target.value)}
            />
            <Input
              label="Repository File Path"
              placeholder="src/config/security.ts"
              value={filePath}
              onChange={(e) => setFilePath(e.target.value)}
            />
          </div>
          <Input
            label="Commit Message"
            placeholder="feat: add security configuration module"
            value={commitMessage}
            onChange={(e) => setCommitMessage(e.target.value)}
          />
          <Textarea
            label="File Content"
            rows={10}
            className="font-mono text-xs"
            value={fileContent}
            onChange={(e) => setFileContent(e.target.value)}
            placeholder="// Complete file content to commit..."
          />
        </div>
      )}

      {action === 'pull' && (
        <div className="space-y-4">
          <Input
            label="Pull Request Title"
            placeholder="feat: implement governed AI workflow"
            value={prTitle}
            onChange={(e) => setPrTitle(e.target.value)}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Head Branch (Source)"
              value={prHead}
              onChange={(e) => setPrHead(e.target.value)}
            />
            <Input
              label="Base Branch (Target)"
              value={prBase}
              onChange={(e) => setPrBase(e.target.value)}
            />
          </div>
          <Textarea
            label="Pull Request Description (Optional)"
            rows={4}
            value={prBody}
            onChange={(e) => setPrBody(e.target.value)}
            placeholder="Summarize changes, verification checks, and rollback notes..."
          />
        </div>
      )}
    </Modal>
  );
};
