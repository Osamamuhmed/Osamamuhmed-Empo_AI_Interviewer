# Phase 1 Implementation Guide - Jobs API

## ✅ Completed

### APIs Created
1. **GET /api/jobs** - List jobs with filtering
   - Query params: `status`, `createdBy`, `limit`, `offset`
   - Filters out soft-deleted jobs by default
   - Returns paginated results

2. **POST /api/jobs** - Create new job
   - Required: `jobTitle`, `jobCategories`, `jobTypes`, `createdBy`
   - Returns: Created job object with ID

3. **GET /api/jobs/[id]** - Get job details
   - Returns: Full job object or 404

4. **PATCH /api/jobs/[id]** - Update job
   - Supports partial updates
   - Automatically sets `updatedAt` timestamp

5. **DELETE /api/jobs/[id]** - Soft-delete job
   - Marks job as deleted (doesn't remove from DB)
   - Allows restore in future

### Schema Updated
- Added `createdBy` field (tracks job creator)
- Added `isDeleted` field (soft-delete support)
- Added `updatedAt` field (tracks last modification)

### Service Layer
- Created `utils/jobService.js` with full CRUD methods
- Includes migration helper for localStorage → DB
- Export methods:
  - `getAllJobs(options)`
  - `getJobById(jobId)`
  - `createJob(jobData)`
  - `updateJob(jobId, updates)`
  - `deleteJob(jobId)`
  - `getRecruiterJobs(email, options)`
  - `migrateJobsFromLocal(localJobs, email)`

---

## 🔃 Next Steps: Update Components

### Priority 1 - Recruiter Dashboard (Primary users)

#### 1. **app/dashboard/post-job/page.jsx**
Current: Saves to localStorage (`devJobs`)
Update: Use `jobService.createJob()` + `jobService.updateJob()`

```javascript
// Replace localStorage.setItem with:
const newJob = await jobService.createJob({
  jobTitle: formData.jobTitle,
  jobCategories: formData.jobCategories,
  jobTypes: formData.jobTypes,
  createdBy: user.primaryEmailAddress.emailAddress,
  // ... other fields
});
```

#### 2. **app/dashboard/_components/LatestJobsList.jsx**
Current: Reads from localStorage
Update: Use `jobService.getRecruiterJobs()`

```javascript
const jobs = await jobService.getRecruiterJobs(
  recruiterEmail,
  { limit: 10, offset: 0 }
);
```

#### 3. **app/dashboard/all-interview/page.jsx**
Current: Reads/updates localStorage
Update: Use `jobService.getAllJobs()` + `jobService.updateJob()`

#### 4. **app/dashboard/candidates/[jobId]/page.jsx**
Current: Reads from localStorage
Update: Use `jobService.getJobById(jobId)`

#### 5. **app/dashboard/scheduled-interview/page.jsx**
Current: Reads from localStorage
Update: Use `jobService.getRecruiterJobs()`

---

### Priority 2 - Job Seeker Views (Secondary users)

#### 6. **app/job-seeker/page.jsx**
Current: Load sample jobs from localStorage
Update: Use `jobService.getAllJobs()` (filter by status)

#### 7. **app/job-seeker/jobs/page.jsx**
Current: Display jobs list
Update: Use `jobService.getAllJobs()`

#### 8. **app/job-seeker/jobs/dev/[jobId]/page.jsx**
Current: Get job from localStorage
Update: Use `jobService.getJobById(jobId)`

---

## 📊 Migration Checklist

### Database
- [ ] Run migration: `0020_add_jobdetails_creator_tracking.sql`
- [ ] Verify `createdBy`, `isDeleted`, `updatedAt` fields exist

### Components (Recruiter)
- [ ] Update `post-job/page.jsx` 
- [ ] Update `_components/LatestJobsList.jsx`
- [ ] Update `all-interview/page.jsx`
- [ ] Update `candidates/[jobId]/page.jsx`
- [ ] Update `scheduled-interview/page.jsx`

### Components (Job Seeker)
- [ ] Update `job-seeker/page.jsx`
- [ ] Update `job-seeker/jobs/page.jsx`
- [ ] Update `job-seeker/jobs/dev/[jobId]/page.jsx`

### Testing
- [ ] Create new job via form
- [ ] Verify job appears in recruiter dashboard
- [ ] Verify job appears in job seeker list
- [ ] Delete job - verify soft-delete
- [ ] Update job - verify changes persist

### Cleanup (Post-validation)
- [ ] Remove localStorage fallback code
- [ ] Remove `devInterviewStore.js` usage (when ready)
- [ ] Archive localStorage migration scripts

---

## 🔧 Implementation Pattern

All component updates follow this pattern:

```javascript
// OLD - Using localStorage
const jobs = JSON.parse(localStorage.getItem('devJobs') || '[]');

// NEW - Using DB API
import { jobService } from '@/utils/jobService';

const jobs = await jobService.getAllJobs({
  createdBy: recruiterEmail,
  limit: 50
});
```

---

## 📝 Example: Updating post-job Form

```javascript
// In post-job/page.jsx handleSubmit

const handleSubmit = async (formData) => {
  try {
    const newJob = await jobService.createJob({
      jobTitle: formData.jobTitle,
      jobCategories: formData.jobCategories,
      jobTypes: formData.jobTypes,
      workplace: formData.workplace,
      country: formData.country,
      city: formData.city,
      careerLevel: formData.careerLevel,
      minExperience: formData.minExperience,
      maxExperience: formData.maxExperience,
      minSalary: formData.minSalary,
      maxSalary: formData.maxSalary,
      currency: formData.currency,
      period: formData.period,
      hideSalary: formData.hideSalary,
      additionalSalary: formData.additionalSalary,
      vacancies: formData.vacancies,
      jobDescription: formData.jobDescription,
      jobRequirements: formData.jobRequirements,
      skills: formData.skills,
      gender: formData.gender,
      education: formData.education,
      academicExcellence: formData.academicExcellence,
      createdBy: user.primaryEmailAddress.emailAddress,
    });
    
    toast.success('Job posted successfully!');
    router.push(`/dashboard/all-interview/${newJob.id}`);
  } catch (error) {
    toast.error(error.message);
  }
};
```

---

## ⚠️ Important Notes

1. **Authorization**: Currently APIs don't check job ownership. Add Clerk user verification in API routes.
2. **Migration**: Use `jobService.migrateJobsFromLocal()` to bulk-migrate existing localStorage jobs
3. **Fallback**: Keep localStorage fallback until all components are updated
4. **Testing**: Run migration on test data first before production rollout

---

## 📞 Need Help?

Run drizzle migration:
```bash
npx drizzle-kit migrate
```

Test API:
```bash
curl http://localhost:3000/api/jobs?status=active
```
