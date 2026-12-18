import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Extracts a human-readable error message from an Axios error response.
 * Handles plain-text Spring Boot ResponseEntity bodies, standard JSON error payloads,
 * and network connectivity failures.
 */
export function extractErrorMessage(error, fallback = 'An unexpected error occurred') {
  if (!error) return fallback;

  const data = error.response?.data;
  if (typeof data === 'string' && data.trim()) {
    return data.trim();
  }

  if (data && typeof data === 'object') {
    if (typeof data.message === 'string' && data.message.trim()) {
      return data.message.trim();
    }
    if (typeof data.detail === 'string' && data.detail.trim()) {
      return data.detail.trim();
    }
    if (typeof data.error === 'string' && data.error.trim()) {
      return data.status ? `${data.error} (${data.status})` : data.error;
    }
  }

  if (error.code === 'ERR_NETWORK') {
    return 'Cannot connect to the backend API at http://localhost:8080/api. Ensure the Spring Boot server is running.';
  }

  return error.message || fallback;
}

export default api;
