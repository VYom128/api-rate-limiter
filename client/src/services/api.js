import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5050';

export const adminApi = axios.create({
  baseURL: `${API_URL}/api/admin`,
});

export const testApi = axios.create({
  baseURL: API_URL,
});

export const getMetrics = async () => {
  const response = await adminApi.get('/metrics');
  return response.data;
};

export const getPolicies = async () => {
  const response = await adminApi.get('/policies');
  return response.data;
};

export const createPolicy = async (policy) => {
  const response = await adminApi.post('/policies', policy);
  return response.data;
};

export const updatePolicy = async (id, policy) => {
  const response = await adminApi.put(`/policies/${id}`, policy);
  return response.data;
};

export const deletePolicy = async (id) => {
  const response = await adminApi.delete(`/policies/${id}`);
  return response.data;
};

export const generateApiKey = async (data) => {
  const response = await adminApi.post('/keys', data);
  return response.data;
};
