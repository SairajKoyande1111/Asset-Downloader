import { z } from "zod";

export const downloadRequestSchema = z.object({
  url: z.string().url({ message: "Please enter a valid URL." })
    .refine((url) => url.includes('instagram.com'), { message: "Must be a valid Instagram URL" }),
});

export type DownloadRequest = z.infer<typeof downloadRequestSchema>;
