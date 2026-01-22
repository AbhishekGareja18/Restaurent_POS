import axios from 'axios';

const api = axios.create({
  baseURL: 'https://resback.sampaarsh.cloud', // Corrected domain
});

// Add a request interceptor to include the token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add a response interceptor for basic error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    if (error.response && error.response.status === 401) {
      // Optional: redirect to login
    }
    return Promise.reject(error);
  }
);

export default api;
