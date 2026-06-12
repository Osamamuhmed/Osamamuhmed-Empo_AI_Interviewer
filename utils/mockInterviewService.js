/**
 * Mock Interview Service
 * Client-side wrapper for mock interview APIs
 * Provides methods for CRUD operations on mock interviews
 */

export const mockInterviewService = {
  /**
   * Fetch all mock interviews with optional filters
   * @param {object} options - Filter options
   * @param {string} options.createdBy - Filter by creator email
   * @param {string} options.status - 'active' or 'all' (default: 'active')
   * @param {number} options.limit - Results per page (default: 50)
   * @param {number} options.offset - Pagination offset (default: 0)
   */
  async getAllMockInterviews(options = {}) {
    const { createdBy, status = 'active', limit = 50, offset = 0 } = options;

    const params = new URLSearchParams();
    if (createdBy) params.append('createdBy', createdBy);
    params.append('status', status);
    params.append('limit', limit.toString());
    params.append('offset', offset.toString());

    const response = await fetch(`/api/mock-interviews?${params.toString()}`);
    if (!response.ok) throw new Error('Failed to fetch mock interviews');

    const result = await response.json();
    return result.data || [];
  },

  /**
   * Fetch a single mock interview by ID
   * @param {number} id - Mock interview ID
   */
  async getMockInterviewById(id) {
    const response = await fetch(`/api/mock-interviews/${id}`);
    if (!response.ok) throw new Error('Mock interview not found');

    const result = await response.json();
    return result.data;
  },

  /**
   * Fetch mock interviews created by a specific recruiter
   * @param {string} email - Recruiter email
   * @param {object} options - Additional filter options
   */
  async getRecruiterMockInterviews(email, options = {}) {
    return this.getAllMockInterviews({
      ...options,
      createdBy: email,
    });
  },

  /**
   * Lookup mock interview by public mockId (string id used in /interview/[id] routes)
   * Can accept either numeric database ID or UUID mockId
   */
  async getMockInterviewByMockId(mockId, options = {}) {
    const params = new URLSearchParams();
    
    // Check if mockId is numeric (database id) or UUID (mockId string)
    const isNumeric = /^\d+$/.test(String(mockId));
    
    if (isNumeric) {
      // Query by database ID
      params.append('id', String(mockId));
    } else {
      // Query by mockId (UUID)
      params.append('mockId', String(mockId));
    }
    
    params.append('status', options.status || 'active');
    params.append('limit', '1');

    console.log('getMockInterviewByMockId:', { mockId, isNumeric, url: `/api/mock-interviews?${params.toString()}` });
    
    const response = await fetch(`/api/mock-interviews?${params.toString()}`);
    if (!response.ok) throw new Error('Failed to fetch mock interview');

    const result = await response.json();
    const rows = result.data || [];
    
    console.log('getMockInterviewByMockId result:', rows.length > 0 ? 'Found' : 'Not found');
    
    return rows[0] || null;
  },

  /**
   * Create a new mock interview
   * @param {object} data - Interview data
   */
  async createMockInterview(data) {
    const response = await fetch('/api/mock-interviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create mock interview');
    }

    const result = await response.json();
    return result.data;
  },

  /**
   * Update a mock interview
   * @param {number} id - Mock interview ID
   * @param {object} updates - Fields to update
   */
  async updateMockInterview(id, updates) {
    const response = await fetch(`/api/mock-interviews/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });

    if (!response.ok) throw new Error('Failed to update mock interview');

    const result = await response.json();
    return result.data;
  },

  /**
   * Delete (soft delete) a mock interview
   * @param {number} id - Mock interview ID
   */
  async deleteMockInterview(id) {
    const response = await fetch(`/api/mock-interviews/${id}`, {
      method: 'DELETE',
    });

    if (!response.ok) throw new Error('Failed to delete mock interview');

    const result = await response.json();
    return result.data;
  },

  /**
   * Migrate mock interviews from localStorage to database
   * @param {array} interviews - Array of mock interviews from localStorage
   * @param {string} email - Creator email
   */
  async migrateMockInterviewsFromLocal(interviews, email) {
    if (!Array.isArray(interviews) || interviews.length === 0) {
      return [];
    }

    const created = [];
    for (const interview of interviews) {
      try {
        const result = await this.createMockInterview({
          ...interview,
          createdBy: email,
        });
        created.push(result);
      } catch (error) {
        console.error(`Failed to migrate interview ${interview.mockId}:`, error);
      }
    }

    return created;
  },
};
