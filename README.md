# Mini Astrology Report Generator

A MERN stack mini astrology report application with user authentication, protected birth-details entry, and structured Vedic astrology reports powered by FreeAstrologyAPI.

## Live Demo

- **Frontend (Vercel):** https://client-rho-eight-53.vercel.app/
- **Backend (Render):** Deployed and hosted on Render.
- **Database:** MongoDB Atlas
- **Backend Health Check:** `https://YOUR-RENDER-BACKEND-URL/api/health`

## Tech Stack

- **Frontend:** React.js, Vite
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Atlas, Mongoose
- **Authentication:** JWT, bcrypt
- **External API:** FreeAstrologyAPI
- **Deployment:** Vercel (Frontend), Render (Backend)

## Prerequisites

- Node.js 18+
- MongoDB Atlas account (for cloud database)
- FreeAstrologyAPI API key

## Local Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd mini-astrology
```

### 2. Install Dependencies

```bash
npm install
npm install --prefix server
npm install --prefix client
```

### 3. Configure Environment Variables

Create the server environment file:

```bash
cp server/.env.example server/.env
```

On Windows Command Prompt:

```cmd
copy server\.env.example server\.env
```

Configure `server/.env`:

```env
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_strong_random_secret
FREE_ASTROLOGY_API_KEY=your_freeastrologyapi_key
FREE_ASTROLOGY_API_BASE_URL=https://json.freeastrologyapi.com
```

Never commit your actual API keys, database credentials, or JWT secrets.

### 4. Run the Application

Start both the Express server and React client:

```bash
npm run dev
```

Application URLs:

- Client: http://localhost:5173
- Server: http://localhost:5000
- Health Check: http://localhost:5000/api/health

You can also run them separately:

```bash
npm run server
npm run client
```

## Deployment

### Frontend Deployment – Vercel

The React + Vite frontend is deployed on Vercel.

Live URL: https://client-rho-eight-53.vercel.app/

Configure the frontend environment variable in Vercel to point to your deployed Render backend API.

```env
VITE_API_BASE_URL=https://YOUR-RENDER-BACKEND-URL
```

Redeploy the frontend after configuring environment variables.

### Backend Deployment – Render

The Express.js backend is deployed on Render.

Configure the following environment variables in the Render dashboard:

```env
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_strong_random_secret
FREE_ASTROLOGY_API_KEY=your_freeastrologyapi_key
FREE_ASTROLOGY_API_BASE_URL=https://json.freeastrologyapi.com
```

Make sure the backend CORS configuration allows requests from:

```text
https://client-rho-eight-53.vercel.app
```

### Database – MongoDB Atlas

MongoDB Atlas is used for cloud database hosting.

- Stores registered user accounts.
- Stores authenticated users' birth details.
- Provides persistent cloud database access.
- Connects to the backend through the MongoDB connection string.

## Implemented Features

- User registration with name, email, and password.
- Secure password hashing using bcrypt.
- JWT-based authentication and session management.
- User persistence in MongoDB Atlas.
- Protected `/birth-details` and `/report` routes.
- Authenticated birth-details form with:
  - Full Name
  - Date of Birth
  - Time of Birth
  - Place of Birth
- Server-side birth-details validation.
- Per-user birth-details persistence.
- FreeAstrologyAPI integration for:
  - Geocoding
  - Timezone lookup
  - Vedic planetary-position calculations
- Structured astrology report generation.
- Report summary and calculation metadata.
- Planetary-position table.
- Graceful handling of:
  - Loading states
  - Missing API keys
  - Network errors
  - API rate limits
  - Invalid locations
  - Fallback diagnostic states
- User logout functionality.

## Application Workflow

1. Users register or log in.
2. Authenticated users access the protected birth-details page.
3. Users enter their birth information.
4. The backend validates and stores the information in MongoDB Atlas.
5. The backend communicates with FreeAstrologyAPI to retrieve the required astrological calculations.
6. The application generates a structured Vedic astrology report.
7. Users can view their report through the protected report page.

## Project Architecture

```text
mini-astrology/
│
├── client/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── server/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── config/
│   ├── .env.example
│   └── package.json
│
├── package.json
└── README.md
```

## Security

- Passwords are hashed using bcrypt.
- Protected APIs use JWT authentication.
- Sensitive credentials are stored in environment variables.
- External astrology API requests are handled by the backend.
- MongoDB Atlas provides cloud database storage.

---

**Developed using the MERN Stack.**
