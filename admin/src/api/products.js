import { api } from '../utils/api';

export const getCategories = () => api.get('/categories/', { page_size: 100 });
export const createCategory = (payload) => api.post('/categories/', payload);
export const updateCategory = (slug, payload) => api.patch(`/categories/${slug}/`, payload);
export const deleteCategory = (slug) => api.delete(`/categories/${slug}/`);

export const getProducts = (params) => api.get('/products/', { page_size: 100, ...params });
export const getProduct = (slug) => api.get(`/products/${slug}/`);
export const createProduct = (payload) => api.post('/products/', payload);
export const updateProduct = (slug, payload) => api.patch(`/products/${slug}/`, payload);
export const deleteProduct = (slug) => api.delete(`/products/${slug}/`);
