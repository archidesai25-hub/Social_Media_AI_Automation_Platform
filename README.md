
# AI Social Media Automation Platform MVP (MERN Stack)

A professional, easy-to-maintain, full-stack **MERN (MongoDB, Express, React, Node.js)** Social Media Automation Platform MVP. Built using **JavaScript (no TypeScript)** and modern SaaS UI design principles.

---

## 🌟 Key Features

1. **Authentication & Profile Security**:
   - Register, Login, Logout using **JWT** and **bcrypt** password hashing.
   - Protected API routes & React frontend routes.
   - User profile customization (avatar, password change, default AI tone & platform preferences).

2. **Dashboard Overview**:
   - KPI metrics cards: Total Posts, Drafts, Scheduled, Published, Connected Accounts.
   - Recent Posts feed with quick status indicators.
   - Upcoming Scheduled Posts timeline.
   - Integrated Recharts engagement chart with clear **Demo Data** indicators when platform APIs are unconfigured.

3. **AI Content Studio**:
   - Multi-parameter prompt form (Platform, Content Type, Tone, Topic, Audience, Keywords, CTA).
   - Generates formatted captions, hashtags, CTAs, and short topic titles via **Google Gemini AI API** (or fallback template engine).
   - Interactive content refiner: *Make Shorter*, *Make Longer*, *Change Tone*, *Regenerate*, *Copy*, *Save Draft / Schedule*.

4. **Posts Management & Editor**:
   - Filter by Platform, Status (Draft, Scheduled, Published, Failed), Content Type, or text Search.
   - Post Editor with **Live Mockup Previews** for Instagram, LinkedIn, X, and Facebook.

5. **Content Calendar & Scheduling**:
   - Month view and List view for visual post planning.
   - Background **Node.js scheduler worker** that monitors due posts every 30 seconds and updates post publishing statuses automatically.

6. **Social Accounts Integration Architecture**:
   - Architecture supporting Instagram, LinkedIn, X, and Facebook.
   - Displays clear warning banner when API credentials are missing from `.env` without blocking any application functionality.

7. **Media Library**:
   - Upload images (JPEG, PNG, WEBP) directly to local storage or Cloudinary.
   - Direct image picker inside the Post Editor.

8. **Analytics Dashboard**:
   - Interactive Recharts graphs tracking Likes, Comments, Shares, and Engagement Rates over time.

---

## 🛠️ Technology Stack

- **Frontend**: React.js, Vite, JavaScript, Tailwind CSS, Lucide React icons, Recharts, Axios, React Router DOM.
- **Backend**: Node.js, Express.js, JavaScript, Mongoose, JWT, bcryptjs, Multer, Helmet, CORS, Rate Limiter.
- **Database**: MongoDB.
- **AI Engine**: Google Gemini API via server-side REST integration (`/api/ai`).

---

## 📂 Project Structure

```
social-media-automation/
├── client/                     # Vite + React (JavaScript) + Tailwind CSS
│   ├── src/
│   │   ├── components/         # Header, Sidebar, Toast, Skeleton, Modals
│   │   ├── context/            # AuthContext, ThemeContext
│   │   ├── layouts/            # DashboardLayout, AuthLayout
│   │   ├── pages/              # Landing, Login, Register, Dashboard, AIStudio, Posts, Calendar, Accounts, Analytics, Media, Settings
│   │   ├── services/           # Axios API instance
│   │   ├── App.jsx             # Router definition
│   │   ├── index.css           # Tailwind & design system styles
│   │   └── main.jsx            # Entry point
│   ├── package.json
│   └── vite.config.js
│
├── server/                     # Node.js + Express (JavaScript)
│   ├── config/                 # DB connection (Mongoose)
│   ├── controllers/            # Auth, Post, AI, Media, Account, Analytics controllers
│   ├── middleware/             # Auth guard, upload, error handler, rate limit
│   ├── models/                 # User, Post, SocialAccount, Media, Analytics schemas
│   ├── routes/                 # Express API routes
│   ├── services/               # aiService.js, schedulerService.js, socialPublishService.js
│   ├── utils/                  # Seed script (seedData.js)
│   ├── app.js                  # Express setup
│   └── server.js               # Entry point
│
├── .env.example
├── .gitignore
└── README.md
```

---

## 🚀 Quick Setup & Run Instructions

### Prerequisites
- **Node.js** (v18 or higher)
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas connection string.

### 1. Backend Setup
```bash
cd server
npm install
# Copy environment file
cp .env.example .env

# Run database seeder for instant demo data (Optional)
npm run seed

# Start server in dev mode
npm run dev
```
The server will run at `http://localhost:5000`.

### 2. Frontend Setup
```bash
cd client
npm install
npm run dev
```
The Vite development server will launch at `http://localhost:5173`.

---

## 🔐 Environment Variables (`.env`)

See `.env.example` at root for detailed key instructions:
- `PORT=5000`
- `MONGODB_URI=mongodb://127.0.0.1:27017/social_media_automation`
- `JWT_SECRET=your_jwt_secret_key`
- `CLIENT_URL=http://localhost:5173`
- `AI_API_KEY=your_gemini_api_key_here`

---

## 📡 Key REST API Endpoints

- **Authentication**: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PUT /api/auth/profile`
- **Posts**: `GET /api/posts`, `POST /api/posts`, `PUT /api/posts/:id`, `DELETE /api/posts/:id`
- **AI Studio**: `POST /api/ai/generate-content`, `POST /api/ai/improve-content`, `POST /api/ai/generate-hashtags`
- **Media**: `GET /api/media`, `POST /api/media` (image upload), `DELETE /api/media/:id`
- **Social Accounts**: `GET /api/social-accounts`, `POST /api/social-accounts/connect`
- **Analytics**: `GET /api/analytics`


