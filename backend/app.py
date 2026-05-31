# =============================================================
# LearnPath - Online Learning & Course Recommendation Platform
# Backend: Python Flask + SQLite
# =============================================================

from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3, hashlib, jwt, datetime, os, json, functools

app = Flask(__name__)
CORS(app, origins=["http://localhost:5173", "http://localhost:3000"])

SECRET_KEY = "learnpath_secret_key_2024"
DB_PATH    = os.path.join(os.path.dirname(__file__), "learnpath.db")

# =============================================================
# DATABASE SETUP
# =============================================================
def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    c = conn.cursor()

    c.execute("""CREATE TABLE IF NOT EXISTS users (
        id        INTEGER PRIMARY KEY AUTOINCREMENT,
        name      TEXT NOT NULL,
        email     TEXT UNIQUE NOT NULL,
        password  TEXT NOT NULL,
        interests TEXT DEFAULT '[]',
        skills    TEXT DEFAULT '[]',
        role      TEXT DEFAULT 'student',
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )""")

    c.execute("""CREATE TABLE IF NOT EXISTS courses (
        id            INTEGER PRIMARY KEY AUTOINCREMENT,
        title         TEXT NOT NULL,
        description   TEXT,
        category      TEXT,
        level         TEXT DEFAULT 'Beginner',
        emoji         TEXT DEFAULT '📚',
        color         TEXT DEFAULT '#6c63ff',
        tags          TEXT DEFAULT '[]',
        skills        TEXT DEFAULT '[]',
        lessons       TEXT DEFAULT '[]',
        rating        REAL DEFAULT 4.5,
        students_count INTEGER DEFAULT 0,
        duration      TEXT DEFAULT '10h',
        instructor    TEXT DEFAULT 'LearnPath Instructor',
        created_at    TEXT DEFAULT CURRENT_TIMESTAMP
    )""")

    c.execute("""CREATE TABLE IF NOT EXISTS enrollments (
        id          INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id     INTEGER NOT NULL,
        course_id   INTEGER NOT NULL,
        status      TEXT DEFAULT 'active',
        enrolled_at TEXT DEFAULT CURRENT_TIMESTAMP,
        completed_at TEXT,
        FOREIGN KEY(user_id)   REFERENCES users(id),
        FOREIGN KEY(course_id) REFERENCES courses(id),
        UNIQUE(user_id, course_id)
    )""")

    c.execute("""CREATE TABLE IF NOT EXISTS progress (
        id                INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id           INTEGER NOT NULL,
        course_id         INTEGER NOT NULL,
        completed_lessons TEXT DEFAULT '[]',
        percentage        INTEGER DEFAULT 0,
        quiz_passed       INTEGER DEFAULT 0,
        quiz_score        INTEGER,
        FOREIGN KEY(user_id)   REFERENCES users(id),
        FOREIGN KEY(course_id) REFERENCES courses(id),
        UNIQUE(user_id, course_id)
    )""")

    conn.commit()

    # Seed courses if empty
    c.execute("SELECT COUNT(*) FROM courses")
    if c.fetchone()[0] == 0:
        seed_courses(c)
        conn.commit()

    # Seed demo user if not exists
    c.execute("SELECT COUNT(*) FROM users WHERE email='priya@demo.com'")
    if c.fetchone()[0] == 0:
        pw = hashlib.sha256("demo123".encode()).hexdigest()
        c.execute("""INSERT INTO users(name,email,password,interests,skills)
                     VALUES(?,?,?,?,?)""",
                  ("Priya Sharma","priya@demo.com",pw,
                   '["Web Development","Data Science"]','["JavaScript","Python"]'))
        conn.commit()

    conn.close()

def seed_courses(c):
    COURSES = [
        ("The Complete React & Next.js Bootcamp",
         "Master React and Next.js from scratch. Build real-world apps, learn hooks, context, server components, and deploy to production.",
         "Web Development","Intermediate","⚛️","#6c63ff",
         '["react","nextjs","javascript","frontend"]','["JavaScript","React"]',
         '[{"title":"React Fundamentals","duration":"45 min"},{"title":"Hooks Deep Dive","duration":"60 min"},{"title":"State Management","duration":"50 min"},{"title":"Next.js SSR/SSG","duration":"55 min"},{"title":"API Routes","duration":"40 min"},{"title":"Deployment","duration":"30 min"}]',
         4.8, 12400, "42h"),
        ("Python for Data Science & Machine Learning",
         "Learn Python, NumPy, Pandas, Matplotlib, Scikit-learn, and TensorFlow. Complete with real datasets and Kaggle competitions.",
         "Data Science","Beginner","🐍","#2ecc8a",
         '["python","ml","data","ai"]','["Python","ML"]',
         '[{"title":"Python Basics","duration":"60 min"},{"title":"NumPy & Pandas","duration":"75 min"},{"title":"Data Visualization","duration":"50 min"},{"title":"Scikit-learn","duration":"70 min"},{"title":"Neural Networks","duration":"90 min"},{"title":"Projects","duration":"120 min"}]',
         4.9, 28000, "56h"),
        ("Node.js & Express Backend Mastery",
         "Build production-grade REST APIs, implement JWT authentication, work with databases, and deploy Node.js apps to the cloud.",
         "Web Development","Intermediate","🟢","#4aa8ff",
         '["nodejs","express","backend","api"]','["Node.js","JavaScript"]',
         '[{"title":"Node.js Fundamentals","duration":"50 min"},{"title":"Express Framework","duration":"60 min"},{"title":"REST APIs","duration":"55 min"},{"title":"Authentication","duration":"65 min"},{"title":"MongoDB","duration":"50 min"},{"title":"Deployment","duration":"40 min"}]',
         4.7, 9800, "38h"),
        ("Cybersecurity Fundamentals & Ethical Hacking",
         "Learn to think like a hacker. Covers network security, web vulnerabilities, penetration testing, and bug bounty programs.",
         "Cybersecurity","Beginner","🔐","#ff5c5c",
         '["security","hacking","networking","ctf"]','["Security","Networking"]',
         '[{"title":"Network Security","duration":"60 min"},{"title":"Web Vulnerabilities","duration":"70 min"},{"title":"Penetration Testing","duration":"80 min"},{"title":"CTF Challenges","duration":"90 min"},{"title":"OWASP Top 10","duration":"55 min"},{"title":"Bug Bounty","duration":"45 min"}]',
         4.6, 15200, "44h"),
        ("Full Stack MERN Development",
         "Build complete web applications from scratch using MongoDB, Express, React, and Node.js. Deploy a full-stack app to production.",
         "Web Development","Advanced","🌐","#f5a623",
         '["mern","fullstack","react","mongodb"]','["React","Node.js","MongoDB"]',
         '[{"title":"MongoDB Schema Design","duration":"60 min"},{"title":"Express APIs","duration":"65 min"},{"title":"React Frontend","duration":"70 min"},{"title":"Auth Systems","duration":"75 min"},{"title":"File Uploads","duration":"45 min"},{"title":"Full Project","duration":"120 min"}]',
         4.8, 7600, "52h"),
        ("AI & Deep Learning with TensorFlow",
         "Deep dive into artificial intelligence. Build CNNs, RNNs, Transformers from scratch with real-world NLP and Computer Vision projects.",
         "AI/ML","Advanced","🤖","#ff6eb4",
         '["ai","deeplearning","tensorflow","nlp"]','["Python","ML","AI"]',
         '[{"title":"Neural Networks","duration":"80 min"},{"title":"CNNs","duration":"90 min"},{"title":"RNNs & LSTMs","duration":"85 min"},{"title":"Transformers","duration":"95 min"},{"title":"NLP","duration":"75 min"},{"title":"Computer Vision","duration":"80 min"}]',
         4.9, 19000, "60h"),
        ("DevOps & Cloud Engineering with AWS",
         "Master DevOps practices. Learn Docker, Kubernetes, CI/CD, and deploy scalable applications on AWS with Terraform.",
         "DevOps","Intermediate","☁️","#4aa8ff",
         '["devops","aws","docker","kubernetes"]','["DevOps","Cloud"]',
         '[{"title":"Linux Fundamentals","duration":"60 min"},{"title":"Docker","duration":"70 min"},{"title":"Kubernetes","duration":"80 min"},{"title":"CI/CD Pipelines","duration":"65 min"},{"title":"AWS Services","duration":"75 min"},{"title":"Infrastructure as Code","duration":"60 min"}]',
         4.7, 11000, "48h"),
        ("UI/UX Design & Figma Mastery",
         "Learn professional UI/UX design. Master Figma, design thinking, user research, wireframing, prototyping, and build a portfolio.",
         "Design","Beginner","🎨","#ff6eb4",
         '["design","figma","ux","ui"]','["Design","Figma"]',
         '[{"title":"Design Principles","duration":"50 min"},{"title":"Figma Basics","duration":"60 min"},{"title":"Wireframing","duration":"55 min"},{"title":"Prototyping","duration":"65 min"},{"title":"Design Systems","duration":"70 min"},{"title":"Case Study","duration":"90 min"}]',
         4.8, 22000, "36h"),
    ]
    for course in COURSES:
        c.execute("""INSERT INTO courses(title,description,category,level,emoji,color,tags,skills,lessons,rating,students_count,duration)
                     VALUES(?,?,?,?,?,?,?,?,?,?,?,?)""", course)

# =============================================================
# HELPERS
# =============================================================
def hash_pw(pw):
    return hashlib.sha256(pw.encode()).hexdigest()

def make_token(user_id):
    payload = {
        "id":  user_id,
        "exp": datetime.datetime.utcnow() + datetime.timedelta(days=7)
    }
    return jwt.encode(payload, SECRET_KEY, algorithm="HS256")

def decode_token(token):
    try:
        return jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
    except Exception:
        return None

def require_auth(f):
    @functools.wraps(f)
    def wrapper(*args, **kwargs):
        auth = request.headers.get("Authorization", "")
        if not auth.startswith("Bearer "):
            return jsonify({"message": "No token provided"}), 401
        data = decode_token(auth.split(" ")[1])
        if not data:
            return jsonify({"message": "Invalid token"}), 401
        conn = get_db()
        user = conn.execute("SELECT * FROM users WHERE id=?", (data["id"],)).fetchone()
        conn.close()
        if not user:
            return jsonify({"message": "User not found"}), 401
        request.user = dict(user)
        return f(*args, **kwargs)
    return wrapper

def row_to_dict(row):
    if row is None:
        return None
    d = dict(row)
    for key in ["tags","skills","lessons","interests"]:
        if key in d and isinstance(d[key], str):
            try:
                d[key] = json.loads(d[key])
            except Exception:
                d[key] = []
    return d

# =============================================================
# AUTH ROUTES
# =============================================================
@app.route("/api/auth/register", methods=["POST"])
def register():
    data = request.get_json()
    name      = data.get("name","").strip()
    email     = data.get("email","").strip().lower()
    password  = data.get("password","")
    interests = json.dumps(data.get("interests", []))
    skills    = json.dumps(data.get("skills", []))

    if not name or not email or not password:
        return jsonify({"message": "Name, email and password are required"}), 400
    if len(password) < 6:
        return jsonify({"message": "Password must be at least 6 characters"}), 400

    conn = get_db()
    existing = conn.execute("SELECT id FROM users WHERE email=?", (email,)).fetchone()
    if existing:
        conn.close()
        return jsonify({"message": "Email already registered"}), 400

    c = conn.cursor()
    c.execute("INSERT INTO users(name,email,password,interests,skills) VALUES(?,?,?,?,?)",
              (name, email, hash_pw(password), interests, skills))
    conn.commit()
    user_id = c.lastrowid
    user = row_to_dict(conn.execute("SELECT * FROM users WHERE id=?", (user_id,)).fetchone())
    conn.close()

    token = make_token(user_id)
    return jsonify({"token": token, "user": {
        "id": user["id"], "name": user["name"], "email": user["email"],
        "interests": user["interests"], "skills": user["skills"], "role": user["role"]
    }}), 201

@app.route("/api/auth/login", methods=["POST"])
def login():
    data     = request.get_json()
    email    = data.get("email","").strip().lower()
    password = data.get("password","")

    if not email or not password:
        return jsonify({"message": "Email and password required"}), 400

    conn = get_db()
    user = row_to_dict(conn.execute("SELECT * FROM users WHERE email=?", (email,)).fetchone())
    conn.close()

    if not user or user["password"] != hash_pw(password):
        return jsonify({"message": "Invalid email or password"}), 401

    token = make_token(user["id"])
    return jsonify({"token": token, "user": {
        "id": user["id"], "name": user["name"], "email": user["email"],
        "interests": user["interests"], "skills": user["skills"], "role": user["role"]
    }})

@app.route("/api/auth/me", methods=["GET"])
@require_auth
def get_me():
    u = request.user
    return jsonify({"user": {
        "id": u["id"], "name": u["name"], "email": u["email"],
        "interests": json.loads(u["interests"]) if isinstance(u["interests"], str) else u["interests"],
        "skills":    json.loads(u["skills"])    if isinstance(u["skills"],    str) else u["skills"],
        "role": u["role"]
    }})

@app.route("/api/auth/profile", methods=["PUT"])
@require_auth
def update_profile():
    data      = request.get_json()
    name      = data.get("name", request.user["name"])
    interests = json.dumps(data.get("interests", []))
    skills    = json.dumps(data.get("skills", []))
    conn = get_db()
    conn.execute("UPDATE users SET name=?,interests=?,skills=? WHERE id=?",
                 (name, interests, skills, request.user["id"]))
    conn.commit()
    user = row_to_dict(conn.execute("SELECT * FROM users WHERE id=?", (request.user["id"],)).fetchone())
    conn.close()
    return jsonify({"user": {
        "id": user["id"], "name": user["name"], "email": user["email"],
        "interests": user["interests"], "skills": user["skills"], "role": user["role"]
    }})

# =============================================================
# COURSE ROUTES
# =============================================================
@app.route("/api/courses", methods=["GET"])
def get_courses():
    search   = request.args.get("search","")
    category = request.args.get("category","")
    level    = request.args.get("level","")

    query  = "SELECT * FROM courses WHERE 1=1"
    params = []
    if search:
        query += " AND (title LIKE ? OR description LIKE ? OR tags LIKE ?)"
        s = f"%{search}%"
        params += [s, s, s]
    if category and category != "All":
        query += " AND category=?"
        params.append(category)
    if level and level != "All Levels":
        query += " AND level=?"
        params.append(level)

    conn    = get_db()
    courses = [row_to_dict(r) for r in conn.execute(query, params).fetchall()]
    conn.close()
    return jsonify({"courses": courses, "total": len(courses)})

@app.route("/api/courses/<int:course_id>", methods=["GET"])
def get_course(course_id):
    conn   = get_db()
    course = row_to_dict(conn.execute("SELECT * FROM courses WHERE id=?", (course_id,)).fetchone())
    conn.close()
    if not course:
        return jsonify({"message": "Course not found"}), 404
    return jsonify({"course": course})

# =============================================================
# ENROLLMENT ROUTES
# =============================================================
@app.route("/api/enrollments", methods=["POST"])
@require_auth
def enroll():
    course_id = request.get_json().get("courseId")
    conn = get_db()
    course = conn.execute("SELECT id FROM courses WHERE id=?", (course_id,)).fetchone()
    if not course:
        conn.close()
        return jsonify({"message": "Course not found"}), 404

    existing = conn.execute("SELECT id FROM enrollments WHERE user_id=? AND course_id=?",
                            (request.user["id"], course_id)).fetchone()
    if existing:
        conn.close()
        return jsonify({"message": "Already enrolled"}), 400

    c = conn.cursor()
    c.execute("INSERT INTO enrollments(user_id,course_id) VALUES(?,?)",
              (request.user["id"], course_id))
    c.execute("INSERT OR IGNORE INTO progress(user_id,course_id) VALUES(?,?)",
              (request.user["id"], course_id))
    c.execute("UPDATE courses SET students_count=students_count+1 WHERE id=?", (course_id,))
    conn.commit()
    conn.close()
    return jsonify({"message": "Enrolled successfully"}), 201

@app.route("/api/enrollments/my", methods=["GET"])
@require_auth
def my_enrollments():
    conn = get_db()
    rows = conn.execute("""
        SELECT e.*, c.title, c.category, c.level, c.emoji, c.color, c.duration, e.status
        FROM enrollments e JOIN courses c ON e.course_id=c.id
        WHERE e.user_id=? ORDER BY e.enrolled_at DESC
    """, (request.user["id"],)).fetchall()
    conn.close()
    result = []
    for r in rows:
        d = dict(r)
        d["course"] = {
            "id": d["course_id"], "title": d["title"], "category": d["category"],
            "level": d["level"], "emoji": d["emoji"], "color": d["color"], "duration": d["duration"]
        }
        result.append(d)
    return jsonify({"enrollments": result})

@app.route("/api/enrollments/check/<int:course_id>", methods=["GET"])
@require_auth
def check_enrollment(course_id):
    conn = get_db()
    row  = conn.execute("SELECT * FROM enrollments WHERE user_id=? AND course_id=?",
                        (request.user["id"], course_id)).fetchone()
    conn.close()
    return jsonify({"enrolled": row is not None, "enrollment": dict(row) if row else None})

# =============================================================
# PROGRESS ROUTES
# =============================================================
@app.route("/api/progress/all", methods=["GET"])
@require_auth
def all_progress():
    conn = get_db()
    rows = conn.execute("""
        SELECT p.*, c.title, c.category, c.emoji, c.level
        FROM progress p JOIN courses c ON p.course_id=c.id
        WHERE p.user_id=?
    """, (request.user["id"],)).fetchall()
    conn.close()
    result = []
    for r in rows:
        d = dict(r)
        d["completed_lessons"] = json.loads(d["completed_lessons"]) if d["completed_lessons"] else []
        d["course"] = {"id": d["course_id"], "title": d["title"],
                       "category": d["category"], "emoji": d["emoji"], "level": d["level"]}
        result.append(d)
    return jsonify({"progresses": result})

@app.route("/api/progress/<int:course_id>", methods=["GET"])
@require_auth
def get_progress(course_id):
    conn = get_db()
    row  = conn.execute("SELECT * FROM progress WHERE user_id=? AND course_id=?",
                        (request.user["id"], course_id)).fetchone()
    conn.close()
    if not row:
        return jsonify({"progress": {"completed_lessons": [], "percentage": 0}})
    d = dict(row)
    d["completed_lessons"] = json.loads(d["completed_lessons"]) if d["completed_lessons"] else []
    return jsonify({"progress": d})

@app.route("/api/progress/<int:course_id>/lesson/<int:lesson_index>", methods=["PUT"])
@require_auth
def complete_lesson(course_id, lesson_index):
    conn   = get_db()
    course = conn.execute("SELECT lessons FROM courses WHERE id=?", (course_id,)).fetchone()
    if not course:
        conn.close()
        return jsonify({"message": "Course not found"}), 404

    lessons_count = len(json.loads(course["lessons"]))
    row = conn.execute("SELECT * FROM progress WHERE user_id=? AND course_id=?",
                       (request.user["id"], course_id)).fetchone()

    if row:
        completed = json.loads(row["completed_lessons"]) if row["completed_lessons"] else []
    else:
        completed = []
        conn.execute("INSERT OR IGNORE INTO progress(user_id,course_id) VALUES(?,?)",
                     (request.user["id"], course_id))

    if lesson_index not in completed:
        completed.append(lesson_index)

    pct = round((len(completed) / max(lessons_count, 1)) * 100)
    conn.execute("UPDATE progress SET completed_lessons=?,percentage=? WHERE user_id=? AND course_id=?",
                 (json.dumps(completed), pct, request.user["id"], course_id))

    if pct == 100:
        conn.execute("UPDATE enrollments SET status='completed',completed_at=CURRENT_TIMESTAMP WHERE user_id=? AND course_id=?",
                     (request.user["id"], course_id))

    conn.commit()
    conn.close()
    return jsonify({"progress": {"completed_lessons": completed, "percentage": pct}})

@app.route("/api/progress/<int:course_id>/quiz", methods=["PUT"])
@require_auth
def save_quiz(course_id):
    data  = request.get_json()
    score = data.get("score", 0)
    passed= data.get("passed", False)
    conn  = get_db()
    conn.execute("UPDATE progress SET quiz_score=?,quiz_passed=? WHERE user_id=? AND course_id=?",
                 (score, 1 if passed else 0, request.user["id"], course_id))
    conn.commit()
    conn.close()
    return jsonify({"message": "Quiz result saved"})

# =============================================================
# RECOMMENDATION ROUTES
# =============================================================
@app.route("/api/recommend", methods=["GET"])
@require_auth
def recommend():
    limit = int(request.args.get("limit", 8))
    conn  = get_db()

    # Get enrolled course IDs
    enrolled_rows = conn.execute("SELECT course_id FROM enrollments WHERE user_id=?",
                                 (request.user["id"],)).fetchall()
    enrolled_ids  = [r["course_id"] for r in enrolled_rows]

    # Get all non-enrolled courses
    all_courses = [row_to_dict(r) for r in conn.execute("SELECT * FROM courses").fetchall()
                   if r["id"] not in enrolled_ids]
    conn.close()

    user_interests = json.loads(request.user["interests"]) if isinstance(request.user["interests"], str) else request.user.get("interests", [])
    user_skills    = json.loads(request.user["skills"])    if isinstance(request.user["skills"],    str) else request.user.get("skills",    [])

    def score(course):
        s = 0
        cat = course.get("category","").lower()
        for interest in user_interests:
            if interest.lower() in cat or cat.split()[0] in interest.lower():
                s += 3
        for skill in user_skills:
            if skill.lower() in [t.lower() for t in course.get("tags",[])] or \
               skill.lower() in [sk.lower() for sk in course.get("skills",[])]:
                s += 2
        s += min((course.get("students_count",0) / 10000), 1)
        s += (course.get("rating",4.5) - 4) * 0.5
        return s

    scored = sorted(all_courses, key=score, reverse=True)
    return jsonify({"recommended": scored[:limit]})

@app.route("/api/recommend/similar/<int:course_id>", methods=["GET"])
def similar_courses(course_id):
    conn   = get_db()
    course = row_to_dict(conn.execute("SELECT * FROM courses WHERE id=?", (course_id,)).fetchone())
    if not course:
        conn.close()
        return jsonify({"similar": []})

    all_courses = [row_to_dict(r) for r in conn.execute("SELECT * FROM courses WHERE id!=?", (course_id,)).fetchall()]
    conn.close()

    cat  = course.get("category","")
    tags = set(course.get("tags",[]))

    def sim(c):
        score = 0
        if c.get("category") == cat:
            score += 3
        score += len(tags & set(c.get("tags",[])))
        return score

    similar = sorted(all_courses, key=sim, reverse=True)[:6]
    return jsonify({"similar": similar})

@app.route("/api/recommend/skillgap", methods=["POST"])
@require_auth
def skill_gap():
    target_skills = request.get_json().get("targetSkills",[])
    user_skills   = json.loads(request.user["skills"]) if isinstance(request.user["skills"], str) else request.user.get("skills",[])
    missing       = [s for s in target_skills if s.lower() not in [u.lower() for u in user_skills]]

    if not missing:
        return jsonify({"courses": [], "missingSkills": [], "message": "You already have all required skills!"})

    conn    = get_db()
    courses = [row_to_dict(r) for r in conn.execute("SELECT * FROM courses").fetchall()]
    conn.close()

    matched = [c for c in courses if any(m.lower() in [s.lower() for s in c.get("skills",[])] or
                                         m.lower() in [t.lower() for t in c.get("tags",[])]
                                         for m in missing)]
    return jsonify({"courses": matched[:6], "missingSkills": missing})

# =============================================================
# HEALTH CHECK
# =============================================================
@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "OK", "message": "LearnPath API running 🚀"})

# =============================================================
# MAIN
# =============================================================
if __name__ == "__main__":
    init_db()
    print("✅ Database initialized")
    print("🚀 LearnPath backend running at http://localhost:5000")
    print("👤 Demo account: priya@demo.com / demo123")
    app.run(debug=True, port=5000)
