/**
 * User Answer Service
 * Client-side wrapper for user answer APIs
 * Provides methods for CRUD operations on user answers
 */

export const userAnswerService = {
  /**
   * Fetch all user answers with optional filters
   * @param {object} options - Filter options
   * @param {string} options.mockId - Filter by mock interview ID
   * @param {string} options.userEmail - Filter by user email
   * @param {string} options.status - 'active' or 'all' (default: 'active')
   * @param {number} options.limit - Results per page (default: 50)
   * @param {number} options.offset - Pagination offset (default: 0)
   */
  async getAllUserAnswers(options = {}) {
    const { mockId, userEmail, status = 'active', limit = 50, offset = 0 } = options;

    const params = new URLSearchParams();
    if (mockId) params.append('mockId', mockId);
    if (userEmail) params.append('userEmail', userEmail);
    params.append('status', status);
    params.append('limit', limit.toString());
    params.append('offset', offset.toString());

    const response = await fetch(`/api/user-answers?${params.toString()}`);
    if (!response.ok) throw new Error('Failed to fetch user answers');

    const result = await response.json();
    return result.data || [];
  },

  /**
   * Fetch a single user answer by ID
   * @param {number} id - User answer ID
   */
  async getUserAnswerById(id) {
    const response = await fetch(`/api/user-answers/${id}`);
    if (!response.ok) throw new Error('User answer not found');

    const result = await response.json();
    return result.data;
  },

  /**
   * Fetch all answers for a specific mock interview
   * @param {string} mockId - Mock interview ID
   * @param {object} options - Additional filter options
   */
  async getAnswersByMockId(mockId, options = {}) {
    return this.getAllUserAnswers({
      ...options,
      mockId,
    });
  },

  /**
   * Fetch all answers by a specific user
   * @param {string} userEmail - User email
   * @param {object} options - Additional filter options
   */
  async getAnswersByUserEmail(userEmail, options = {}) {
    return this.getAllUserAnswers({
      ...options,
      userEmail,
    });
  },

  /**
   * Create a new user answer
   * @param {object} data - Answer data
   */
  async createUserAnswer(data) {
    const response = await fetch('/api/user-answers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create user answer');
    }

    const result = await response.json();
    return result.data;
  },

  /**
   * Update a user answer
   * @param {number} id - User answer ID
   * @param {object} updates - Fields to update
   */
  async updateUserAnswer(id, updates) {
    const response = await fetch(`/api/user-answers/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });

    if (!response.ok) throw new Error('Failed to update user answer');

    const result = await response.json();
    return result.data;
  },

  /**
   * Delete (soft delete) a user answer
   * @param {number} id - User answer ID
   */
  async deleteUserAnswer(id) {
    const response = await fetch(`/api/user-answers/${id}`, {
      method: 'DELETE',
    });

    if (!response.ok) throw new Error('Failed to delete user answer');

    const result = await response.json();
    return result.data;
  },

  /**
   * Persist one answer row; POST upserts when sessionId + questionIndex are set.
   */
  async saveUserAnswerRecord(data) {
    const response = await fetch('/api/user-answers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to save user answer');
    }

    const result = await response.json();
    return result.data;
  },

  /**
   * Answers for a mock session (mockId + user + optional sessionId filter)
   */
  async getAnswersForSession(mockIdRef, userEmail, sessionId = null, options = {}) {
    const params = new URLSearchParams();
    params.append('mockId', String(mockIdRef));
    params.append('userEmail', userEmail);
    if (sessionId) params.append('sessionId', sessionId);
    params.append('status', options.status || 'active');
    params.append('limit', String(options.limit || 200));

    const response = await fetch(`/api/user-answers?${params.toString()}`);
    if (!response.ok) throw new Error('Failed to fetch user answers');

    const result = await response.json();
    return result.data || [];
  },

  /**
   * Migrate user answers from localStorage to database
   * @param {array} answers - Array of user answers from localStorage
   */
  async migrateUserAnswersFromLocal(answers) {
    if (!Array.isArray(answers) || answers.length === 0) {
      return [];
    }

    const created = [];
    for (const answer of answers) {
      try {
        const result = await this.createUserAnswer(answer);
        created.push(result);
      } catch (error) {
        console.error(`Failed to migrate answer:`, error);
      }
    }

    return created;
  },
};
