/**
 * Interview Feedback Service
 * Handles all interview feedback database operations for call interviews
 */

export const interviewFeedbackService = {
  /**
   * Get all interview feedback with optional filters
   */
  async getInterviewFeedback(options = {}) {
    try {
      const { jobId, userEmail, limit = 10, offset = 0 } = options;
      
      const params = new URLSearchParams();
      if (jobId) params.append('interviewId', jobId);
      if (userEmail) params.append('userEmail', userEmail);
      params.append('limit', limit);
      params.append('offset', offset);

      const response = await fetch(`/api/interview-feedback?${params.toString()}`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch feedback: ${response.statusText}`);
      }

      const result = await response.json();
      return result.data;
    } catch (error) {
      console.error('Error in getInterviewFeedback:', error);
      throw error;
    }
  },

  /**
   * Get feedback by database ID
   */
  async getFeedbackById(id) {
    try {
      const response = await fetch(`/api/interview-feedback/${id}`);
      
      if (!response.ok) {
        if (response.status === 404) return null;
        throw new Error(`Failed to fetch feedback: ${response.statusText}`);
      }

      const result = await response.json();
      return result.data;
    } catch (error) {
      console.error('Error in getFeedbackById:', error);
      throw error;
    }
  },

  /**
   * Get all feedback for a specific job
   */
  async getJobFeedback(jobId, options = {}) {
    try {
      return await this.getInterviewFeedback({ jobId, ...options });
    } catch (error) {
      console.error('Error in getJobFeedback:', error);
      throw error;
    }
  },

  /**
   * Get all feedback from a specific user
   */
  async getUserFeedback(userEmail, options = {}) {
    try {
      return await this.getInterviewFeedback({ userEmail, ...options });
    } catch (error) {
      console.error('Error in getUserFeedback:', error);
      throw error;
    }
  },

  /**
   * Create new interview feedback
   */
  async createFeedback(data) {
    try {
      const response = await fetch('/api/interview-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || `Failed to create feedback: ${response.statusText}`);
      }

      const result = await response.json();
      return result.data;
    } catch (error) {
      console.error('Error in createFeedback:', error);
      throw error;
    }
  },

  /**
   * Update interview feedback
   */
  async updateFeedback(id, updates) {
    try {
      const response = await fetch(`/api/interview-feedback/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || `Failed to update feedback: ${response.statusText}`);
      }

      const result = await response.json();
      return result.data;
    } catch (error) {
      console.error('Error in updateFeedback:', error);
      throw error;
    }
  },

  /**
   * Delete interview feedback (soft delete)
   */
  async deleteFeedback(id) {
    try {
      const response = await fetch(`/api/interview-feedback/${id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || `Failed to delete feedback: ${response.statusText}`);
      }

      return true;
    } catch (error) {
      console.error('Error in deleteFeedback:', error);
      throw error;
    }
  },

  /**
   * Migrate feedback from localStorage to database
   */
  async migrateFeedbackFromLocal(feedbackArray) {
    try {
      if (!Array.isArray(feedbackArray)) {
        feedbackArray = Object.values(feedbackArray || {});
      }

      const migrated = [];
      
      for (const feedback of feedbackArray) {
        if (!feedback.userName || !feedback.userEmail || !feedback.job_id) continue;

        try {
          const created = await this.createFeedback(feedback);
          migrated.push(created);
        } catch (error) {
          console.warn('Could not migrate feedback:', error);
        }
      }

      return migrated;
    } catch (error) {
      console.error('Error in migrateFeedbackFromLocal:', error);
      throw error;
    }
  }
};

export default interviewFeedbackService;
