// Maps API (snake_case) responses into the shapes the existing UI
// components already expect (camelCase), so pages/components barely change.

export function normalizeCategory(apiCategory) {
  return {
    id: apiCategory.slug,
    name: apiCategory.name,
    image: apiCategory.image,
    displayOrder: apiCategory.display_order,
  };
}

export function normalizeWeightOption(apiOption) {
  return {
    id: apiOption.id, // weight_option_id - needed when placing an order
    weight: apiOption.weight,
    price: parseFloat(apiOption.price),
    stockQuantity: apiOption.stock_quantity,
  };
}

export function normalizeProduct(apiProduct) {
  const categorySlug =
    typeof apiProduct.category === 'string' ? apiProduct.category : apiProduct.category?.slug;

  return {
    id: apiProduct.id,
    slug: apiProduct.slug,
    name: apiProduct.name,
    category: categorySlug,
    description: apiProduct.description,
    benefits: apiProduct.benefits,
    image: apiProduct.image,
    rating: parseFloat(apiProduct.rating) || 0,
    reviewsCount: apiProduct.reviews_count,
    badge: apiProduct.badge,
    isActive: apiProduct.is_active,
    isPremium: apiProduct.is_premium,
    weightOptions: (apiProduct.weight_options || []).map(normalizeWeightOption),
    totalStock: apiProduct.total_stock,
  };
}

export function normalizeTestimonial(apiTestimonial) {
  return {
    id: apiTestimonial.id,
    name: apiTestimonial.name,
    location: apiTestimonial.location,
    text: apiTestimonial.text,
    rating: apiTestimonial.rating,
  };
}

export function normalizeFaq(apiFaq) {
  return {
    id: apiFaq.id,
    q: apiFaq.question,
    a: apiFaq.answer,
  };
}
