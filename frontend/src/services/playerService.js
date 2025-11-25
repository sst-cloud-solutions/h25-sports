import apiClient from './apiClient';

export const playerService = {
  /**
   * Get all players with stats
   */
  getPlayers: async () => {
    try {
      return await apiClient.get('/players/list');
    } catch (error) {
      console.error('Error fetching players:', error);
      throw error;
    }
  },

  /**
   * Get specific player details
   */
  getPlayerById: async (playerId) => {
    try {
      return await apiClient.get(`/players/${playerId}`);
    } catch (error) {
      console.error(`Error fetching player ${playerId}:`, error);
      throw error;
    }
  },

  /**
   * Get players by team
   */
  getPlayersByTeam: async (teamName) => {
    try {
      return await apiClient.get(`/players/team/${teamName}`);
    } catch (error) {
      console.error(`Error fetching players for team ${teamName}:`, error);
      throw error;
    }
  },
};
