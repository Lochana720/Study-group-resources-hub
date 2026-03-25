import axios from 'axios';

const API_URL = 'http://localhost:5000/api/skills-analysis';

// Get dashboard data
export const getDashboardData = async () => {
  try {
    const response = await axios.get(`${API_URL}/dashboard`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    throw error;
  }
};

// Get skills analysis
export const getSkillsAnalysis = async () => {
  try {
    const response = await axios.get(`${API_URL}/analysis`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching skills analysis:', error);
    throw error;
  }
};

// Get AI suggestions
export const getAISuggestions = async () => {
  try {
    const response = await axios.get(`${API_URL}/suggestions`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching suggestions:', error);
    throw error;
  }
};

// Get progress chart data
export const getProgressChartData = async (period = 'weekly') => {
  try {
    const response = await axios.get(`${API_URL}/progress-chart?period=${period}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching progress chart data:', error);
    throw error;
  }
};

// Get skills breakdown
export const getSkillsBreakdown = async () => {
  try {
    const response = await axios.get(`${API_URL}/skills-breakdown`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching skills breakdown:', error);
    throw error;
  }
};

export default {
  getDashboardData,
  getSkillsAnalysis,
  getAISuggestions,
  getProgressChartData,
  getSkillsBreakdown,
};
