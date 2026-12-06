import api from './api';
export const loginApi = (d) => api.post('/auth/login', d).then((r) => r.data);
export const registerApi = (d) => api.post('/auth/register', d).then((r) => r.data);
export const meApi = () => api.get('/auth/me').then((r) => r.data);
