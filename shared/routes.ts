import { z } from 'zod';
import { downloadRequestSchema } from './schema';

export const errorSchemas = {
  validation: z.object({
    success: z.boolean(),
    error: z.string(),
  }),
  internal: z.object({
    success: z.boolean(),
    error: z.string(),
  }),
};

export const api = {
  download: {
    method: 'POST' as const,
    path: '/api/download' as const,
    input: downloadRequestSchema,
    responses: {
      200: z.object({
        success: z.boolean(),
        videoUrl: z.string()
      }),
      400: z.object({
        success: z.boolean(),
        error: z.string()
      }),
      429: z.object({
        success: z.boolean(),
        error: z.string()
      }),
      500: z.object({
        success: z.boolean(),
        error: z.string()
      })
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
