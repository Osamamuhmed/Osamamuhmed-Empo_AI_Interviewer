/**
 * Job Service - Client-side utilities for job API interactions
 * Handles fetching, creating, updating, and deleting jobs via API
 */

export const jobService = {
  /**
   * Fetch all jobs
   * @param {Object} options - Query parameters
   * @param {string} options.status - 'active' | 'all'
   * @param {string} options.createdBy - Filter by recruiter email
   * @param {number} options.limit - Results per page
   * @param {number} options.offset - Pagination offset
   * @returns {Promise<Array>}
   */
  async getAllJobs(options = {}) {
    const params = new URLSearchParams();
    if (options.status) params.append('status', options.status);
    if (options.createdBy) params.append('createdBy', options.createdBy);
    if (options.limit) params.append('limit', options.limit);
    if (options.offset) params.append('offset', options.offset);

    const response = await fetch(`/api/jobs?${params}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch jobs: ${response.statusText}`);
    }

    const data = await response.json();
    return data.data || [];
  },

  /**
   * Fetch a specific job by ID
   * @param {number} jobId - Job ID
   * @returns {Promise<Object>}
   */
  async getJobById(jobId) {
    const response = await fetch(`/api/jobs/${jobId}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch job ${jobId}: ${response.statusText}`);
    }

    const data = await response.json();
    return data.data;
  },

  /**
   * Create a new job
   * @param {Object} jobData - Job details
   * @param {string} jobData.jobTitle - Required
   * @param {Array} jobData.jobCategories - Required
   * @param {Array} jobData.jobTypes - Required
   * @param {string} jobData.createdBy - Required (recruiter email)
   * @returns {Promise<Object>}
   */
  async createJob(jobData) {
    if (!jobData.jobTitle || !jobData.jobCategories || !jobData.jobTypes || !jobData.createdBy) {
      throw new Error('Missing required fields: jobTitle, jobCategories, jobTypes, createdBy');
    }

    const response = await fetch('/api/jobs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(jobData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || `Failed to create job: ${response.statusText}`);
    }

    const data = await response.json();
    return data.job;
  },

  /**
   * Update a job
   * @param {number} jobId - Job ID
   * @param {Object} updates - Partial job data to update
   * @returns {Promise<Object>}
   */
  async updateJob(jobId, updates) {
    const response = await fetch(`/api/jobs/${jobId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || `Failed to update job: ${response.statusText}`);
    }

    const data = await response.json();
    return data.job;
  },

  /**
   * Delete a job (soft delete)
   * @param {number} jobId - Job ID
   * @returns {Promise<Object>}
   */
  async deleteJob(jobId) {
    const response = await fetch(`/api/jobs/${jobId}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || `Failed to delete job: ${response.statusText}`);
    }

    return await response.json();
  },

  /**
   * Get jobs for a specific recruiter
   * @param {string} recruiterEmail - Recruiter email
   * @param {Object} options - Additional options
   * @returns {Promise<Array>}
   */
  async getRecruiterJobs(recruiterEmail, options = {}) {
    return this.getAllJobs({
      ...options,
      createdBy: recruiterEmail,
      status: options.status || 'active',
    });
  },

  /**
   * Batch migrate jobs from localStorage to database
   * @param {Array} localJobs - Jobs from localStorage
   * @param {string} recruiterEmail - Recruiter email for ownership
   * @returns {Promise<Array>} - Created job IDs
   */
  async migrateJobsFromLocal(localJobs, recruiterEmail) {
    const createdJobs = [];

    for (const job of localJobs) {
      try {
        const created = await this.createJob({
          ...job,
          createdBy: recruiterEmail,
        });
        createdJobs.push(created);
      } catch (err) {
        console.error('Failed to migrate job:', job, err);
      }
    }

    return createdJobs;
  },
};
