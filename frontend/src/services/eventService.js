import apiClient from './apiClient';

export const eventService = {
  /**
   * Get full event timeline
   */
  getTimeline: async () => {
    try {
      return await apiClient.get('/events/timeline');
    } catch (error) {
      console.error('Error fetching timeline:', error);
      throw error;
    }
  },

  /**
   * Get all goals
   */
  getGoals: async () => {
    try {
      return await apiClient.get('/events/goals');
    } catch (error) {
      console.error('Error fetching goals:', error);
      throw error;
    }
  },

  /**
   * Get all cards
   */
  getCards: async () => {
    try {
      return await apiClient.get('/events/cards');
    } catch (error) {
      console.error('Error fetching cards:', error);
      throw error;
    }
  },

  /**
   * Get key moments
   */
  getKeyMoments: async () => {
    try {
      return await apiClient.get('/events/key-moments');
    } catch (error) {
      console.error('Error fetching key moments:', error);
      throw error;
    }
  },
};
