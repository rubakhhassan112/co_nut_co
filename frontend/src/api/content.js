import { api } from '../utils/api';
import { normalizeFaq, normalizeTestimonial } from '../utils/normalize';

export async function fetchTestimonials() {
  const data = await api.get('/testimonials/', { page_size: 50 });
  const results = data.results ?? data;
  return results.map(normalizeTestimonial);
}

export async function fetchFaqs() {
  const data = await api.get('/faqs/', { page_size: 50 });
  const results = data.results ?? data;
  return results.map(normalizeFaq);
}
