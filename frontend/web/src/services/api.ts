import axios from 'axios';

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? 'http://localhost:5000' : '/api');

export const xperioApi = {
  getFood: async (city: string, distance: number = 5) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/food/${city}?distance=${distance}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching food data:', error);
      throw error;
    }
  },
  getCulture: async (city: string) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/culture/${city}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching culture data:', error);
      throw error;
    }
  },
  getStreetFood: async (city: string, distance: number = 5) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/street-food/${city}?distance=${distance}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching street food data:', error);
      throw error;
    }
  },
  getVideos: async (city: string) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/videos/${city}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching video data:', error);
      throw error;
    }
  },
  getReels: async (city: string) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/reels/${city}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching reels data:', error);
      throw error;
    }
  },
  translate: async (text: string, targetLanguage: string, sourceLanguage: string = 'auto') => {
    try {
      const response = await axios.post(`${API_BASE_URL}/translate`, {
        text,
        target_language: targetLanguage,
        source_language: sourceLanguage
      });
      return response.data;
    } catch (error) {
      console.error('Error translating text:', error);
      throw error;
    }
  },
  searchFlights: async (from: string, to: string, date: string) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/flights/search`, {
        params: { from, to, date }
      });
      return response.data;
    } catch (error) {
      console.error('Error searching flights:', error);
      throw error;
    }
  },
  searchHotels: async (city: string) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/hotels/search`, {
        params: { city }
      });
      return response.data;
    } catch (error) {
      console.error('Error searching hotels:', error);
      throw error;
    }
  },
  searchExperiences: async (city: string) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/experiences/search`, {
        params: { city }
      });
      return response.data;
    } catch (error) {
      console.error('Error searching experiences:', error);
      throw error;
    }
  },
  createBooking: async (bookingDetails: Record<string, unknown>) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/bookings/create`, bookingDetails);
      return response.data;
    } catch (error) {
      console.error('Error creating booking:', error);
      throw error;
    }
  }
};
