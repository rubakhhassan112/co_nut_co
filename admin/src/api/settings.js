import { api } from '../utils/api';

export const getSiteSettings = () => api.get('/site-settings/');
export const updateSiteSettings = (payload) => api.patch('/site-settings/', payload);
