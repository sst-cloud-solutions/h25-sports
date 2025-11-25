import apiClient from './apiClient';

export const matchService = {
  /**
   * Get full match information
   */
  getMatchInfo: async () => {
    try {
      return await apiClient.get('/match/info');
    } catch (error) {
      console.error('Error fetching match info:', error);
      throw error;
    }
  },

  /**
   * Get match statistics
   */
  getMatchStats: async () => {
    try {
      return await apiClient.get('/match/stats');
    } catch (error) {
      console.error('Error fetching match stats:', error);
      throw error;
    }
  },

  /**
   * Get current match minute
   */
  getMatchMinute: async () => {
    try {
      return await apiClient.get('/match/minute');
    } catch (error) {
      console.error('Error fetching match minute:', error);
      throw error;
    }
  },
};
