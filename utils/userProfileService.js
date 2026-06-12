/**
 * User Profile Service
 * Handles all user profile database operations
 */

export const userProfileService = {
  /**
   * Get all user profiles with optional filters
   */
  async getUserProfiles(options = {}) {
    try {
      const { userId, email, limit = 10, offset = 0 } = options;
      
      const params = new URLSearchParams();
      if (userId) params.append('userId', userId);
      if (email) params.append('email', email);
      params.append('limit', limit);
      params.append('offset', offset);

      const response = await fetch(`/api/user-profiles?${params.toString()}`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch profiles: ${response.statusText}`);
      }

      const result = await response.json();
      return result.data;
    } catch (error) {
      console.error('Error in getUserProfiles:', error);
      throw error;
    }
  },

  /**
   * Get profile by database ID
   */
  async getUserProfileById(id) {
    try {
      const response = await fetch(`/api/user-profiles/${id}`);
      
      if (!response.ok) {
        if (response.status === 404) return null;
        throw new Error(`Failed to fetch profile: ${response.statusText}`);
      }

      const result = await response.json();
      return result.data;
    } catch (error) {
      console.error('Error in getUserProfileById:', error);
      throw error;
    }
  },

  /**
   * Get profile by userId (Clerk user ID)
   */
  async getUserProfileByUserId(userId) {
    try {
      const profiles = await this.getUserProfiles({ userId });
      return profiles.length > 0 ? profiles[0] : null;
    } catch (error) {
      console.error('Error in getUserProfileByUserId:', error);
      throw error;
    }
  },

  /**
   * Get profile by email
   */
  async getUserProfileByEmail(email) {
    try {
      const profiles = await this.getUserProfiles({ email });
      return profiles.length > 0 ? profiles[0] : null;
    } catch (error) {
      console.error('Error in getUserProfileByEmail:', error);
      throw error;
    }
  },

  /**
   * Create new user profile
   */
  async createUserProfile(data) {
    try {
      const response = await fetch('/api/user-profiles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || `Failed to create profile: ${response.statusText}`);
      }

      const result = await response.json();
      return result.data;
    } catch (error) {
      console.error('Error in createUserProfile:', error);
      throw error;
    }
  },

  /**
   * Update user profile
   */
  async updateUserProfile(id, updates) {
    try {
      const response = await fetch(`/api/user-profiles/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || `Failed to update profile: ${response.statusText}`);
      }

      const result = await response.json();
      return result.data;
    } catch (error) {
      console.error('Error in updateUserProfile:', error);
      throw error;
    }
  },

  /**
   * Delete user profile
   */
  async deleteUserProfile(id) {
    try {
      const response = await fetch(`/api/user-profiles/${id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || `Failed to delete profile: ${response.statusText}`);
      }

      return true;
    } catch (error) {
      console.error('Error in deleteUserProfile:', error);
      throw error;
    }
  },

  /**
   * Migrate user profiles from localStorage to database
   */
  async migrateUserProfilesFromLocal(profiles, userId) {
    try {
      if (!Array.isArray(profiles)) {
        profiles = Object.values(profiles || {});
      }

      const migrated = [];
      
      for (const profile of profiles) {
        if (!profile.userId || !profile.email) continue;

        try {
          // Check if already exists
          const existing = await this.getUserProfileByUserId(profile.userId);
          if (!existing) {
            const created = await this.createUserProfile(profile);
            migrated.push(created);
          }
        } catch (error) {
          console.warn('Could not migrate profile:', profile.userId, error);
        }
      }

      return migrated;
    } catch (error) {
      console.error('Error in migrateUserProfilesFromLocal:', error);
      throw error;
    }
  }
};

export default userProfileService;
