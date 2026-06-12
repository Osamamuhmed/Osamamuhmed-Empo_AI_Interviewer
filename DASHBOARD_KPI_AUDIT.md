# Dashboard KPI Data Sourcing Audit
**Generated:** April 5, 2026  
**Status:** Complete Audit with Findings

---

## Executive Summary

**Architecture Pattern:** Multi-Step API Call Model (No Single Aggregation Endpoint)

Dashboard KPIs use **individual API calls for each data type**, with **local calculation of aggregate metrics** on the client side. No dedicated `/api/dashboard/*` aggregation endpoints exist. Service layers orchestrate API interactions.

| Aspect | Status |
|--------|--------|
| Dedicated Dashboard APIs | ❌ None Found |
| Service Files | ✅ `jobService.js`, `interviewService.js` |
| localStorage for Calculations | ❌ Not Used |
| API-based Data Fetching | ✅ YES |
| Local Client-side Calculations | ✅ YES |

---

## 1. Dashboard Components Inventory

### Main Dashboard Container
- **File:** [app/dashboard/page.jsx](app/dashboard/page.jsx)
- **Purpose:** Layout and orchestration
- **Data Sourcing:** Composes child components; WelcomeContainer (no API), DashboardStats, LatestJobsList
- **Approach:** No direct data fetching; delegates to child components

---

## 2. Component Data Sourcing Deep Dive

### A. DashboardStats.jsx
**Location:** [app/dashboard/_components/DashboardStats.jsx](app/dashboard/_components/DashboardStats.jsx)

**Data Sources:**
```
✅ Uses Service Libraries (NOT localStorage, NOT dedicated APIs)
- jobService.getRecruiterJobs()
- interviewService.getRecruiterCallInterviews()
- interviewService.getAllFeedback()
```

**Metrics Calculated:**
1. **Total Interviews** - Count from `interviewService.getRecruiterCallInterviews()`
2. **Candidates** - Unique count from feedback data (deduplicated by `userEmail`)
3. **Feedbacks** - Count from `interviewService.getAllFeedback()`
4. **Active Jobs** - Count from `jobService.getRecruiterJobs()`

**Detailed Flow:**
```javascript
const computeStats = useCallback(async () => {
  // Step 1: Fetch jobs via /api/jobs?createdBy=<recruiterEmail>&status=active
  const jobs = await jobService.getRecruiterJobs(recruiterEmail, { status: 'active' });
  
  // Step 2: Fetch interviews via /api/call-interviews?recruiterEmail=<email>&status=active
  const interviews = await interviewService.getRecruiterCallInterviews(recruiterEmail, { status: 'active' });
  
  // Step 3: Fetch feedback via /api/interview-feedback?recruiterEmail=<email>&status=active
  const allFeedback = await interviewService.getAllFeedback({ 
    recruiterEmail, status: 'active' 
  });
  
  // Step 4: Calculate locally
  const uniqueCandidates = new Set(allFeedback.map(f => f.userEmail).filter(Boolean));
  
  setCounts({
    totalInterviews: interviews.length,
    candidates: uniqueCandidates.size,
    feedbacks: allFeedback.length,
    activeJobs: jobs.length,
  });
}, [user]);
```

**Data Source Summary:**
| Metric | API Endpoint | Calculation |
|--------|--------------|-------------|
| Total Interviews | `/api/call-interviews` | `.length` |
| Candidates | `/api/interview-feedback` | `Set(userEmail).size` |
| Feedbacks | `/api/interview-feedback` | `.length` |
| Active Jobs | `/api/jobs` | `.length` |

---

### B. LatestInterviewsList.jsx
**Location:** [app/dashboard/_components/LatestInterviewsList.jsx](app/dashboard/_components/LatestInterviewsList.jsx)

**Data Sources:**
```
✅ Uses Service Libraries
- interviewService.getRecruiterCallInterviews()
- interviewService.getFeedbackByInterviewId()
```

**Detailed Flow:**
```javascript
const GetInterviewList = async () => {
  // Step 1: Get recruiter's call interviews
  const interviews = await interviewService.getRecruiterCallInterviews(recruiterEmail, { status: 'active' });
  
  // Step 2: Sort & limit to 6 newest
  const sorted = interviews
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 6);
  
  // Step 3: Attach feedback to each interview
  const withFeedback = await Promise.all(
    sorted.map(async (interview) => {
      const feedback = await interviewService.getFeedbackByInterviewId(interview.job_id);
      return { ...interview, feedback: feedback || [] };
    })
  );
};
```

**Data Source Summary:**
| Data | API Endpoint | Processing |
|------|--------------|------------|
| Call Interviews | `/api/call-interviews` | Sort by createdAt DESC, limit 6 |
| Feedback per Interview | `/api/interview-feedback` | Loop & enrich (N+1 pattern) |

---

### C. LatestJobsList.jsx
**Location:** [app/dashboard/_components/LatestJobsList.jsx](app/dashboard/_components/LatestJobsList.jsx)

**Data Sources:**
```
✅ Uses Service Libraries
- jobService.getRecruiterJobs()
```

**Detailed Flow:**
```javascript
const loadJobs = async () => {
  const recruiterEmail = user?.primaryEmailAddress?.emailAddress || '';
  
  // Single API call with filtering
  const jobs = await jobService.getRecruiterJobs(recruiterEmail, {
    limit: 4,
    status: 'active'
  });
  
  setJobsList(jobs || []);
};
```

**Data Source Summary:**
| Data | API Endpoint | Processing |
|------|--------------|------------|
| Latest Jobs | `/api/jobs?createdBy=<email>&status=active&limit=4` | Fetch 4 active jobs |

---

### D. WelcomeContainer.jsx
**Location:** [app/dashboard/_components/WelcomeContainer.jsx](app/dashboard/_components/WelcomeContainer.jsx)

**Data Sources:**
```
✅ Uses Clerk API (via @clerk/nextjs useUser hook)
- No data calculations
- Displays greeting + random quote
```

---

### E. Supporting Card Components
- **CallInterviewCard.jsx:** Displays interview data passed as prop, calculates candidate count from feedback
- **PostedJobCard.jsx:** Displays job data passed as prop, derives location/salary for display

---

## 3. Service Layer Analysis

### jobService.js
**Location:** [utils/jobService.js](utils/jobService.js)

**API Endpoints Used:**
- `GET /api/jobs` - Main endpoint for fetching jobs
- `GET /api/jobs/[id]` - Fetch specific job
- `POST /api/jobs` - Create job
- `PATCH /api/jobs/[id]` - Update job
- `DELETE /api/jobs/[id]` - Delete job (soft delete)

**Key Methods for Dashboard:**
```javascript
async getRecruiterJobs(recruiterEmail, options = {}) {
  // Calls getAllJobs with createdBy filter
  return this.getAllJobs({
    ...options,
    createdBy: recruiterEmail,
    status: options.status || 'active',
  });
}

async getAllJobs(options = {}) {
  // Builds query params and calls /api/jobs
  const params = new URLSearchParams();
  if (options.status) params.append('status', options.status);
  if (options.createdBy) params.append('createdBy', options.createdBy);
  if (options.limit) params.append('limit', options.limit);
  if (options.offset) params.append('offset', options.offset);
  
  const response = await fetch(`/api/jobs?${params}`, { method: 'GET', ... });
  return data.data || [];
}
```

**localStorage Status:** ❌ Not used in service (has migration function for legacy data)

---

### interviewService.js
**Location:** [utils/interviewService.js](utils/interviewService.js)

**API Endpoints Used:**
- `GET /api/call-interviews` - List all call interviews
- `GET /api/call-interviews/[id]` - Fetch specific interview
- `POST /api/call-interviews` - Create call interview
- `PATCH /api/call-interviews/[id]` - Update interview
- `DELETE /api/call-interviews/[id]` - Delete interview (soft delete)
- `GET /api/interview-feedback` - List all feedback
- `GET /api/interview-feedback/[id]` - Fetch specific feedback
- `POST /api/interview-feedback` - Create feedback
- `PATCH /api/interview-feedback/[id]` - Update feedback
- `DELETE /api/interview-feedback/[id]` - Delete feedback

**Key Methods for Dashboard:**
```javascript
async getRecruiterCallInterviews(recruiterEmail, options = {}) {
  return this.getAllCallInterviews({
    ...options,
    recruiterEmail,
    status: options.status || 'active',
  });
}

async getAllFeedback(options = {}) {
  // Can filter by interviewId, userEmail, limit, offset
  const params = new URLSearchParams();
  if (options.interviewId) params.append('interviewId', options.interviewId);
  if (options.userEmail) params.append('userEmail', options.userEmail);
  if (options.limit) params.append('limit', options.limit);
  if (options.offset) params.append('offset', options.offset);
  
  const response = await fetch(`/api/interview-feedback?${params}`, { ... });
  return data.data || [];
}

async getFeedbackByInterviewId(jobPublicId, options = {}) {
  return this.getAllFeedback({
    ...options,
    interviewId: String(jobPublicId),
  });
}
```

**localStorage Status:** ❌ Not used in service (has migration function for legacy data)

---

## 4. API Endpoint Analysis

### Existing Dashboard Endpoints

#### ✅ GET /api/jobs
- **Route:** [app/api/jobs/route.js](app/api/jobs/route.js)
- **Purpose:** List all jobs with filtering
- **Query Parameters:**
  - `status`: 'active' | 'all' (default: 'active')
  - `createdBy`: filter by recruiter email
  - `limit`: results per page (default: 50)
  - `offset`: pagination offset (default: 0)
- **Response:** `{ success: true, data: [...], pagination: { limit, offset, total } }`
- **Database Query:** Filters JobDetails table by `isDeleted`, `createdBy`

#### ✅ GET /api/call-interviews
- **Route:** [app/api/call-interviews/route.js](app/api/call-interviews/route.js)
- **Purpose:** List all call interviews with filtering
- **Query Parameters:**
  - `status`: 'active' | 'all' (default: 'active')
  - `recruiterEmail`: filter by recruiter email
  - `jobId`: filter by public interview link slug
  - `limit`: results per page (default: 50)
  - `offset`: pagination offset (default: 0)
- **Response:** `{ success: true, data: [...], pagination: { limit, offset, total } }`
- **Database Query:** Filters callInterview table by `isDeleted`, `recruiterEmail`, `job_id`

#### ✅ GET /api/interview-feedback
- **Route:** [app/api/interview-feedback/route.js](app/api/interview-feedback/route.js)
- **Purpose:** List all interview feedback with filtering
- **Query Parameters:**
  - `interviewId`: filter by call interview ID/job_id slug
  - `userEmail`: filter by candidate email
  - `limit`: results per page (default: 50)
  - `offset`: pagination offset (default: 0)
- **Response:** `{ success: true, data: [...], pagination: { limit, offset, total } }`
- **Database Query:** Filters callInterviewFeedback table by `isDeleted`, `job_id`, `userEmail`

### ❌ Non-Existent Endpoints
- `/api/dashboard/stats` - **NOT FOUND**
- `/api/dashboard/latest-jobs` - **NOT FOUND**
- `/api/dashboard/latest-interviews` - **NOT FOUND**
- `/api/dashboard/kpis` - **NOT FOUND**

---

## 5. localStorage Usage Assessment

### Finding: ❌ localStorage NOT Used for Dashboard KPI Calculations

**Evidence:**
- All service files (`jobService.js`, `interviewService.js`) use direct API calls via `fetch()`
- No `localStorage.getItem()` calls in DashboardStats, LatestInterviewsList, LatestJobsList
- Service files have migration functions (`migrateJobsFromLocal`, `migrateFeedbackFromLocal`) for legacy localStorage data
- Dashboard components use `useUser()` from Clerk, not local storage

**Historical Context:** Migration functions exist but are not called by dashboard components, indicating:
- System was migrated FROM localStorage TO API-based architecture
- Local storage was used in past, now deprecated for dashboard

---

## 6. Current Data Flow Architecture

### Flow Diagram
```
Dashboard Page
    ↓
DashboardStats (calls computeStats())
    ├─→ jobService.getRecruiterJobs()
    │   └─→ GET /api/jobs?createdBy=...&status=active
    │       └─→ JobDetails table
    │
    ├─→ interviewService.getRecruiterCallInterviews()
    │   └─→ GET /api/call-interviews?recruiterEmail=...&status=active
    │       └─→ callInterview table
    │
    └─→ interviewService.getAllFeedback()
        └─→ GET /api/interview-feedback?...&status=active
            └─→ callInterviewFeedback table
        └─→ Client-side: Calculate unique candidates

LatestJobsList
    └─→ jobService.getRecruiterJobs()
        └─→ GET /api/jobs?createdBy=...&limit=4

LatestInterviewsList
    └─→ interviewService.getRecruiterCallInterviews()
        └─→ GET /api/call-interviews?recruiterEmail=...&status=active
        └─→ Loop: interviewService.getFeedbackByInterviewId() [N+1 calls]
            └─→ GET /api/interview-feedback?interviewId=...
```

---

## 7. Data Sourcing Summary By Component

| Component | Primary Data Source | Method | localStorage | Calculation Location | N+1 Issue |
|-----------|-------------------|--------|--------------|----------------------|-----------|
| **DashboardStats** | API (3 calls) | Service | ❌ No | Client-side (Set dedup) | ❌ No |
| **LatestJobsList** | API (1 call) | Service | ❌ No | Minimal (limit 4) | ❌ No |
| **LatestInterviewsList** | API (1+N calls) | Service | ❌ No | Sorting, enrichment | ⚠️ YES |
| **WelcomeContainer** | Clerk Auth | Hook | ❌ No | NONE (static) | ❌ No |
| **CallInterviewCard** | Props + Passed Data | Component | ❌ No | Basic count | ❌ No |
| **PostedJobCard** | Props + Passed Data | Component | ❌ No | Display logic | ❌ No |

---

## 8. Performance Issues Identified

### ⚠️ N+1 Query Pattern in LatestInterviewsList
**Problem:** For each of the 6 latest interviews, an additional API call is made to fetch feedback.

```javascript
// Current approach (6 interviews = 1 + 6 = 7 API calls)
const withFeedback = await Promise.all(
  sorted.map(async (interview) => {
    const feedback = await interviewService.getFeedbackByInterviewId(interview.job_id);
    return { ...interview, feedback: feedback || [] };
  })
);
```

**Impact:** 7 API calls instead of 1-2

**Recommendation:** 
```javascript
// Better: Batch fetch all feedback at once
const allInterviewIds = sorted.map(i => i.job_id);
const allFeedback = await interviewService.getAllFeedback({ 
  interviewIds: allInterviewIds  // Would need API support
});
```

---

## 9. Service Architecture Summary

### Files Identified
✅ **Exist:**
- [utils/jobService.js](utils/jobService.js) - 160+ lines
- [utils/interviewService.js](utils/interviewService.js) - 300+ lines

❌ **Do NOT Exist:**
- `utils/dashboardService.js` - Not found
- `utils/statsService.js` - Not found
- `utils/metricsService.js` - Not found

### Architecture Assessment
**Pattern:** Client-side composition of multiple API calls

**Characteristics:**
- Each component manages its own API calls
- Services abstract API interaction details
- No dedicated aggregation/computation layer
- All calculations done in client React state

---

## 10. Recommendations & Findings

### Current Implementation Status: ✅ Fully API-Based

**What's Working:**
- ✅ No database queries on client
- ✅ Data comes from centralized database via APIs
- ✅ Service layer provides consistent interface
- ✅ Proper error handling in components

**Areas for Optimization:**
1. **Create `/api/dashboard/aggregated-stats` endpoint** to combine all 3 calls into 1
2. **Add batch feedback fetching** to eliminate N+1 pattern in LatestInterviewsList
3. **Consider pagination** for feedback (currently limits to 50 by default)
4. **Add caching headers** to API responses for frequently accessed data

### Conclusion

**Dashboard KPI Data Sourcing:** ✅ **API-Based Model** (No localStorage)

The dashboard successfully uses:
- **API Calls:** ✅ YES (`/api/jobs`, `/api/call-interviews`, `/api/interview-feedback`)
- **Service Layer:** ✅ YES (`jobService.js`, `interviewService.js`)
- **Local Calculation:** ✅ YES (client-side metrics aggregation)
- **localStorage:** ❌ NO (completely removed from active dashboard code)

The architecture follows a clean **API-first pattern** with room for optimization via aggregation endpoints and query batching.

---

## Appendix: API Query Pattern Examples

### DashboardCalls
```javascript
// Call 1: Fetch Jobs
GET /api/jobs?createdBy=recruiter@email.com&status=active&limit=50
// Response: { success: true, data: [...], pagination: {...} }

// Call 2: Fetch Interviews
GET /api/call-interviews?recruiterEmail=recruiter@email.com&status=active&limit=50
// Response: { success: true, data: [...], pagination: {...} }

// Call 3: Fetch Feedback
GET /api/interview-feedback
// Note: No recruiterEmail filter available - returns ALL feedback then filtered client-side
// Response: { success: true, data: [...], pagination: {...} }
```

