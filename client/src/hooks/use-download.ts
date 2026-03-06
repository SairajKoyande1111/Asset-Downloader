import { useMutation } from "@tanstack/react-query";
import { api } from "@shared/routes";
import type { DownloadRequest } from "@shared/schema";

export function useDownload() {
  return useMutation({
    mutationFn: async (data: DownloadRequest) => {
      const res = await fetch(api.download.path, {
        method: api.download.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const json = await res.json();

      if (!res.ok) {
        let errorMessage = "Failed to process request";
        
        // Attempt to parse typed error responses based on status code
        if (res.status === 400) {
          const parsed = api.download.responses[400].safeParse(json);
          if (parsed.success) errorMessage = parsed.data.error;
        } else if (res.status === 429) {
          const parsed = api.download.responses[429].safeParse(json);
          if (parsed.success) errorMessage = parsed.data.error;
        } else if (res.status === 500) {
          const parsed = api.download.responses[500].safeParse(json);
          if (parsed.success) errorMessage = parsed.data.error;
        }

        // Fallback for unexpected error formats
        if (!errorMessage && json.error) errorMessage = json.error;
        if (!errorMessage && json.message) errorMessage = json.message;

        throw new Error(errorMessage);
      }

      return api.download.responses[200].parse(json);
    },
  });
}
