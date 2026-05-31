# 🎓 LearnPath — Online Learning & Course Recommendation Platform

> A full-stack EdTech platform where students browse courses, enroll, track progress, take quizzes, and receive personalized course recommendations.

![Python](https://img.shields.io/badge/Python-3776AB?style=flat&logo=python&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-000000?style=flat&logo=flask&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-07405E?style=flat&logo=sqlite&logoColor=white)

---

## 📁 Project Structure

```
learnpath/
│
├── backend/
│   ├── app.py              ← Flask API (all routes, DB, auth)
│   ├── learnpath.db        ← SQLite database (auto-created)
│   └── requirements.txt    ← Python dependencies
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   └── CourseCard.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── CoursesPage.jsx
│   │   │   ├── CourseDetailPage.jsx
│   │   │   ├── EnrolledPage.jsx
│   │   │   └── ProfilePage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── README.md
├── start.bat               ← One-click start (Windows)
└── start.sh                ← One-click start (Mac/Linux)
```

---

## ✨ Features

| Feature | Description |
|---|---|
| 🔐 JWT Authentication | Secure register/login with token-based auth |
| 📚 Course Catalog | 8 courses with search, category & level filters |
| 🤖 Recommendations | Content-based + collaborative hybrid engine |
| 📈 Progress Tracking | Per-lesson completion with progress bars |
| 🧠 Quiz System | MCQ quizzes on course completion with scoring |
| 🎓 Certificates | Awarded on quiz pass (≥60%) |
| 👤 Profile Management | Editable interests, skills, learning stats |
| 🔍 Similar Courses | Auto-recommended similar content per course |

---

## 🧠 Recommendation Logic

```
User Interests ──► Category Match (+3 pts each)
User Skills    ──► Tag/Skill Match (+2 pts each)
                   Popularity Boost  (+0 to 1 pt)
                   Rating Boost      (+0 to 0.5 pt)
                   ─────────────────────────────
                   Final Score → Ranked & returned
                   (Enrolled courses excluded)
```

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Backend | Python 3, Flask, SQLite |
| Auth | JWT (PyJWT), SHA-256 password hashing |
| Frontend | React 18, Vite, React Router v6 |
| HTTP Client | Axios |
| Styling | CSS Variables (custom dark theme) |

---

## 🚀 Quick Start

### Option 1 — One-click start (recommended)

**Windows:**
```
Double-click start.bat
```

**Mac / Linux:**
```bash
chmod +x start.sh
./start.sh
```

---

### Option 2 — Manual setup

#### Backend
```bash
cd backend

# Create & activate virtual environment
python -m venv venv

# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run the server
python app.py
```
✅ Backend runs at: **http://localhost:5000**  
✅ SQLite database auto-created as `learnpath.db`  
✅ 8 courses + demo user seeded automatically

#### Frontend
```bash
cd frontend
npm install
npm run dev
```
✅ Frontend runs at: **http://localhost:5173**

---

### Demo Account
```
Email   : priya@demo.com
Password: demo123
```

---

## 📡 API Endpoints

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login & get JWT token |
| GET | /api/auth/me | Get current user (protected) |
| PUT | /api/auth/profile | Update interests & skills |

### Courses
| Method | Endpoint | Description |
|---|---|---|
| GET | /api/courses | Get all courses (search/filter) |
| GET | /api/courses/:id | Get single course |

### Enrollments
| Method | Endpoint | Description |
|---|---|---|
| POST | /api/enrollments | Enroll in a course |
| GET | /api/enrollments/my | My enrolled courses |
| GET | /api/enrollments/check/:id | Check if enrolled |

### Progress
| Method | Endpoint | Description |
|---|---|---|
| GET | /api/progress/all | All progress (dashboard) |
| GET | /api/progress/:id | Progress for one course |
| PUT | /api/progress/:id/lesson/:idx | Mark lesson complete |
| PUT | /api/progress/:id/quiz | Save quiz result |

### Recommendations
| Method | Endpoint | Description |
|---|---|---|
| GET | /api/recommend | Personalized recommendations |
| GET | /api/recommend/similar/:id | Similar courses |
| POST | /api/recommend/skillgap | Skill-gap recommendations |

---

## 🎯 Interview Answers

**Q: Explain your project.**  
A: LearnPath is a full-stack EdTech platform. Users register with their interests and skills, browse 8 courses, enroll for free, complete lessons step by step, take MCQ quizzes, and earn certificates. A content-based recommendation engine scores all courses against the user's interests and skills to show personalized suggestions.

**Q: Why Python Flask for the backend?**  
A: Flask is lightweight, quick to set up, and perfect for REST APIs. SQLite removes the need for a separate database server — the whole backend runs with just `python app.py`.

**Q: How does authentication work?**  
A: On login, the server verifies credentials, then signs a JWT with the user's ID. The React frontend stores it in localStorage and sends it as `Authorization: Bearer <token>` on every protected request via an Axios interceptor.

**Q: How does the recommendation engine work?**  
A: It's a content-based scorer. Each non-enrolled course gets points: +3 for each matching interest/category, +2 for each matching skill/tag, plus small boosts for popularity and rating. Courses are sorted by score and the top N are returned.

---

## 📚 Learning Outcomes

- Python Flask REST API with JWT authentication
- SQLite database design and raw SQL queries
- React 18 with hooks, Context API, React Router v6
- Protected routes and token-based auth flow
- Content-based recommendation algorithm
- Vite proxy for seamless frontend-backend dev
- Responsive dark-theme UI with CSS variables

---

## 🏷 GitHub Tags

`python` `flask` `react` `vite` `sqlite` `jwt` `edtech` `recommendation-system` `full-stack` `rest-api`

---

> ⭐ Star this repo if it helped you!
