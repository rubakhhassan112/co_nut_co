import { api } from '../utils/api';

export const getActivity = (params) => api.get('/activity/', params);
