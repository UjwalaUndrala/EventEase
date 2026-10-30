# EventEase – College Event Discovery and Management Platform

EventEase is a centralized platform connecting students and organizers across multiple colleges for hackathons, workshops, symposiums, coding competitions, and cultural events.

## Tech Stack
- **Frontend:** React.js (Vite), Tailwind CSS, React Router DOM, Axios, Lucide React, React Hot Toast, Recharts
- **Backend:** Node.js, Express.js, Mongoose, JWT, bcryptjs
- **Database:** Local MongoDB Community Server (`mongodb://127.0.0.1:27017/eventease`)

## Architecture
- `client/`: Modern Single Page Application (SPA) built with Vite
- `server/`: RESTful API built with Express, structured cleanly into config, controllers, middleware, models, routes, and utils

## Getting Started

### 1. Prerequisites
- Node.js (v18+)
- MongoDB Community Server running locally on port `27017`

### 2. Backend Setup
```bash
cd server
npm install
npm run dev
```

### 3. Frontend Setup
```bash
cd client
npm install
npm run dev
```

### 4. Health Check
Once running, the backend health status can be queried at:
`http://localhost:5000/api/health`
