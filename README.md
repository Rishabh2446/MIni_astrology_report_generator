# Mini Astrology Report Generator

A MERN stack mini astrology report application with user authentication, protected birth-details entry, and structured Vedic astrology reports powered by FreeAstrologyAPI.

## Tech stack

- MongoDB + Mongoose
- Express.js
- React + Vite
- Node.js

## Prerequisites

- Node.js 18+
- MongoDB running locally, or a MongoDB Atlas connection string

## Setup

1. Install dependencies:

   ```bash
   npm install
   npm install --prefix server
   npm install --prefix client
   ```

2. Create the server environment file:

   ```bash
   cp server/.env.example server/.env
   ```

   On Windows Command Prompt, use:

   ```cmd
   copy server\.env.example server\.env
   ```

3. Edit `server/.env` and set a strong `JWT_SECRET` plus your FreeAstrologyAPI key:

   ```env
   MONGODB_URI=mongodb://127.0.0.1:27017/mini_astrology
   JWT_SECRET=replace-this-with-a-long-random-secret
   FREE_ASTROLOGY_API_KEY=your-freeastrologyapi-key
   FREE_ASTROLOGY_API_BASE_URL=https://json.freeastrologyapi.com
   ```

   `FREE_ASTROLOGY_API_BASE_URL` is optional and defaults to the public API base URL. Never commit the real API key.

4. Start MongoDB locally, or update `MONGODB_URI` to your Atlas connection string.

## Run locally

Start both the Express API and Vite React client:

```bash
npm run dev
```

- Client: http://localhost:5173
- Server: http://localhost:5000
- Health check: http://localhost:5000/api/health

You can also run each side separately:

```bash
npm run server
npm run client
```

## Implemented scope

- Registration with name, email ID, and password
- Password hashing with bcrypt
- JWT-based login/session state
- User persistence in MongoDB
- Protected `/birth-details` and `/report` routes
- Authenticated birth-details form with exact report inputs: Full Name, Date of Birth, Time of Birth, and Place of Birth
- Server-side birth-details validation and per-user MongoDB persistence
- FreeAstrologyAPI geocoding, timezone lookup, and Vedic planetary-position report generation
- Structured report summary, calculation metadata, and planetary-position table
- Graceful loading, missing-key, network, rate-limit, invalid-location, and fallback diagnostic states
- Logout
