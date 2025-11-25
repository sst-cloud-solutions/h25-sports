import apiClient from './apiClient';

export const statsService = {
  /**
   * Get overall match statistics
   */
  getOverallStats: async () => {
    try {
      return await apiClient.get('/stats/overall');
    } catch (error) {
      console.error('Error fetching overall stats:', error);
      throw error;
    }
  },

  /**
   * Get team comparison
   */
  getComparison: async () => {
    try {
      return await apiClient.get('/stats/comparison');
    } catch (error) {
      console.error('Error fetching comparison:', error);
      throw error;
    }
  },
};
