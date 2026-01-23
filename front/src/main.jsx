import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import axios from 'axios'

// Configure axios based on environment
// In production, use Render backend URL
// In development, keep localhost
const API_BASE_URL = import.meta.env.PROD
  ? 'https://complaint-e50e.onrender.com/api'  // Updated production URL
  : 'http://localhost:5000/api';               // Local development remains the same

axios.defaults.baseURL = API_BASE_URL;
axios.defaults.headers.common['Content-Type'] = 'application/json';

console.log('🌍 Environment:', import.meta.env.MODE);
console.log('🔗 API Base URL:', API_BASE_URL);

// Axios request interceptor
axios.interceptors.request.use(
  config => {
    console.log('📤 Request:', config.method?.toUpperCase(), config.url);
    return config;
  },
  error => {
    console.error('❌ Request Error:', error);
    return Promise.reject(error);
  }
);

// Axios response interceptor
axios.interceptors.response.use(
  response => {
    console.log('📥 Response:', response.status, response.config.url);
    return response;
  },
  error => {
    console.error('❌ Response Error:', {
      status: error.response?.status,
      url: error.config?.url,
      message: error.response?.data?.message || error.message
    });
    return Promise.reject(error);
  }
);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
