# Instagram Reel Downloader (VPS Deployment)

This is a React + Node.js web application that uses `yt-dlp` to download Instagram Reels. It's designed to bypass datacenter IP blocking by using `yt-dlp` rather than raw HTTP requests.

## Architecture

- **Backend:** Node.js / Express
- **Frontend:** React (Vite/Create React App)
- **Engine:** yt-dlp (child process)

## 1. VPS Setup Requirements (Ubuntu/Debian)

### Install Node.js and PM2
```bash
# Install Node.js (if not already installed)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2 globally to keep the app running
sudo npm install -g pm2
```

### Install yt-dlp
```bash
# Install yt-dlp directly from GitHub releases
sudo curl -L https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp -o /usr/local/bin/yt-dlp
sudo chmod a+rx /usr/local/bin/yt-dlp

# Verify installation
yt-dlp --version
```

### Keeping yt-dlp Updated (Important!)
Instagram frequently changes its API. If downloads stop working, you must update `yt-dlp`:
```bash
sudo yt-dlp -U
```
*Tip: You might want to add a cron job to update yt-dlp daily.*

## 2. App Setup

### Backend
1. Clone/copy these files to your VPS (e.g., `/var/www/instagram-downloader`)
2. Install backend dependencies:
   ```bash
   cd /var/www/instagram-downloader
   npm install
   ```
3. Set up environment variables:
   ```bash
   cp .env.example .env
   ```

### Frontend
Since this repo primarily contains the raw `App.jsx`, if you're setting up the frontend from scratch on the VPS:
1. Create a new React app: `npx create-vite client --template react`
2. Replace `client/src/App.jsx` with the provided `src/App.jsx`
3. Install axios: `npm install axios`
4. Build the frontend: `npm run build`
5. *Note: For production, configure the frontend to point to your live domain API, or serve the built static files via Express.*

## 3. Running Locally (Development)

```bash
# Run the backend
npm run dev

# (In another terminal) Run the frontend
npm run dev
```

## 4. Deploying on VPS with PM2

To keep your backend running persistently:

```bash
# Start the app with PM2
pm2 start server.js --name "instagram-downloader"

# Save the PM2 list so it restarts on server reboot
pm2 save

# Setup PM2 to start on system boot
pm2 startup
# (Run the command PM2 outputs to complete the startup configuration)
```

## 5. Nginx Reverse Proxy (Recommended)

You should not expose the Node.js port directly to the internet. Instead, use Nginx to map port 80/443 (HTTP/HTTPS) to your Node app running on port 3000.

Basic Nginx config `/etc/nginx/sites-available/instagram-downloader`:
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        # If you are serving static frontend via Nginx, configure it here
        # root /var/www/instagram-downloader/client/dist;
        # index index.html;
        # try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

Don't forget to set up SSL with Let's Encrypt (Certbot)!
