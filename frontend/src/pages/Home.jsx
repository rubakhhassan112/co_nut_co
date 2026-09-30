import React, { useState } from 'react';
import { Star, MessageCircle, ArrowRight, Shield, Award, Droplets, CheckCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useCatalog } from '../context/CatalogContext';

const Home = ({ setActiveView, setSelectedCategory, setSelectedProduct }) => {
  const { addToCart } = useCart();
  const { products, categories, testimonials, faqs, loading, error } = useCatalog();
  const [openFaqIndex, setOpenFaqIndex] = useState(null);

  const featuredProducts = products.filter((product) => product.isPremium).slice(0, 4);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center text-slate-400">
        Loading storefront...
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center space-y-3">
        <p className="text-red-500 font-semibold">Could not load the storefront.</p>
        <p className="text-slate-400 text-sm">{error}</p>
      </div>
    );
  }

  const handleCategorySelect = (categoryId) => {
    setSelectedCategory(categoryId);
    setActiveView('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleProductSelect = (product) => {
    setSelectedProduct(product);
    setActiveView('product-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleFaq = (index) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  return (
    <div className="space-y-16 pb-16">
      
      {/* 1. Hero Section - updated to two-column banner with image */}
      <section className="relative page-bg text-warm-cream py-12 md:py-20 px-4 overflow-hidden">
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            {/* Left: Text */}
            <div className="space-y-8 md:pr-8 text-left">
              <h1 className="font-family font-extrabold text-10xl sm:text-4xl md:text-4xl lg:text-6xl tracking-tight leading-normal text-brown-dark">
                PAKISTANI
                 <p>DRY FRUITS</p>
                </h1>
                <div className="inline-flex items-center space-x-2 bg-forest-green-dark/60 border border-forest-green-light px-4 py-1.5 rounded-full text-xs md:text-sm font-semibold tracking-wide text-warm-cream">
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-honey-gold opacity-10"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-warm-cream"></span>
                </span>
                <span>Pure · Natural · Premium Quality</span>
              </div>
                

              <p className="text-base md:text-lg text-warm-cream/90 max-w-xl font-light">
                Handpicked goodness from Pakistan's finest orchards and farms. Nourishing your life, naturally.
              </p>

              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mt-2">
                <button
                  onClick={() => handleCategorySelect('all')}
                  className="inline-flex items-center bg-warm-cream hover:bg-warm-cream text-forest-green font-bold px-6 py-3 rounded-full shadow-lg transition-transform transform hover:-translate-y-0.5"
                >
                  <span>Shop Now</span>
                  <ArrowRight size={16} className="ml-2" />
                </button>

                
              </div>

            </div>

            {/* Right: Image  */}
            <div className="relative flex justify-center md:justify-end">
              <div className="w-full max-w-25xl page-bg">
                <img
                  src="/image-8.png"
                  alt="Bowl of Pakistani dry fruits"
                  loading="eager"
                  className="hero-blend-img w-full h-full"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Categories Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-2 mb-10">
          <h2 className="font-display font-bold text-3xl md:text-4xl text-warm-cream"> ✦ Shop by Category ✦ </h2>
          <p className="text-slate-500 max-w-md mx-auto text-sm">Select a category to view our freshly sourced selection.</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
          {categories.map((category) => (
            <div
              key={category.id}
              onClick={() => handleCategorySelect(category.id)}
              className={`relative aspect-square rounded-full overflow-hidden cursor-pointer shadow-sm hover:shadow-lg transition-all duration-300 group transform hover:-translate-y-1 ${category.id === 'all'
                ? 'ring-2 ring-warm-cream/60'
                : 'ring-1 ring-white/30'
              }`}
            >
              {/* Poora circle bharti hui category image */}
              <img
                src={category.image}
                alt={category.name}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
              />

              {/* Naam parhne ke liye halka dark overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-black/10 group-hover:from-black/75 transition-colors duration-300" />

              <div className="absolute inset-0 flex items-end justify-center pb-5 px-3">
                <h3 className="font-bold text-base tracking-normal text-white text-center drop-shadow-md leading-tight">
                  {category.name}
                </h3>
              </div>
            </div>
          ))}
        </div>
      </section>


      {/* 3. Featured Products */}
      {featuredProducts.length > 0 && (
      <section className="max-w 3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row justify-between items-end mb-10 gap-4">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-warm-cream-dark">Handpicked Bestsellers — Loved by Thousands</span>
            <h2 className="font-display font-bold text-3xl md:text-4xl text-warm-cream-light">Our Premium Picks</h2>
          </div>
          <button
            onClick={() => handleCategorySelect('Shop Products')}
            className="text-forest-green-light hover:text-warm-cream-dark font-bold text-sm flex items-center space-x-2 cursor-pointer group"
          >
            <span>View
            </span>
            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredProducts.map((product) => {
            const defaultWeight = product.weightOptions[0].weight;
            const defaultPrice = product.weightOptions[0].price;

            return (
              <div
                key={product.id}
                className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col group relative"
              >
                {/* Badge */}
                {product.badge && (
                  <span className="absolute top-3 left-3 bg-teal-accent text-white text-xs font-bold px-3 py-1 rounded-full z-10 shadow-sm">
                    {product.badge}
                  </span>
                )}

                {/* Product Image */}
                <div 
                  onClick={() => handleProductSelect(product)}
                  className="relative aspect-square overflow-hidden bg-slate-50 cursor-pointer"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
                    <span className="bg-warm-cream text-forest-green text-xs font-bold px-4 py-2 rounded-full shadow">View</span>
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
                      onClick={() => handleProductSelect(product)}
                      className="font-bold text-warm-cream bg-white transition-colors cursor-pointer text-base line-clamp-2 leading-tight"
                    >
                      {product.name}
                    </h3>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs text-slate-400">From ({defaultWeight})</span>
                      <span className="font-display font-extrabold text-xl text-warm-cream-dark">Rs. {defaultPrice.toLocaleString()}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => handleProductSelect(product)}
                        className="border border-forest-green text-warm-cream-light hover:bg-warm-cream hover:text-white font-bold text-xs py-2.5 rounded-full transition-all duration-200 cursor-pointer"
                      >
                        View Details
                      </button>
                      <button
                        onClick={() => addToCart(product, 1, defaultWeight)}
                        className="bg-warm-cream hover:bg-forest-green-light text-white font-bold text-xs py-2.5 rounded-full transition-all duration-200 cursor-pointer"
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
      </section>
      )}



      {/* 5. Customer Testimonials */}
      <section className="max-w-10xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-2 mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-black">Reviews</span>
          <h2 className="font-display font-bold text-3xl md:text-4xl text-black">What Our Customers Say</h2>
          <p className="text-slate-500 max-w-md mx-auto text-sm">Read stories from families who trust co nut@co for their health.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {testimonials.map((t, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-shadow duration-300 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex text-honey-gold">
                  {[...Array(t.rating)].map((_, i) => (
                    <Star key={i} size={16} className="fill-current" />
                  ))}
                </div>
                <p className="text-slate-600 text-sm leading-relaxed italic">"{t.text}"</p>
              </div>
              <div className="pt-2 border-t border-slate-50 flex justify-between items-center text-xs">
                <span className="font-bold text-slate-800">{t.name}</span>
                <span className="text-slate-400">{t.location}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Accordion FAQs Section */}
      <section id="faqs" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-5 mb-10">
          <h2 className="font-display font-bold text-3xl md:text-4xl text-warm-cream">Frequently Asked Questions</h2>
          <p className="text-slate-500 text-sm">Find answers regarding bulk orders, shipping times, and item qualities.</p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="bg-white border border-slate-100 rounded-xl overflow-hidden shadow-sm"
            >
              <button
                onClick={() => toggleFaq(idx)}
                className="w-full text-left p-5 font-bold text-slate-800 hover:text-warm-cream flex justify-between items-center transition-colors cursor-pointer"
              >
                <span>{faq.q}</span>
                {openFaqIndex === idx ? (
                  <ChevronUp size={20} className="text-honey-gold shrink-0" />
                ) : (
                  <ChevronDown size={20} className="text-slate-400 shrink-0" />
                )}
              </button>
              {openFaqIndex === idx && (
                <div className="px-5 pb-5 pt-1 text-slate-600 text-sm leading-relaxed border-t border-slate-50 animate-fade-in">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 7. Contact Support CTA */}
      <section id="contact" className="max-w-10xl mx-auto px-4 sm:px-10 lg:px-8">
        <div className="bg-forest-green rounded-3xl text-warm-cream py-20 px-10 md:p-16 relative overflow-hidden shadow-0 text-center space-y-15 max-h-10xl mx-auto">
          
          <div className="absolute inset-0 opacity-5 bg-[radial-gradient(circle_at_bottom,_var(--tw-gradient-stops))] from-white to-transparent"></div>
          
          <h2 className="font-display font-extrabold text-3xl md:text-4xl text-warm-cream-light">Need Wholesale Rates or Bulk Queries?</h2>
          <p className="text-warm-cream/90 max-w-2xl mx-auto text-sm md:text-base">
            We provide wholesale supplies to shops, bakeries, corporate gifting partners, and families at special bulk discount rates across Pakistan.
          </p>

          <div className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-4 relative z-10">
            <a
              href="tel:+923009501556"
              className="w-full sm:w-auto bg-forest-green hover:bg-warm-cream-light text-warm-cream font-bold px-8 py-4 rounded-full shadow-lg transform hover:-translate-y-0.5 transition-all flex items-center justify-center space-x-2"
            >
              <span>Call 0300 9501556</span>
            </a>
            <a
              href="https://wa.me/923009501556?text=Hi%20co%20nut@co,%20I'm%20interested%20in%20wholesale%20rates."
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto bg-[#25D366] hover:bg-[#20ba5a] text-white font-bold px-8 py-4 rounded-full shadow-lg transform hover:-translate-y-0.5 transition-all flex items-center justify-center space-x-2"
            >
              <MessageCircle size={20} className="fill-current" />
              <span>WhatsApp Message</span>
            </a>
          </div>

        </div>
      </section>

    </div>
  );
};

export default Home;
