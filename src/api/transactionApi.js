import axiosInstance from './AxiosInstance';

export const checkoutAssetApi        = (assetId)                  => axiosInstance.post('/transactions/checkout', { assetId });
export const returnAssetApi          = (transactionId, condition_rating) => axiosInstance.put(`/transactions/return/${transactionId}`, { condition_rating });
export const getMyActiveApi          = ()                          => axiosInstance.get('/transactions/active');
export const getMyHistoryApi         = ()                          => axiosInstance.get('/transactions/history');
export const getAllTransactionsApi   = (params)                    => axiosInstance.get('/transactions/admin/all', { params });