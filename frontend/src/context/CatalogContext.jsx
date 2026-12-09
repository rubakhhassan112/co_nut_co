import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { fetchCategories, fetchProducts } from '../api/products';
import { fetchFaqs, fetchSiteSettings, fetchTestimonials } from '../api/content';
import { DEFAULT_SETTINGS } from '../utils/siteSettings';

const CatalogContext = createContext();

export const useCatalog = () => {
  const context = useContext(CatalogContext);
  if (!context) {
    throw new Error('useCatalog must be used within a CatalogProvider');
  }
  return context;
};

// "All Products" is a client-side-only pseudo-category, not real inventory data.
const ALL_CATEGORY = { id: 'all', name: 'All Products', image: '/mixed nut.png' };

// Best Sellers dropdown grouping is presentation/navigation config, not inventory -
// it just needs to reference real category slugs seeded on the backend.
export const bestSellerCategories = [
  { id: 'almonds', name: 'Premium Almonds' },
  { id: 'home-made', name: 'Home Made Mixes' },
];

export const CatalogProvider = ({ children }) => {
  const [categories, setCategories] = useState([ALL_CATEGORY]);
  const [products, setProducts] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadCatalog = async () => {
    setLoading(true);
    setError(null);
    try {
      const [cats, prods, testis, faqList, siteSettings] = await Promise.all([
        fetchCategories(),
        fetchProducts(),
        fetchTestimonials(),
        fetchFaqs(),
        fetchSiteSettings().catch(() => DEFAULT_SETTINGS),
      ]);
      setCategories([ALL_CATEGORY, ...cats]);
      setProducts(prods);
      setTestimonials(testis);
      setFaqs(faqList);
      setSettings(siteSettings);
    } catch (err) {
      setError(err.message || 'Failed to load storefront data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCatalog();
  }, []);

  const value = useMemo(
    () => ({
      categories,
      products,
      testimonials,
      faqs,
      settings,
      bestSellerCategories,
      loading,
      error,
      refetch: loadCatalog,
    }),
    [categories, products, testimonials, faqs, settings, loading, error]
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
};
