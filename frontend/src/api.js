import axios from 'axios';

// The API Gateway routes all requests to their respective microservices
const api = axios.create({
  baseURL: 'http://localhost:8080',
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
