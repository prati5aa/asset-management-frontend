import axiosInstance from './AxiosInstance';

export const registerApi  = (data) => axiosInstance.post('/auth/register', data);
export const loginApi     = (data) => axiosInstance.post('/auth/login', data);
export const logoutApi    = ()     => axiosInstance.post('/auth/logout');
export const getMeApi     = ()     => axiosInstance.get('/auth/me');
export const updateMeApi  = (data) => axiosInstance.put('/auth/me', data);