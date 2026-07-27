# AluVerse — Alumni Student Network 🎓🚀

A centralized, enterprise-grade full-stack web application connecting students and alumni for professional networking, mentorship, career opportunities, event management, and real-time collaboration.

---

## 🌟 Key Features

- 👤 **Student & Alumni Profiles**: Comprehensive user profiles featuring skills, work experience, graduation batch, department, and contact info.
- 🗂 **Alumni Directory**: High-performance searchable directory with department, batch, and keyword filtering.
- 📰 **Social Feed & Activity**: Share status updates, post announcements, engage with likes and comment threads.
- 💼 **Opportunities Hub**: Job and internship listings featuring salary ranges, work mode tags (Remote/Hybrid/Onsite), and direct application links.
- 🎯 **Challenges & Hackathons**: Cash reward bounty challenges and competitive skill competitions.
- 🚀 **Startups Incubator**: Showcase student & alumni startup ventures, taglines, and investment opportunities.
- 📅 **Events Management**: Virtual and offline events with interactive RSVP tracking and calendar integration.
- 💬 **Real-Time Communication**: Socket.IO powered real-time messaging and notification system.
- 🛡 **Role-Based Access Control (RBAC)**: Secure access rules for Admin, Student, and Alumni roles.

---

## 🛠 Tech Stack

### Frontend
- **Framework**: React 18 + Vite
- **Styling**: Vanilla CSS + TailwindCSS + Radix UI
- **Icons & Animations**: Lucide React + Framer Motion
- **HTTP Client**: Axios (with Bearer token auto-interceptor)
- **Real-Time**: Socket.IO Client

### Backend
- **Runtime**: Node.js + Express 5
- **Database**: MongoDB Atlas + Mongoose 9
- **Real-Time Engine**: Socket.IO 4
- **Security**: JWT (JSON Web Tokens), Bcrypt password hashing, CORS, RBAC middleware
- **File Uploads**: Multer + Cloudinary

---

## 📁 Repository Structure

```
├── frontend/               # React 18 + Vite Frontend Application
│   ├── public/             # Static public assets
│   ├── src/
│   │   ├── components/     # Reusable UI components & modals
│   │   ├── contexts/       # React context state (AuthContext, RealTimeContext)
│   │   ├── features/       # Feature modules (Feed, Directory, Opportunities)
│   │   ├── services/       # Axios API client & endpoints
│   │   ├── styles/         # Global CSS design system & tokens
│   │   ├── App.jsx         # Main application routes & guards
│   │   └── main.jsx        # App entry point
│   ├── package.json
│   └── vite.config.js
│
├── backend3/               # Node.js + Express + MongoDB Backend Service
│   ├── data/               # CSV alumni seed data
│   ├── scripts/            # Seed & import utility scripts
│   ├── src/
│   │   ├── controllers/    # API controllers
│   │   ├── middleware/     # Auth, RBAC, & profile guards
│   │   ├── models/         # Mongoose schemas (User, Post, Event, Internship, Startup)
│   │   ├── routes/         # Express route handlers (/api/auth, /api/users, /api/posts, etc.)
│   │   ├── services/       # Business logic & email handlers
│   │   ├── utils/          # Utilities & CSV manager
│   │   └── index.js        # Express & Socket.IO server setup
│   └── package.json
│
└── README.md               # Project documentation
```

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js (v18+ recommended)
- npm (v9+)
- MongoDB Atlas account (or local MongoDB daemon)

### 1. Backend Setup
```bash
cd backend3
npm install
```

Create a `.env` file in `backend3/`:
```env
PORT=4000
NODE_ENV=development
JWT_SECRET=your_super_secret_jwt_key
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxx.mongodb.net/aluverse?retryWrites=true&w=majority
DB_NAME=aluverse
FRONTEND_URL=http://localhost:5173
```

Start the backend server:
```bash
npm start
```
The server will run on `http://localhost:4000`.

### 2. Frontend Setup
```bash
cd frontend
npm install
```

Create a `.env` file in `frontend/`:
```env
VITE_API_URL=http://localhost:4000/api
```

Start the Vite development server:
```bash
npm run dev
```
The application will run on `http://localhost:5173`.

---

## 🔑 Pre-Seeded Test Credentials

| Role | Email | Password | Access Rights |
| :--- | :--- | :--- | :--- |
| 👑 **Admin** | `admin@aluverse.com` | `admin123` | Full Access & Admin Dashboard |
| 🎓 **Student** | `student@aluverse.com` | `student123` | Student Dashboard & Post Creation |
| 💼 **Alumni** | `alumni@aluverse.com` | `alumni123` | Alumni Network & Job Postings |

---

## 🌐 Production Deployment

### Frontend (Vercel)
1. Import repository into **Vercel** and select root directory `frontend`.
2. Set Build Command: `npm run build`.
3. Set Environment Variable: `VITE_API_URL=https://<your-backend>.onrender.com/api`.

### Backend (Render / Railway)
1. Connect repository to **Render** and select root directory `backend3`.
2. Set Build Command: `npm install` and Start Command: `npm start`.
3. Set Environment Variables: `MONGODB_URI`, `JWT_SECRET`, `NODE_ENV=production`, `FRONTEND_URL`.
4. Ensure your IP address is whitelisted (`0.0.0.0/0`) in **MongoDB Atlas Network Access**.

---

## 📄 License
This project is licensed under the ISC License.
