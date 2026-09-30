import React, { useState, useEffect } from 'react';
import { Star, ArrowLeft, Plus, Minus, MessageCircle, Truck, RefreshCw, ShieldCheck } from 'lucide-react';
import { useCart } from '../context/CartContext';

const ProductDetail = ({ product, setActiveView, setSelectedCategory }) => {
  const { addToCart } = useCart();
  
  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-forest">No product selected</h2>
        <button 
          onClick={() => setActiveView('shop')}
          className="bg-forest-green text-white font-bold px-6 py-2 rounded-full cursor-pointer"
        >
          Back to Shop
        </button>
      </div>
    );
  }

  const [selectedWeight, setSelectedWeight] = useState(product.weightOptions[0].weight);
  const [quantity, setQuantity] = useState(1);
  const [price, setPrice] = useState(product.weightOptions[0].price);

  useEffect(() => {
    // Update price when selected weight changes
    const option = product.weightOptions.find(opt => opt.weight === selectedWeight);
    if (option) {
      setPrice(option.price);
    }
  }, [selectedWeight, product]);

  const handleWeightChange = (weight) => {
    setSelectedWeight(weight);
  };

  const incrementQty = () => setQuantity(prev => prev + 1);
  const decrementQty = () => setQuantity(prev => (prev > 1 ? prev - 1 : 1));

  const handleAddToCart = () => {
    addToCart(product, quantity, selectedWeight);
    // Visual indicator: show alert or open cart
    alert(`Added ${quantity} x ${product.name} (${selectedWeight}) to your cart!`);
  };

  const handleWhatsAppOrder = () => {
    const text = encodeURIComponent(
      `Hi co nut@co! I would like to order:\n\n` +
      `- Product: ${product.name}\n` +
      `- Weight: ${selectedWeight}\n` +
      `- Quantity: ${quantity}\n` +
      `- Total Price: Rs. ${(price * quantity).toLocaleString()}\n\n` +
      `Please confirm availability.`
    );
    window.open(`https://wa.me/923009501556?text=${text}`, '_blank');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 min-h-screen">
      
      {/* Back link */}
      <button
        onClick={() => setActiveView('shop')}
        className="flex items-center space-x-1.5 text-slate-500 hover:text-warm-cream font-bold text-sm cursor-pointer group"
      >
        <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
        <span>Back to Shop</span>
      </button>

      {/* Main product box */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 md:p-10 shadow-sm grid grid-cols-1 lg:grid-cols-2 gap-10">
        
        {/* Left Column: Image */}
        <div className="relative rounded-2xl overflow-hidden aspect-square bg-slate-50 border border-slate-100">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover"
          />
          {product.badge && (
            <span className="absolute top-4 left-4 bg-honey-gold text-forest-green text-xs font-bold px-3 py-1 rounded-full shadow">
              {product.badge}
            </span>
          )}
        </div>

        {/* Right Column: Content */}
        <div className="space-y-6 flex flex-col justify-between">
          
          <div className="space-y-4">
            
            {/* Rating */}
            <div className="flex items-center space-x-1 text-honey-gold">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={18} className={i < Math.floor(product.rating) ? "fill-current" : ""} />
              ))}
              <span className="text-sm font-bold text-slate-600 ml-2">{product.rating}</span>
              <span className="text-sm text-slate-400">({product.reviewsCount} verified customer reviews)</span>
            </div>

            {/* Title */}
            <h1 className="font-display font-black text-2xl md:text-3xl text-warm-cream bg-white leading-tight inline-block px-3 py-1.5 -mx-3 rounded-xl transition-colors duration-200">
              {product.name}
            </h1>

            {/* Price */}
            <div className="flex items-baseline space-x-2">
              <span className="text-sm text-slate-400">Price ({selectedWeight}):</span>
              <span className="font-display font-black text-3xl text-forest-green-light px-3 py-1 rounded-xl hover:bg-forest-green hover:text-warm-cream transition-colors duration-200 cursor-pointer">
                Rs. {(price * quantity).toLocaleString()}
              </span>
            </div>

            {/* Weight Picker */}
            <div className="space-y-2.5">
              <span className="text-xs font-bold text-slate-600 block uppercase tracking-wider">Select Weight / Package:</span>
              <div className="flex flex-wrap gap-2.5">
                {product.weightOptions.map((opt) => (
                  <button
                    key={opt.weight}
                    onClick={() => handleWeightChange(opt.weight)}
                    className={`px-5 py-2.5 rounded-xl text-sm font-bold border transition-all duration-200 cursor-pointer ${
                      selectedWeight === opt.weight
                        ? 'bg-forest-green border-forest-green text-warm-cream shadow-sm'
                        : 'bg-[#faf8f5] border-slate-200 text-slate-600 hover:bg-forest-green hover:border-forest-green hover:text-warm-cream'
                    }`}
                  >
                    {opt.weight} - Rs. {opt.price.toLocaleString()}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity Selector */}
            <div className="space-y-2.5">
              <span className="text-xs font-bold text-slate-600 block uppercase tracking-wider">Select Quantity:</span>
              <div className="flex items-center space-x-3">
                <div className="flex items-center border border-slate-200 rounded-xl bg-[#faf8f5]">
                  <button
                    onClick={decrementQty}
                    className="p-3 text-slate-500 hover:text-forest-green cursor-pointer"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="px-4 py-2 font-bold text-slate-800 text-sm w-12 text-center">
                    {quantity}
                  </span>
                  <button
                    onClick={incrementQty}
                    className="p-3 text-slate-500 hover:text-forest-green cursor-pointer"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>
            </div>

            {/* Actions Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-4">
              <button
                onClick={handleAddToCart}
                className="bg-forest-green text-warm-cream hover:bg-forest-green hover:text-warm-cream font-bold py-4 px-6 rounded-full shadow hover:shadow-md transform hover:-translate-y-0.5 transition-all duration-200 cursor-pointer flex items-center justify-center space-x-2"
              >
                <span>Add to Shopping Cart</span>
              </button>
              <button
                onClick={handleWhatsAppOrder}
                className="bg-[#25D366] hover:bg-[#20ba5a] text-white font-bold py-4 px-6 rounded-full shadow hover:shadow-md transform hover:-translate-y-0.5 transition-all duration-200 cursor-pointer flex items-center justify-center space-x-2"
              >
                <MessageCircle size={20} className="fill-current shrink-0" />
                <span>Order via WhatsApp</span>
              </button>
            </div>

          </div>

          {/* Sourcing/Description & Benefits Accordion */}
          <div className="space-y-4 pt-6 border-t border-slate-100 text-sm leading-relaxed text-slate-600">
            <div>
              <h3 className="font-bold text-slate-800 text-base mb-1.5">Description</h3>
              <p>{product.description}</p>
            </div>
            {product.benefits && (
              <div>
                <h3 className="font-bold text-slate-800 text-base mb-1.5">Health Benefits</h3>
                <p className="text-forest-green font-medium italic mb-2">Why you should add this to your daily diet:</p>
                <p>{product.benefits}</p>
              </div>
            )}
            
            {/* Quick Sourcing Badges */}
            <div className="grid grid-cols-3 gap-2.5 pt-4 border-t border-slate-100 text-center text-xs font-semibold text-slate-500">
              <div className="flex flex-col items-center space-y-1 p-2 bg-[#faf8f5] rounded-xl">
                <Truck size={18} className="text-honey-gold" />
                <span>2-3 Days COD</span>
              </div>
              <div className="flex flex-col items-center space-y-1 p-2 bg-[#faf8f5] rounded-xl">
                <RefreshCw size={18} className="text-honey-gold" />
                <span>Easy Return</span>
              </div>
              <div className="flex flex-col items-center space-y-1 p-2 bg-[#faf8f5] rounded-xl">
                <ShieldCheck size={18} className="text-honey-gold" />
                <span>100% Organic</span>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

export default ProductDetail;
