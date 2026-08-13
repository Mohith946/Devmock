import axios from 'axios';
import { auth } from '../firebase';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const client = axios.create({ baseURL: `${API_URL}/api` });

/**
 * Attach a fresh Firebase ID token to every outgoing request.
 * getIdToken() serves a cached token and silently refreshes it when it is
 * close to expiring, so the backend never sees a stale one.
 */
client.interceptors.request.use(async (config) => {
  const user = auth.currentUser;
  if (user) {
    config.headers.Authorization = `Bearer ${await user.getIdToken()}`;
  }
  return config;
});

/** Unwrap the backend's { error } shape into a plain Error message. */
client.interceptors.response.use(
  (res) => res,
  (err) => {
    const message =
      err.response?.data?.error || err.message || 'Something went wrong talking to the server';
    return Promise.reject(new Error(message));
  }
);

export const endpointsApi = {
  list: () => client.get('/endpoints').then((r) => r.data),
  create: (data) => client.post('/endpoints', data).then((r) => r.data),
  update: (id, data) => client.put(`/endpoints/${id}`, data).then((r) => r.data),
  remove: (id) => client.delete(`/endpoints/${id}`),
};

export default client;
