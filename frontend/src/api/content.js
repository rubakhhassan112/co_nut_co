import { api } from '../utils/api';
import { normalizeFaq, normalizeTestimonial } from '../utils/normalize';
import { normalizeSiteSettings } from '../utils/siteSettings';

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

export async function fetchSiteSettings() {
  return normalizeSiteSettings(await api.get('/site-settings/'));
}
