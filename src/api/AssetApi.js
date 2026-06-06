import axiosInstance from './AxiosInstance';

export const getAssetsApi  = (params) => axiosInstance.get('/assets', { params });

// Admin
export const getAdminAssetsApi  = (params) => axiosInstance.get('/admin/assets', { params });
export const getMetricsApi      = ()        => axiosInstance.get('/admin/metrics');
export const createAssetApi     = (data)    => axiosInstance.post('/admin/assets', data);
export const updateAssetApi     = (id, data)=> axiosInstance.put(`/admin/assets/${id}`, data);
export const deleteAssetApi     = (id)      => axiosInstance.delete(`/admin/assets/${id}`);