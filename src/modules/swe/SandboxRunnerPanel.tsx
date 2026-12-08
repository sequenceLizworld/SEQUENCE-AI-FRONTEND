import React, { useState } from 'react';
import { Terminal, Play, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { Badge, Button, Card, CardHeader, EmptyState, Input, Select } from '@/components/ui';
import type { ProjectFileRecord } from '@/types/projects.types';
import type { SandboxTestResultRecord } from '@/types/swe.types';

export interface SandboxRunnerPanelProps {
  files: ProjectFileRecord[];
  testResults: SandboxTestResultRecord[];
  isRunning: boolean;
  onRunTests: (payload: {
    suiteName: string;
    runner: 'node-check' | 'python-syntax';
    entryFile: string;
  }) => Promise<void>;
}

export const SandboxRunnerPanel: React.FC<SandboxRunnerPanelProps> = ({
  files,
  testResults,
  isRunning,
  onRunTests,
}) => {
  const [suiteName, setSuiteName] = useState('Syntax & Entry Verification');
  const [runner, setRunner] = useState<'node-check' | 'python-syntax'>('node-check');
  const [entryFile, setEntryFile] = useState(files[0]?.filePath ?? '');

  const resolvedEntryFile = entryFile || files[0]?.filePath || '';

  const handleRun = async () => {
    if (!suiteName.trim() || !resolvedEntryFile.trim()) return;
    await onRunTests({
      suiteName: suiteName.trim(),
      runner,
      entryFile: resolvedEntryFile.trim(),
    });
  };

  return (
    <Card className="space-y-5">
      <CardHeader
        title="Isolated Sandbox Test Runner"
        subtitle="Executes restricted node --check or python3 -m py_compile verification in an ephemeral temp sandbox"
        action={<Terminal className="h-5 w-5 text-seq-accent" />}
      />

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        <div className="md:col-span-4">
          <Input
            label="Test Suite Name"
            value={suiteName}
            onChange={(e) => setSuiteName(e.target.value)}
            placeholder="Syntax Verification Suite"
          />
        </div>

        <div className="md:col-span-3">
          <Select
            label="Sandbox Runner"
            value={runner}
            onChange={(e) => setRunner(e.target.value as 'node-check' | 'python-syntax')}
            options={[
              { value: 'node-check', label: 'node-check (node --check)' },
              { value: 'python-syntax', label: 'python-syntax (py_compile)' },
            ]}
          />
        </div>

        <div className="md:col-span-3">
          {files.length > 0 ? (
            <Select
              label="Entry File"
              value={resolvedEntryFile}
              onChange={(e) => setEntryFile(e.target.value)}
              options={files.map((f) => ({ value: f.filePath, label: f.filePath }))}
            />
          ) : (
            <Input
              label="Entry File"
              value={entryFile}
              onChange={(e) => setEntryFile(e.target.value)}
              placeholder="src/index.js"
            />
          )}
        </div>

        <div className="md:col-span-2">
          <Button
            className="w-full"
            isLoading={isRunning}
            disabled={!resolvedEntryFile.trim() || !suiteName.trim() || isRunning}
            onClick={handleRun}
            leftIcon={<Play className="h-3.5 w-3.5" />}
          >
            Run Test
          </Button>
        </div>
      </div>

      <div className="space-y-3 pt-2 border-t border-seq-border">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-seq-muted">
          Sandbox Execution History ({testResults.length})
        </h4>

        {testResults.length === 0 ? (
          <EmptyState
            icon={<Terminal className="h-5 w-5" />}
            title="No Sandbox Runs Recorded"
            description="Select a project entry file and runner above to verify syntax in an isolated sandbox."
          />
        ) : (
          <div className="space-y-3">
            {testResults.map((result) => (
              <div
                key={result.id}
                className="rounded-xl border border-seq-border bg-seq-canvas/80 p-4 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {result.passed ? (
                      <Badge variant="success">
                        <CheckCircle2 className="h-3 w-3" />
                        <span>PASSED (exit {result.exitCode})</span>
                      </Badge>
                    ) : (
                      <Badge variant="danger">
                        <XCircle className="h-3 w-3" />
                        <span>FAILED (exit {result.exitCode})</span>
                      </Badge>
                    )}
                    <span className="text-sm font-semibold text-seq-text">{result.suiteName}</span>
                    <Badge variant="neutral">{result.runner}</Badge>
                  </div>

                  <span className="inline-flex items-center gap-1 text-xs text-seq-muted">
                    <Clock className="h-3 w-3" />
                    <span>
                      {result.durationMs}ms • {new Date(result.createdAt).toLocaleString()}
                    </span>
                  </span>
                </div>

                {result.stdout && (
                  <div>
                    <p className="text-[11px] font-semibold text-seq-muted mb-1">STDOUT</p>
                    <pre className="rounded-lg border border-seq-border bg-seq-surface p-2.5 text-xs font-mono text-emerald-300 overflow-x-auto">
                      {result.stdout}
                    </pre>
                  </div>
                )}

                {result.stderr && (
                  <div>
                    <p className="text-[11px] font-semibold text-seq-muted mb-1">STDERR</p>
                    <pre className="rounded-lg border border-rose-800/70 bg-rose-950/40 p-2.5 text-xs font-mono text-rose-200 overflow-x-auto">
                      {result.stderr}
                    </pre>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
};
