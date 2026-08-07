# TaskFlow - Git & VPS Practice App

A production-ready full-stack application built for practicing Git commands and deploying to a Virtual Private Server (VPS).

## Tech Stack
- **Frontend**: Vanilla HTML5, CSS3 (Glassmorphism design), and JavaScript. Served directly via Nginx.
- **Backend**: Node.js, Express API server.
- **Database**: SQLite3 (optimized with Write-Ahead Logging `WAL` mode).

---

## Project Structure
```text
Practice_App/
├── backend/
│   ├── database.db      # SQLite Database file (generated on startup)
│   ├── package.json
│   └── server.js        # Express application logic
├── frontend/
│   ├── index.html       # Single Page Application UI
│   ├── style.css        # Premium styles
│   └── app.js           # API integration
└── README.md
```

---

## Running Locally for Testing

### 1. Start the Backend Server
```bash
cd backend
npm install
npm start
```
The backend will launch at `http://localhost:5000`.

### 2. View the Frontend
You can open `frontend/index.html` directly in your browser or run a simple local web server:
- If using VS Code, right-click `frontend/index.html` -> **Open with Live Server**.
- Or use any static file server.

---

## How to Practice Deployment Tomorrow (Summary)

Once you clone this repository on your VPS:

### 1. Backend Setup (using PM2)
```bash
cd backend
npm install
pm2 start server.js --name "practice-backend"
```

### 2. Nginx Setup
Point Nginx to serve the static frontend folder directly, and proxy `/api/` to the Node.js port `5000`.

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    # Static Frontend files
    location / {
        root /var/www/my-app/frontend;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    # Proxy API calls to Node.js backend
    location /api/ {
        proxy_pass http://localhost:5000/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```
