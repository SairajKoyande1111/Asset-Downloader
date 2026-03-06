import type { Express } from "express";
import type { Server } from "http";
import { execFile } from "child_process";
import { api } from "@shared/routes";
import { z } from "zod";
import { promisify } from "util";
import rateLimit from "express-rate-limit";

const execFileAsync = promisify(execFile);

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Basic rate limiting (max 10 requests per minute per IP)
  const limiter = rateLimit({
    windowMs: 60 * 1000, 
    max: 10,
    message: { success: false, error: "Too many requests, please try again later." },
    standardHeaders: true,
    legacyHeaders: false,
  });

  app.post(api.download.path, limiter, async (req, res) => {
    try {
      const input = api.download.input.parse(req.body);
      
      // Run yt-dlp using execFile for safer subprocess calls and to prevent shell injection.
      // We pass the URL as an argument array.
      const { stdout } = await execFileAsync("yt-dlp", [
        "--get-url",
        "--no-playlist",
        input.url
      ], { timeout: 30000 }); // 30 seconds timeout
      
      const videoUrl = stdout.trim();
      
      if (!videoUrl) {
         return res.status(500).json({ success: false, error: "Could not fetch reel. Try again." });
      }
      
      res.json({ success: true, videoUrl });
    } catch (err: any) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ success: false, error: err.errors[0].message });
      }
      console.error("Error running yt-dlp:", err);
      res.status(500).json({ success: false, error: "Could not fetch reel. Try again." });
    }
  });

  return httpServer;
}
