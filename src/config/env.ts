import { z } from 'zod';

const frontendEnvSchema = z.object({
  VITE_API_BASE_URL: z
    .string()
    .url('VITE_API_BASE_URL must be a valid URL (e.g., http://localhost:5000/api/v1)')
    .default('http://localhost:5000/api/v1'),
  VITE_APP_NAME: z.string().min(1).default('SEQUENCE AI'),
});

const parsed = frontendEnvSchema.safeParse({
  VITE_API_BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1',
  VITE_APP_NAME: import.meta.env.VITE_APP_NAME || 'SEQUENCE AI',
});

if (!parsed.success) {
  console.error('Invalid frontend environment configuration:', parsed.error.flatten().fieldErrors);
  throw new Error('Frontend environment configuration validation failed.');
}

export const env = {
  apiBaseUrl: parsed.data.VITE_API_BASE_URL.replace(/\/+$/, ''),
  appName: parsed.data.VITE_APP_NAME,
  isDev: import.meta.env.DEV,
  isProd: import.meta.env.PROD,
} as const;
