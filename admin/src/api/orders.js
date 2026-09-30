import { api } from '../utils/api';

export const getOrders = (params) => api.get('/orders/', { page_size: 100, ...params });
export const getOrder = (id) => api.get(`/orders/${id}/`);
export const updateOrderStatus = (id, payload) => api.patch(`/orders/${id}/status/`, payload);
