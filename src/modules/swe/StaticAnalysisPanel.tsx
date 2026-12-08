import React from 'react';
import { ShieldAlert, Play, CheckCircle2, FileSearch } from 'lucide-react';
import { Badge, type BadgeVariant, Button, Card, CardHeader, EmptyState } from '@/components/ui';
import type { StaticAnalysisFinding, StaticAnalysisReport } from '@/types/swe.types';

export interface StaticAnalysisPanelProps {
  report: StaticAnalysisReport | null;
  isRunning: boolean;
  hasProjectFiles: boolean;
  onRunAnalysis: () => void;
}

const severityVariant: Record<StaticAnalysisFinding['severity'], BadgeVariant> = {
  CRITICAL: 'danger',
  WARNING: 'warning',
  INFO: 'accent',
};

export const StaticAnalysisPanel: React.FC<StaticAnalysisPanelProps> = ({
  report,
  isRunning,
  hasProjectFiles,
  onRunAnalysis,
}) => {
  return (
    <Card className="space-y-4">
      <CardHeader
        title="Static Security & Code Quality Analysis"
        subtitle="Scans PostgreSQL-stored project source files for unsafe patterns, secrets, and structural defects"
        action={
          <Button
            size="sm"
            isLoading={isRunning}
            disabled={!hasProjectFiles || isRunning}
            onClick={onRunAnalysis}
            leftIcon={<Play className="h-3.5 w-3.5" />}
          >
            Run Static Analysis
          </Button>
        }
      />

      {!hasProjectFiles && (
        <EmptyState
          icon={<FileSearch className="h-5 w-5" />}
          title="No Project Source Files to Analyze"
          description="Add at least one source file in the Projects Workspace before running static analysis."
        />
      )}

      {hasProjectFiles && !report && (
        <EmptyState
          icon={<ShieldAlert className="h-5 w-5" />}
          title="Ready to Analyze Project Files"
          description="Click Run Static Analysis to execute POST /api/v1/swe/projects/:projectId/analyze against this project's stored files."
        />
      )}

      {report && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl border border-seq-border bg-seq-canvas/70 p-3">
              <p className="text-xs text-seq-muted">Analyzed Files</p>
              <p className="text-lg font-bold text-seq-text mt-0.5">{report.analyzedFiles}</p>
            </div>
            <div className="rounded-xl border border-seq-border bg-seq-canvas/70 p-3">
              <p className="text-xs text-seq-muted">Total Lines Scanned</p>
              <p className="text-lg font-bold text-seq-text mt-0.5">
                {report.totalLines.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-seq-border bg-seq-canvas/70 p-3">
              <p className="text-xs text-seq-muted">Findings Detected</p>
              <p className="text-lg font-bold text-seq-text mt-0.5">{report.findings.length}</p>
            </div>
          </div>

          {report.findings.length === 0 ? (
            <div className="rounded-xl border border-emerald-800/70 bg-emerald-950/40 p-4 flex items-center gap-3 text-emerald-200 text-xs sm:text-sm">
              <CheckCircle2 className="h-5 w-5 text-seq-success shrink-0" />
              <span>
                Zero static analysis issues detected across {report.analyzedFiles} file(s) at{' '}
                {new Date(report.generatedAt).toLocaleTimeString()}.
              </span>
            </div>
          ) : (
            <div className="space-y-2.5">
              {report.findings.map((finding, idx) => (
                <div
                  key={`${finding.filePath}-${finding.rule}-${idx}`}
                  className="rounded-xl border border-seq-border bg-seq-canvas/80 p-3.5 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={severityVariant[finding.severity]}>{finding.severity}</Badge>
                    <Badge variant="neutral">{finding.rule}</Badge>
                    <span className="text-xs font-mono text-seq-accent">
                      {finding.filePath}
                      {finding.line !== undefined ? `:${finding.line}` : ''}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-seq-text leading-relaxed">
                    {finding.message}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </Card>
  );
};
