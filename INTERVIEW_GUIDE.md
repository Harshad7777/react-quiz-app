# QuizMaster — Full-Stack Interview Explanation Guide

Use this sheet to explain your project clearly and confidently in an interview.

## 1. Two-Minute Project Summary
> "I built **QuizMaster**, a full-stack online quiz application using **React (Vite + Bootstrap)** on the frontend, **Spring Boot + Spring Data JPA** on the backend, and **MySQL** for persistence. It supports two roles: **Admin** (manage topics, add/edit/delete questions, view all student submissions and dashboard stats) and **User/Student** (browse topics, take timed quizzes, get instant server-graded results with answer review, and track past attempts)."

## 2. High-Level Architecture

```mermaid
flowchart LR
    React["React Frontend (localhost:5173)\nPages, Components, AuthContext, api.js"]
    Spring["Spring Boot Backend (localhost:8080)\nControllers -> Services -> Repositories"]
    DB[("MySQL Database\nquizapp")]

    React -->|"REST API (JSON)"| Spring
    Spring -->|"JPA / Hibernate"| DB
```

### Why this layered structure?
- **Controller layer**: receives HTTP requests, validates route/body, returns `ResponseEntity` with proper status codes (`200`, `201`, `400`, `401`, `404`, `409`).
- **Service layer**: holds business logic (password hashing, validation, **server-side quiz grading**, cascading deletes).
- **Repository layer**: Spring Data JPA interfaces (`JpaRepository`) give ready-made CRUD + custom finder methods.
- **DTO pattern**: separates API request/response shapes from database entities (e.g., never returning passwords, and hiding `correctOption` during a quiz!).

## 3. Database Schema (4 Simple Tables)

| Table | Purpose | Key Relationships |
| --- | --- | --- |
| `users` | Stores name, email, BCrypt-hashed password, role (`USER`/`ADMIN`) | One user → many submissions |
| `topics` | Stores quiz title, description, created date | One topic → many questions, many submissions |
| `questions` | Stores question text, options A–D, `correctOption` | `@ManyToOne` → `topics.id` |
| `quiz_submissions` | Stores score, total questions, percentage, timestamp | `@ManyToOne` → `users.id` and `topics.id` |

## 4. Key REST API Endpoints

| Module | Method & Path | Purpose |
| --- | --- | --- |
| **Users** | `GET /api/users/admin-exists` | Checks if the single allowed Admin account already exists |
| | `POST /api/users/register` | Register with BCrypt hashing (only 1 `ADMIN` allowed; all others are `USER`) |
| | `POST /api/users/login` | Verify password & return user info + role |
| **Topics** | `GET /topics/all` | List all topics with question count |
| | `GET /topics/{id}` | Get one topic by ID |
| | `POST /topics/add` | Create topic (Admin) |
| | `PUT /topics/update/{id}` | Update topic (Admin) |
| | `DELETE /topics/delete/{id}` | Delete topic + its questions/submissions (`@Transactional`) |
| **Questions** | `POST /api/questions/add` | Add MCQ to a topic (Admin) |
| | `GET /api/questions/topic/{topicId}` | Admin view — includes `correctOption` |
| | `GET /api/questions/topic/{topicId}/quiz` | Student view — **excludes `correctOption`** |
| | `PUT /api/questions/update/{id}` | Edit question (Admin) |
| | `DELETE /api/questions/delete/{id}` | Delete question (Admin) |
| **Submissions** | `POST /api/submissions/submit` | Grade quiz on server, save result, return review |
| | `GET /api/submissions/all` | All student attempts, newest first (Admin) |
| | `GET /api/submissions/user/{userId}` | Logged-in student's attempt history |
| | `GET /api/submissions/stats` | Summary metrics for Admin dashboard |

## 5. Best Design Decisions to Highlight in Interviews

1. **Server-Side Grading (Anti-Cheating)**
   - The student quiz endpoint returns `QuizQuestionResponse` **without** `correctOption`.
   - Students cannot inspect the Network tab in DevTools to see answers.
   - Grading happens strictly inside `SubmissionService.submitQuiz()` using a `HashMap<Long, String>` for `O(1)` answer lookup.
2. **Password Security**
   - Passwords are never stored as plain text — they are hashed using `BCryptPasswordEncoder` from `spring-security-crypto`.
3. **Global Exception Handling (`@RestControllerAdvice`)**
   - Instead of crashing with raw 500 stack traces, `GlobalExceptionHandler` catches `ResponseStatusException` and returns clean JSON `{ status, message, timestamp }` with the right HTTP code.
4. **Centralized Frontend API Helper (`src/api.js`)**
   - One reusable `apiRequest()` function handles base URL, JSON headers, and error parsing across every page and component.
5. **Role-Based Frontend Routing**
   - `AuthContext` + `useReducer` manages login state synced with `localStorage`.
   - `ProtectedRoute` restricts `/admin` to `ADMIN` and `/dashboard` + `/quiz/:topicId` to `USER`.
6. **Single-Admin Rule & Safe Seeding**
   - `UserService.registerUser()` calls `userRepository.existsByRoleIgnoreCase("ADMIN")` and rejects any second admin signup with `409 Conflict`, while allowing unlimited `USER` signups.
   - `DataInitializer` (`CommandLineRunner`) seeds starter topics/questions only when the database is empty — **no demo user accounts** are seeded.
7. **Interactive User Experience**
   - Public `/` **Home Page** includes a live **Quick Warm-Up mini-quiz**, key features, searchable topic cards (without exposing app counts), how it works steps, and a CTA banner.
   - **User Dashboard** shows learner rank badges (`Starter` → `Quiz Master`), personal best bars on each topic card, topic search, and attempt history progress bars.
   - **Quiz Page** supports **keyboard shortcuts** (`A–D` / `1–4` select, `←/→` navigate, `F` flag for review), clearing choices, and filtering answer review (`All` / `Correct` / `Wrong`).

## 6. Pages & Routes
- `/` — Interactive Home Page (mini-quiz warm-up, features, searchable topics, how it works)
- `/login` — Sign-in page (with password visibility toggle)
- `/register` — Registration page (any user can sign up; Admin option hidden once an Admin exists)
- `/dashboard` — Protected `USER` dashboard
- `/quiz/:topicId` — Protected `USER` timed quiz & answer review
- `/admin` — Protected `ADMIN` dashboard (topics, questions, submissions)

## 7. "What Would You Improve for Production?" (Bonus Interview Answer)
- Add **JWT authentication** + **Spring Security filter chain** so role checks are enforced on the backend as well as the frontend.
- Add **pagination** for large question banks and submission tables.
- Add **Bean Validation** (`@Valid`, `@NotBlank`, `@Email`) on DTOs.
- Move DB credentials and API base URL to **environment variables** (`.env` / `application.yml`).
- Write **unit & integration tests** (JUnit/Mockito for `SubmissionService`, Vitest/React Testing Library for `QuizPage`).
