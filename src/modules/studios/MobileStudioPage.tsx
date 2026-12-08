import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Smartphone, Sparkles, Cpu } from 'lucide-react';
import { PageHeader } from '@/components/layout';
import { Badge, Button, Card, CardHeader, Input, Select, Textarea } from '@/components/ui';
import { ApiErrorAlert } from '@/components/feedback/ApiErrorAlert';
import { projectsApi } from '@/api/endpoints/projects.api';
import { aiBrainApi } from '@/api/endpoints/aiBrain.api';
import { normalizeApiError, type ApiClientError } from '@/api/apiError';
import { useUIStore } from '@/store/ui.store';

export const MobileStudioPage: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const setActiveProjectId = useUIStore((s) => s.setActiveProjectId);

  const [appName, setAppName] = useState('');
  const [mobileStack, setMobileStack] = useState('React Native, Expo, TypeScript');
  const [specification, setSpecification] = useState('');
  const [generateBrainPlan, setGenerateBrainPlan] = useState(true);
  const [studioError, setStudioError] = useState<ApiClientError | null>(null);

  const launchMutation = useMutation({
    mutationFn: async () => {
      const project = await projectsApi.create({
        name: appName.trim(),
        description: specification.trim() || undefined,
        techStack: mobileStack
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        metadata: {
          workspaceCategory: 'MOBILE_APP',
          studioOrigin: 'MobileStudioPage',
        },
      });

      if (generateBrainPlan && specification.trim().length >= 10) {
        await aiBrainApi.createPlan({
          projectId: project.id,
          goal: `Design and scaffold mobile application "${project.name}" using ${mobileStack}. Requirements: ${specification.trim()}`,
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
        title="Mobile App Creation Studio"
        description="Initialize cross-platform iOS & Android application workspaces backed by SEQUENCE AI Projects and AI Brain."
        badge={
          <Badge variant="indigo">
            <Smartphone className="h-3 w-3" />
            <span>iOS & Android Studio</span>
          </Badge>
        }
      />

      <ApiErrorAlert error={studioError} />

      <Card>
        <CardHeader
          title="Configure Mobile Application Blueprint"
          subtitle="Creates a real backend project record with mobile stack metadata and governed task planning"
          action={<Cpu className="h-5 w-5 text-seq-indigo" />}
        />

        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Mobile App Name"
              placeholder="e.g., Sequence Field Companion"
              value={appName}
              onChange={(e) => setAppName(e.target.value)}
            />

            <Select
              label="Mobile Framework Preset"
              value={mobileStack}
              onChange={(e) => setMobileStack(e.target.value)}
              options={[
                {
                  value: 'React Native, Expo, TypeScript',
                  label: 'React Native + Expo + TypeScript',
                },
                {
                  value: 'Flutter, Dart',
                  label: 'Flutter + Dart (iOS & Android)',
                },
                {
                  value: 'SwiftUI, Kotlin',
                  label: 'Native iOS (SwiftUI) + Android (Kotlin)',
                },
              ]}
            />
          </div>

          <Textarea
            label="Mobile Screens, Offline Storage & API Requirements"
            rows={4}
            placeholder="Describe navigation tabs, push notifications, offline sync, and backend API endpoints..."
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
              Also synthesize a governed AI Brain task plan for this mobile app (requires
              configured GEMINI_API_KEY on backend)
            </span>
          </label>

          <div className="flex justify-end">
            <Button
              disabled={appName.trim().length < 2}
              isLoading={launchMutation.isPending}
              onClick={() => launchMutation.mutate()}
              leftIcon={<Sparkles className="h-4 w-4" />}
            >
              Initialize Mobile App Project
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};
