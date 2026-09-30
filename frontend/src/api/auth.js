import { api, tokenStorage } from '../utils/api';

export async function login(username, password) {
  const data = await api.post('/auth/login/', { username, password });
  tokenStorage.setTokens({ access: data.access, refresh: data.refresh });
  return data.user;
}

export async function register({ username, email, password, firstName, lastName, phone }) {
  return api.post('/auth/register/', {
    username,
    email,
    password,
    first_name: firstName,
    last_name: lastName,
    phone,
  });
}

export async function fetchMe() {
  return api.get('/auth/me/', { auth: true });
}

export function logout() {
  tokenStorage.clear();
}
