import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Globe, Sparkles, Layers } from 'lucide-react';
import { PageHeader } from '@/components/layout';
import { Badge, Button, Card, CardHeader, Input, Select, Textarea } from '@/components/ui';
import { ApiErrorAlert } from '@/components/feedback/ApiErrorAlert';
import { projectsApi } from '@/api/endpoints/projects.api';
import { aiBrainApi } from '@/api/endpoints/aiBrain.api';
import { normalizeApiError, type ApiClientError } from '@/api/apiError';
import { useUIStore } from '@/store/ui.store';

export const WebsiteStudioPage: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const setActiveProjectId = useUIStore((s) => s.setActiveProjectId);

  const [siteName, setSiteName] = useState('');
  const [framework, setFramework] = useState('React, TypeScript, Tailwind CSS, Vite');
  const [specification, setSpecification] = useState('');
  const [generateBrainPlan, setGenerateBrainPlan] = useState(true);
  const [studioError, setStudioError] = useState<ApiClientError | null>(null);

  const launchMutation = useMutation({
    mutationFn: async () => {
      const project = await projectsApi.create({
        name: siteName.trim(),
        description: specification.trim() || undefined,
        techStack: framework
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        metadata: {
          workspaceCategory: 'WEBSITE',
          studioOrigin: 'WebsiteStudioPage',
        },
      });

      if (generateBrainPlan && specification.trim().length >= 10) {
        await aiBrainApi.createPlan({
          projectId: project.id,
          goal: `Architect and scaffold website "${project.name}" using ${framework}. Requirements: ${specification.trim()}`,
          autoExecuteSafeSteps: false,
        });
      }

      return project;
    },
    onSuccess: (project) => {
      setStudioError(null);
      setActiveProjectId(project.id);
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['brain', 'plans'] });
      navigate(`/projects/${project.id}`);
    },
    onError: (err) => setStudioError(normalizeApiError(err)),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Website Creation Studio"
        description="Initialize a structured web application project in PostgreSQL and optionally synthesize an AI Brain build plan."
        badge={
          <Badge variant="accent">
            <Globe className="h-3 w-3" />
            <span>Web Architecture Studio</span>
          </Badge>
        }
      />

      <ApiErrorAlert error={studioError} />

      <Card>
        <CardHeader
          title="Configure Web Application Blueprint"
          subtitle="Creates a real backend project record and links it to AI Brain & SWE sandboxes"
          action={<Layers className="h-5 w-5 text-seq-accent" />}
        />

        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Website / Web App Name"
              placeholder="e.g., Sequence Analytics Portal"
              value={siteName}
              onChange={(e) => setSiteName(e.target.value)}
            />

            <Select
              label="Frontend Stack Preset"
              value={framework}
              onChange={(e) => setFramework(e.target.value)}
              options={[
                {
                  value: 'React, TypeScript, Tailwind CSS, Vite',
                  label: 'React + TypeScript + Tailwind + Vite',
                },
                {
                  value: 'Next.js, TypeScript, Tailwind CSS, PostgreSQL',
                  label: 'Next.js Full-Stack + PostgreSQL',
                },
                {
                  value: 'HTML5, CSS3, Vanilla TypeScript',
                  label: 'Static / Lightweight Web App',
                },
              ]}
            />
          </div>

          <Textarea
            label="Functional Requirements & Pages"
            rows={4}
            placeholder="Describe routes, authentication needs, API integrations, and responsive layout goals..."
            value={specification}
            onChange={(e) => setSpecification(e.target.value)}
          />

          <label className="flex items-center gap-2.5 rounded-lg border border-seq-border bg-seq-canvas/80 px-3 py-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={generateBrainPlan}
              onChange={(e) => setGenerateBrainPlan(e.target.checked)}
              className="h-4 w-4 rounded border-seq-border bg-seq-canvas text-seq-accent focus:ring-seq-accent"
            />
            <span className="text-xs text-seq-text">
              Also synthesize a governed AI Brain task plan for this website (requires configured
              GEMINI_API_KEY on backend)
            </span>
          </label>

          <div className="flex justify-end">
            <Button
              disabled={siteName.trim().length < 2}
              isLoading={launchMutation.isPending}
              onClick={() => launchMutation.mutate()}
              leftIcon={<Sparkles className="h-4 w-4" />}
            >
              Initialize Website Project
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};
