/**
 * Interview Service - Client-side utilities for call interview API interactions
 * Handles fetching, creating, updating, and deleting call interviews and feedback via API
 */

export const interviewService = {
  /**
   * ============================================
   * CALL INTERVIEW ENDPOINTS
   * ============================================
   */

  /**
   * Fetch all call interviews
   * @param {Object} options - Query parameters
   * @param {string} options.status - 'active' | 'all' (default: 'active')
   * @param {string} options.recruiterEmail - Filter by recruiter email
   * @param {number} options.limit - Results per page
   * @param {number} options.offset - Pagination offset
   * @returns {Promise<Array>}
   */
  async getAllCallInterviews(options = {}) {
    const params = new URLSearchParams();
    if (options.status) params.append('status', options.status);
    if (options.recruiterEmail) params.append('recruiterEmail', options.recruiterEmail);
    if (options.limit) params.append('limit', options.limit);
    if (options.offset) params.append('offset', options.offset);

    const response = await fetch(`/api/call-interviews?${params}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch call interviews: ${response.statusText}`);
    }

    const data = await response.json();
    return data.data || [];
  },

  /**
   * Fetch a specific call interview by ID
   * @param {number} interviewId - Interview ID
   * @returns {Promise<Object>}
   */
  async getCallInterviewById(interviewId) {
    const response = await fetch(`/api/call-interviews/${interviewId}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch call interview ${interviewId}: ${response.statusText}`);
    }

    const data = await response.json();
    return data.data;
  },

  /**
   * Create a new call interview
   * @param {Object} interviewData - Interview details
   * @param {string} interviewData.jobPosition - Required
   * @param {string} interviewData.type - Required (Call Interview, Video Interview)
   * @param {string} interviewData.recruiterEmail - Required
   * @param {integer} interviewData.jobDetailsId - Job ID reference
   * @returns {Promise<Object>}
   */
  async createCallInterview(interviewData) {
    if (!interviewData.jobPosition || !interviewData.type || !interviewData.recruiterEmail) {
      throw new Error('Missing required fields: jobPosition, type, recruiterEmail');
    }

    const response = await fetch('/api/call-interviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(interviewData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || `Failed to create call interview: ${response.statusText}`);
    }

    const data = await response.json();
    return data.interview;
  },

  /**
   * Update a call interview
   * @param {number} interviewId - Interview ID
   * @param {Object} updates - Partial interview data to update
   * @returns {Promise<Object>}
   */
  async updateCallInterview(interviewId, updates) {
    const response = await fetch(`/api/call-interviews/${interviewId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || `Failed to update call interview: ${response.statusText}`);
    }

    const data = await response.json();
    return data.interview;
  },

  /**
   * Delete a call interview (soft delete)
   * @param {number} interviewId - Interview ID
   * @returns {Promise<Object>}
   */
  async deleteCallInterview(interviewId) {
    const response = await fetch(`/api/call-interviews/${interviewId}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || `Failed to delete call interview: ${response.statusText}`);
    }

    return await response.json();
  },

  /**
   * Get call interviews for a specific recruiter
   * @param {string} recruiterEmail - Recruiter email
   * @param {Object} options - Additional options
   * @returns {Promise<Array>}
   */
  async getRecruiterCallInterviews(recruiterEmail, options = {}) {
    return this.getAllCallInterviews({
      ...options,
      recruiterEmail,
      status: options.status || 'active',
    });
  },

  /**
   * Fetch a call interview by public link id (CallInterview.job_id slug)
   */
  async getCallInterviewByJobId(jobId, options = {}) {
    const params = new URLSearchParams();
    params.append('jobId', String(jobId));
    params.append('status', options.status || 'active');
    params.append('limit', '1');

    const response = await fetch(`/api/call-interviews?${params}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch call interview: ${response.statusText}`);
    }

    const data = await response.json();
    const rows = data.data || [];
    return rows[0] || null;
  },

  /**
   * ============================================
   * INTERVIEW FEEDBACK ENDPOINTS
   * ============================================
   */

  /**
   * Fetch all feedback
   * @param {Object} options - Query parameters
   * @param {number} options.interviewId - Filter by interview ID
   * @param {string} options.userEmail - Filter by candidate email
   * @param {number} options.limit - Results per page
   * @param {number} options.offset - Pagination offset
   * @returns {Promise<Array>}
   */
  async getAllFeedback(options = {}) {
    const params = new URLSearchParams();
    if (options.interviewId) params.append('interviewId', options.interviewId);
    if (options.userEmail) params.append('userEmail', options.userEmail);
    if (options.limit) params.append('limit', options.limit);
    if (options.offset) params.append('offset', options.offset);

    const response = await fetch(`/api/interview-feedback?${params}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch interview feedback: ${response.statusText}`);
    }

    const data = await response.json();
    return data.data || [];
  },

  /**
   * Fetch specific feedback by ID
   * @param {number} feedbackId - Feedback ID
   * @returns {Promise<Object>}
   */
  async getFeedbackById(feedbackId) {
    const response = await fetch(`/api/interview-feedback/${feedbackId}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch feedback ${feedbackId}: ${response.statusText}`);
    }

    const data = await response.json();
    return data.data;
  },

  /**
   * Fetch feedback by public job link id (CallInterview.job_id / feedback.job_id), not DB row id.
   * @param {string|number} jobPublicId - job_id slug used in candidate URLs
   */
  async getFeedbackByInterviewId(jobPublicId, options = {}) {
    return this.getAllFeedback({
      ...options,
      interviewId: String(jobPublicId),
    });
  },

  /**
   * Save new interview feedback
   * @param {Object} feedbackData - Feedback details
   * @param {number} feedbackData.interviewId - Required
   * @param {string} feedbackData.userName - Required
   * @param {string} feedbackData.userEmail - Required
   * @param {Object} feedbackData.feedback - Required
   * @returns {Promise<Object>}
   */
  async saveFeedback(feedbackData) {
    if (!feedbackData.interviewId || !feedbackData.userName || !feedbackData.userEmail || !feedbackData.feedback) {
      throw new Error('Missing required fields: interviewId, userName, userEmail, feedback');
    }

    const response = await fetch('/api/interview-feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(feedbackData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || `Failed to save feedback: ${response.statusText}`);
    }

    const data = await response.json();
    return data.feedback;
  },

  /**
   * Update interview feedback
   * @param {number} feedbackId - Feedback ID
   * @param {Object} updates - Partial feedback data to update
   * @returns {Promise<Object>}
   */
  async updateFeedback(feedbackId, updates) {
    const response = await fetch(`/api/interview-feedback/${feedbackId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || `Failed to update feedback: ${response.statusText}`);
    }

    const data = await response.json();
    return data.feedback;
  },

  /**
   * Delete feedback (soft delete)
   * @param {number} feedbackId - Feedback ID
   * @returns {Promise<Object>}
   */
  async deleteFeedback(feedbackId) {
    const response = await fetch(`/api/interview-feedback/${feedbackId}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || `Failed to delete feedback: ${response.statusText}`);
    }

    return await response.json();
  },
};
