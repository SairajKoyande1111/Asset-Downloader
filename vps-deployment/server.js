require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { execFile } = require('child_process');
const { promisify } = require('util');
const rateLimit = require('express-rate-limit');

const execFileAsync = promisify(execFile);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Basic rate limiting to prevent abuse
// Max 10 requests per minute per IP
const limiter = rateLimit({
  windowMs: 60 * 1000, 
  max: 10,
  message: { success: false, error: "Too many requests, please try again later." },
  standardHeaders: true,
  legacyHeaders: false,
});

app.post('/api/download', limiter, async (req, res) => {
  const { url } = req.body;

  if (!url || typeof url !== 'string') {
    return res.status(400).json({ success: false, error: 'URL is required' });
  }

  // Basic validation to ensure it's an Instagram URL
  if (!url.includes('instagram.com')) {
    return res.status(400).json({ success: false, error: 'Must be a valid Instagram URL' });
  }

  try {
    // We use execFile which is safer than exec to prevent shell injection attacks
    // We pass the URL as part of the arguments array rather than directly into the command string
    const { stdout } = await execFileAsync('yt-dlp', [
      '--get-url',
      '--no-playlist',
      url
    ], { timeout: 30000 }); // 30 second timeout

    const videoUrl = stdout.trim();

    if (!videoUrl) {
      return res.status(500).json({ success: false, error: 'Could not fetch reel. Try again.' });
    }

    return res.json({ success: true, videoUrl });
  } catch (error) {
    console.error('Error fetching with yt-dlp:', error);
    return res.status(500).json({ success: false, error: 'Could not fetch reel. Try again.' });
  }
});

// Serve the built frontend
// app.use(express.static('dist'));

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Make sure to use Nginx as a reverse proxy to forward traffic to port ${PORT}`);
});
