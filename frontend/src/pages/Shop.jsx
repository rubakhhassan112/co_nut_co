import React, { useState, useMemo } from 'react';
import { Star, Search, SlidersHorizontal, ArrowUpDown } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useCatalog } from '../context/CatalogContext';

const Shop = ({ selectedCategory, setSelectedCategory, setSelectedProduct, setActiveView }) => {
  const { addToCart } = useCart();
  const { products, categories, bestSellerCategories, loading, error } = useCatalog();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('rating'); // rating, price-asc, price-desc
  const activeCategory = selectedCategory || 'all';

  // Best seller categories main list me nahi hain, is liye unhe bhi dropdown/title me shamil karte hain.
  const categoryOptions = useMemo(() => {
    const extras = bestSellerCategories.filter(
      (bc) => !categories.some((c) => c.id === bc.id)
    );
    return [...categories, ...extras];
  }, [categories]);

  // Filter & Sort Products
  const filteredProducts = useMemo(() => {
    let result = [...products];

    // Filter by Category
    if (activeCategory && activeCategory !== 'all') {
      result = result.filter(p => p.category === activeCategory);
    }

    // Filter by Search Query
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      result = result.filter(p => 
        p.name.toLowerCase().includes(q) || 
        p.description.toLowerCase().includes(q)
      );
    }

    // Sort Products
    if (sortBy === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'price-asc') {
      // Sort by the price of the first weight option (usually smallest/cheapest)
      result.sort((a, b) => a.weightOptions[0].price - b.weightOptions[0].price);
    } else if (sortBy === 'price-desc') {
      result.sort((a, b) => b.weightOptions[0].price - a.weightOptions[0].price);
    }

    return result;
  }, [products, activeCategory, searchQuery, sortBy]);

  const handleProductClick = (product) => {
    setSelectedProduct(product);
    setActiveView('product-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center text-slate-400">
        Loading products...
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center space-y-3">
        <p className="text-red-500 font-semibold">Could not load products.</p>
        <p className="text-slate-400 text-sm">{error}</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 min-h-screen">
      
      {/* Page Header */}
      <div className="border-b border-slate-100 pb-6">
        <h1 className="font-display font-extrabold text-3xl md:text-4xl text-warm-cream">
          {categoryOptions.find(c => c.id === activeCategory)?.name || 'Browse All Products'}
        </h1>
        <p className="text-slate-500 text-sm mt-2">
          Organic dry fruits directly from the valleys of Chitral. Clean, sun-dried, and packed with health.
        </p>
      </div>

      {/* Filters and Controls */}
      <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
        
        {/* Category Dropdown Selector */}
        <div className="w-full lg:w-72">
          <label htmlFor="category-select" className="sr-only">Select category</label>
          <select
            id="category-select"
            value={activeCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-forest-green text-warm-cream bg-[#faf8f5] cursor-pointer appearance-none"
          >
            {categoryOptions.map((c) => (
              <option key={c.id} value={c.id}>
                {c.emoji} {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Search & Sort */}
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          {/* Search Input */}
          <div className="relative flex-1 sm:w-64">
            <span className="absolute inset-y-0 left-3 flex items-center text-slate-400 pointer-events-none">
              <Search size={18} />
            </span>
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-forest-green text-warm-cream bg-[#faf8f5]"
            />
          </div>

          {/* Sort Select */}
          <div className="relative">
            <span className="absolute inset-y-0 left-3 flex items-center text-slate-400 pointer-events-none">
              <ArrowUpDown size={18} />
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="pl-10 pr-8 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-warm-cream text-warm-cream bg-[#faf8f5] cursor-pointer appearance-none"
            >
              <option value="rating">Sort: Top Rated</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

      </div>

      {/* Products Listing Grid */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredProducts.map((product) => {
            const defaultWeight = product.weightOptions[0].weight;
            const defaultPrice = product.weightOptions[0].price;

            return (
              <div
                key={product.id}
                className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col group relative"
              >
                {/* Badge */}
                {product.badge && (
                  <span className="absolute top-3 left-3 bg-honey-gold text-forest-green text-xs font-bold px-3 py-1 rounded-full z-10 shadow-sm">
                    {product.badge}
                  </span>
                )}

                {/* Product Image */}
                <div 
                  onClick={() => handleProductClick(product)}
                  className="relative aspect-square overflow-hidden bg-slate-50 cursor-pointer"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
                    <span className="bg-white text-forest-green text-xs font-bold px-4 py-2 rounded-full shadow">Quick View</span>
                  </div>
                </div>

                {/* Info */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center space-x-1 text-honey-gold">
                      <Star size={16} className="fill-current" />
                      <span className="text-xs font-bold text-slate-600">{product.rating}</span>
                      <span className="text-xs text-slate-400">({product.reviewsCount} reviews)</span>
                    </div>

                    <h3
                      onClick={() => handleProductClick(product)}
                      className="font-bold text-warm-cream bg-white transition-colors cursor-pointer text-base line-clamp-2 leading-tight"
                    >
                      {product.name}
                    </h3>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs text-slate-400">From ({defaultWeight})</span>
                      <span className="font-display font-extrabold text-xl text-warm-cream">Rs. {defaultPrice.toLocaleString()}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => handleProductClick(product)}
                        className="border border-forest-green text-warm-cream hover:bg-forest-green hover:text-white font-bold text-xs py-2.5 rounded-full transition-all duration-200 cursor-pointer"
                      >
                        Details
                      </button>
                      <button
                        onClick={() => addToCart(product, 1, defaultWeight)}
                        className="bg-forest-green hover:bg-forest-green text-warm-cream font-bold text-xs py-2.5 rounded-full transition-all duration-200 cursor-pointer"
                      >
                        Add to Cart
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-20 bg-white border border-slate-100 rounded-3xl space-y-4">
          <div className="text-5xl">🔍</div>
          <h3 className="font-bold text-xl text-forest-green">No products found</h3>
          <p className="text-slate-400 text-sm max-w-xs mx-auto">
            Try adjusting your search filters or clearing the search query to view other products.
          </p>
          <button
            onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }}
            className="bg-forest-green text-white font-bold px-6 py-2 rounded-full hover:bg-forest-green-light cursor-pointer text-sm"
          >
            Clear Filters
          </button>
        </div>
      )}

    </div>
  );
};

export default Shop;
