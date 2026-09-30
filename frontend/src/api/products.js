import { api } from '../utils/api';
import { normalizeCategory, normalizeProduct } from '../utils/normalize';

export async function fetchCategories() {
  const data = await api.get('/categories/', { page_size: 100 });
  const results = data.results ?? data;
  return results.map(normalizeCategory);
}

export async function fetchProducts() {
  const data = await api.get('/products/', { page_size: 100 });
  const results = data.results ?? data;
  return results.map(normalizeProduct);
}

export async function fetchProductBySlug(slug) {
  const data = await api.get(`/products/${slug}/`);
  return normalizeProduct(data);
}
