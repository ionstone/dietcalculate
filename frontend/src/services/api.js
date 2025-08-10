import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// API methods
export const nutritionAPI = {
  // Search for foods
  searchFoods: async (query, limit = 10) => {
    const response = await api.get('/search-foods', {
      params: { q: query, limit }
    });
    return response.data;
  },

  // Add food entry
  addFood: async (foodData) => {
    const response = await api.post('/add-food', foodData);
    return response.data;
  },

  // Get daily summary
  getDailySummary: async (date) => {
    const response = await api.get('/daily-summary', {
      params: { date }
    });
    return response.data;
  },

  // Delete food entry
  deleteEntry: async (entryId) => {
    const response = await api.delete(`/delete-entry/${entryId}`);
    return response.data;
  },

  // Get meal breakdown
  getMealBreakdown: async (date) => {
    const response = await api.get('/meal-breakdown', {
      params: { date }
    });
    return response.data;
  },

  // Health check
  healthCheck: async () => {
    const response = await api.get('/health');
    return response.data;
  },
};

export default api;