# Database Migration Checklist (Production Readiness)

Use this checklist to move the platform from browser-local persistence to production-grade database persistence.

## Goals

- Replace `localStorage` and in-memory stores with DB-backed APIs.
- Keep UI behavior stable while switching data sources.
- Migrate in safe phases with rollback/fallback options.

---

## Phase 0 - Prep and Guardrails

- [ ] Confirm one canonical schema source (`utils/schema.js` vs `drizzle/schema.ts` usage).
- [ ] Confirm final table ownership and naming for:
  - [ ] `JobDetails`
  - [ ] `CallInterview`
  - [ ] `mockInterview`
  - [ ] `userAnswer`
  - [ ] `callInterviewFeedback`
  - [ ] `SessionCheatingDetection`
- [ ] Add env-based feature flag:
  - [ ] `NEXT_PUBLIC_USE_DB=true|false`
- [ ] Define API response contracts to match current client expectations.
- [ ] Add error logging + basic observability on new DB-backed routes.

---

## Phase 1 - Jobs Source of Truth (P0)

### Storage to replace
- `localStorage`: `devJobs`

### Create/confirm APIs
- [ ] `GET /api/jobs` (list recruiter jobs + filters)
- [ ] `GET /api/jobs/:id` (job details)
- [ ] `POST /api/jobs` (create)
- [ ] `PATCH /api/jobs/:id` (update or soft-delete/restore fields)
- [ ] `DELETE /api/jobs/:id` (optional wrapper for soft-delete)

### Client migrations
- [ ] `app/dashboard/post-job/page.jsx` (write to API instead of localStorage)
- [ ] `app/dashboard/_components/LatestJobsList.jsx` (read from API)
- [ ] `app/dashboard/scheduled-interview/page.jsx` (read/update via API)
- [ ] `app/dashboard/all-interview/page.jsx` (read + restore via API)
- [ ] `app/job-seeker/page.jsx` and `app/job-seeker/jobs/page.jsx` (read from API)
- [ ] `app/job-seeker/jobs/dev/[jobId]/page.jsx` (read detail from API)

### Validation
- [ ] Recruiter can create/edit/delete/restore jobs from another device/browser.
- [ ] Job seeker sees the same jobs and job details consistently.

---

## Phase 2 - Interview Definitions (P0)

### Storage to replace
- `localStorage`: `devCallInterviews`, `devMockInterviews`

### Create/confirm APIs
- [ ] `POST /api/call-interviews`
- [ ] `GET /api/call-interviews/:jobId`
- [ ] `GET /api/call-interviews?recruiterEmail=...`
- [ ] `POST /api/mock-interviews`
- [ ] `GET /api/mock-interviews/:mockId`
- [ ] `GET /api/mock-interviews?recruiterEmail=...`
- [ ] Reuse existing:
  - [ ] `/api/saveInterview`
  - [ ] `/api/mock-interview/hide/[mockId]`
  - [ ] `/api/mock-interview/delete/[mockId]`

### Client migrations
- [ ] Replace `saveCallInterview` usage in `app/dashboard/create-interview/_components/QuestionList.jsx`
- [ ] Replace mock create/read in `app/dashboard/create-mock-interview/page.jsx`
- [ ] Replace reads in:
  - [ ] `app/job-seeker/job/[job_id]/page.jsx`
  - [ ] `app/job-seeker/job/call/[job_id]/page.jsx`
  - [ ] `app/job-seeker/Call-Interview/[job_id]/page.jsx`
  - [ ] `app/job-seeker/job/mock/[mockId]/page.jsx`

### Validation
- [ ] Interview links remain valid across sessions/devices.
- [ ] Recruiter and candidate view identical interview definitions.

---

## Phase 3 - Candidate Results + Recruiter Candidate Views (P0)

### Storage to replace
- `localStorage`: `interviewFeedback`

### Create/confirm APIs
- [ ] `POST /api/interview-feedback`
- [ ] `GET /api/interview-feedback?jobId=...`
- [ ] `GET /api/interview-feedback/:id`
- [ ] Replace or implement `app/api/job-candidates/[job_id]/route.js` with DB query logic.

### Client migrations
- [ ] `utils/localStorageFeedback.js` -> replace with API service layer.
- [ ] `app/dashboard/candidates/[jobId]/page.jsx` read from API.
- [ ] `app/dashboard/_components/ViewCandidatesModal.jsx` read from API (if retained).
- [ ] `app/dashboard/_components/CallInterviewCard.jsx` candidate counts from API.
- [ ] `app/dashboard/scheduled-interview/[job_id]/details/page.jsx` API-backed candidates/feedback.

### Validation
- [ ] Recruiters see durable candidate results after browser restart/device change.
- [ ] Candidate list counts match detail pages and interview outcomes.

---

## Phase 4 - Per-Question Answers and Session Data (P0/P1)

### Storage to replace
- `localStorage`: `devUserAnswers`

### Create/confirm APIs
- [ ] `POST /api/user-answers` (upsert by session/question)
- [ ] `GET /api/user-answers?sessionId=...`
- [ ] `GET /api/user-answers?mockId=...&userEmail=...` (if needed)
- [ ] Ensure linkage with session cheating APIs:
  - [ ] `/api/session-cheating-detection/start`
  - [ ] `/api/session-cheating-detection/update`
  - [ ] `/api/session-cheating-detection/end`

### Client migrations
- [ ] `app/interview/[interviewId]/start/page.jsx` answer save/read via API.
- [ ] `app/interview/[interviewId]/start/_components/RecordAnswerSection.jsx` API save.
- [ ] `app/interview/[interviewId]/feedback/page.jsx` read from API.

### Validation
- [ ] Refreshing the page does not lose answer progress.
- [ ] Final feedback remains consistent with stored answers.

---

## Phase 5 - Dashboard KPIs and Lists (P1)

### Current problem
- Dashboard counts derive from local browser data.

### Create/confirm APIs
- [ ] `GET /api/dashboard/stats?recruiterEmail=...`
- [ ] `GET /api/dashboard/latest-jobs?recruiterEmail=...`
- [ ] `GET /api/dashboard/latest-interviews?recruiterEmail=...`

### Client migrations
- [ ] `app/dashboard/_components/DashboardStats.jsx`
- [ ] `app/dashboard/_components/LatestInterviewsList.jsx`
- [ ] `app/dashboard/_components/InterviewList.jsx`

### Validation
- [ ] Counts are correct and stable across devices/users.

---

## Phase 6 - Remove Dev Fallbacks from Production Path (P1)

- [ ] Disable/guard `app/api/mock-jobs/route.js` in production.
- [ ] Remove hardcoded/mock job fallback in `app/api/job-recommendations/route.js` for production.
- [ ] Ensure production returns explicit empty states instead of fabricated records.

---

## Phase 7 - Nice-to-Have Persistence (P2)

- [ ] Persist `videoInterviewLabelConfig` in DB + API.
- [ ] Replace cross-page in-memory interview bootstrap with server-issued session bootstrap endpoint.

---

## LocalStorage Key Retirement Tracker

- [ ] `devJobs`
- [ ] `devCallInterviews`
- [ ] `devMockInterviews`
- [ ] `interviewFeedback`
- [ ] `devUserAnswers`
- [ ] `videoInterviewLabelConfig`

When each is fully removed from runtime paths:
- [ ] Delete old utility functions from `utils/devInterviewStore.js` and `utils/localStorageFeedback.js`.
- [ ] Keep temporary fallback only behind explicit dev flag.

---

## Suggested Execution Order (Minimal Risk)

1. Phase 1 (jobs)  
2. Phase 2 (interview definitions)  
3. Phase 3 (candidate feedback/results)  
4. Phase 4 (user answers/session persistence)  
5. Phase 5 (dashboard aggregates)  
6. Phase 6 (remove mock fallbacks)  
7. Phase 7 (nice-to-have persistence)

---

## Definition of Done (Production)

- [ ] No production code path depends on `localStorage` for core entities.
- [ ] Recruiter and candidate flows work across devices and sessions.
- [ ] Dashboard metrics are DB-backed and consistent.
- [ ] All critical writes/reads go through authenticated API routes.
- [ ] Feature-flagged fallback paths are dev-only.

