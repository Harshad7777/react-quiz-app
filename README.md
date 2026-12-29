# QuizMaster — Full-Stack React & Spring Boot Quiz Application

A clean, user-friendly, and interview-ready full-stack quiz application built with **React (Vite + Bootstrap 5)**, **Spring Boot + Spring Data JPA**, and **MySQL**.

## Folder Structure

```text
react-quiz-app/
├── backend/              # Spring Boot REST API (Java 17+, Maven, MySQL)
├── frontend/             # React + Vite + Bootstrap UI
├── INTERVIEW_GUIDE.md    # Concise architecture & interview talking points
└── README.md
```

## Key Features

### Public Home Page
- Welcoming landing page with an **interactive Quick Warm-Up mini-quiz**
- Key features showcase, searchable **Explore Topics** cards, and How It Works guide
- Clean navigation for guests (`Login` / `Register`) and signed-in users (`Dashboard` / `Logout`)

### Authentication & Single-Admin Rule
- Password hashing with **BCrypt** (`spring-security-crypto`)
- Anyone can register as a **User**
- Strictly enforces **only one Admin account** (checked via `/api/users/admin-exists` and enforced on the backend with `409 Conflict`)
- No hardcoded demo accounts

### User (Learner) Features
- Interactive dashboard with learner rank badge (`Starter` → `Quiz Master`), topic search, and personal best progress bars
- Timed quizzes (30s per question with auto-submit on timeout)
- **Keyboard shortcuts**: `A–D` / `1–4` to choose an option, `←`/`→` to navigate, `F` to flag for review
- **Server-side grading** — correct answers are never sent to the browser during an active quiz
- Instant result screen with score progress bar and filterable answer review (`All` / `Correct` / `Wrong`)
- Personal attempt history with quick retake

### Admin Features
- Dashboard overview with summary stats
- Full CRUD for **Topics** (cascading delete inside `@Transactional`)
- Full CRUD for **Questions** (multiple-choice A–D with correct option highlighted)
- **Submissions** tracker with search, topic filter, average score, and pass rate

## How to Run Locally

### 1. Database
Create a MySQL database named `quizapp`:
```sql
CREATE DATABASE quizapp;
```

### 2. Backend (`backend/`)
Set your MySQL password (or update `backend/src/main/resources/application.properties`):
```powershell
cd backend
$env:DB_PASSWORD="your_mysql_password"
.\mvnw.cmd spring-boot:run
```
Runs at `http://localhost:8080`. On first run with an empty `topics` table, starter topics (`Java Basics`, `Spring Boot`, `React JS`) and 5 questions each are seeded automatically (no user accounts are seeded).

### 3. Frontend (`frontend/`)
```powershell
cd frontend
npm install
npm run dev
```
Runs at `http://localhost:5173`.

## Interview Prep
See [`INTERVIEW_GUIDE.md`](./INTERVIEW_GUIDE.md) for the architecture diagram, database schema, REST API table, design decisions, and production follow-up talking points.
