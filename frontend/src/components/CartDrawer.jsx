import React from 'react';
import { X, Plus, Minus, Trash2, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';

const CartDrawer = ({ isOpen, onClose, setActiveView }) => {
  const { 
    cart, 
    updateQuantity, 
    removeFromCart, 
    cartSubtotal, 
    shippingFee, 
    freeShippingThreshold,
    cartTotal 
  } = useCart();

  if (!isOpen) return null;

  const handleCheckoutClick = () => {
    onClose();
    setActiveView('checkout');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300 animate-fade-in"
        onClick={onClose}
      ></div>

      {/* Panel container */}
      <div className="absolute inset-y-0 right-0 max-w-full flex">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col h-full transform transition-transform duration-300 ease-out animate-fade-in">
          
          {/* Drawer Header */}
          <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-forest-green-light text-forest-green">
            <div className="flex items-center space-x-2">
              <ShoppingBag size={22} className="text-white" />
              <h2 className="font-display font-bold text-lg tracking-tight">Your Shopping Cart</h2>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-full hover:bg-forest-green text-black/90 hover:text-warm-cream cursor-pointer"
            >
              <X size={22} />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-5 no-scrollbar">
            {cart.length > 0 ? (
              cart.map((item, idx) => (
                <div 
                  key={`${item.id}-${item.weight}`} 
                  className="flex items-center space-x-4 border-b border-slate-100 pb-5 last:border-b-0 last:pb-0"
                >
                  {/* Product Thumbnail */}
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-50 border border-slate-100 shrink-0">
                    <img 
                      src={item.image} 
                      alt={item.name} 
                      className="w-full h-full object-cover" 
                    />
                  </div>

                  {/* Product Details */}
                  <div className="flex-1 min-w-0 space-y-1">
                    <h3 className="font-bold text-sm text-slate-800 truncate">{item.name}</h3>
                    <p className="text-xs text-slate-400">Weight: <span className="font-bold text-forest-green">{item.weight}</span></p>
                    <p className="text-sm font-extrabold text-forest-green-light">Rs. {item.price.toLocaleString()}</p>
                  </div>

                  {/* Quantity Controller */}
                  <div className="flex flex-col items-end space-y-2 shrink-0">
                    <div className="flex items-center border border-slate-200 rounded-lg bg-slate-50 text-xs">
                      <button
                        onClick={() => updateQuantity(item.id, item.weight, item.quantity - 1)}
                        className="p-1.5 text-slate-500 hover:text-forest-green cursor-pointer"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="px-2.5 font-bold text-slate-700 w-8 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.weight, item.quantity + 1)}
                        className="p-1.5 text-slate-500 hover:text-forest-green cursor-pointer"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                    
                    {/* Remove button */}
                    <button
                      onClick={() => removeFromCart(item.id, item.weight)}
                      className="text-slate-400 hover:text-red-500 transition-colors p-1"
                      aria-label="Remove item"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>

                </div>
              ))
            ) : (
              <div className="h-full flex flex-col justify-center items-center text-center space-y-4 py-20 text-slate-400">
                <div className="text-5xl">🛒</div>
                <h3 className="font-bold text-lg text-slate-700">Your cart is empty</h3>
                <p className="text-sm text-slate-400 max-w-xs mx-auto">
                  Looks like you haven't added any products to your shopping cart yet.
                </p>
                <button
                  onClick={onClose}
                  className="bg-forest-green text-warm-cream font-bold px-6 py-2.5 rounded-full hover:bg-forest-green-light transition-colors text-sm cursor-pointer"
                >
                  Continue Shopping
                </button>
              </div>
            )}
          </div>

          {/* Drawer Footer summary */}
          {cart.length > 0 && (
            <div className="p-6 bg-slate-50 border-t border-slate-100 space-y-4">
              <div className="space-y-2 text-sm text-slate-600">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span className="font-bold text-slate-800">Rs. {cartSubtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping:</span>
                  <span className="font-bold text-slate-800">
                    {shippingFee === 0 ? 'FREE' : `Rs. ${shippingFee.toLocaleString()}`}
                  </span>
                </div>
                {shippingFee > 0 && (
                  <p className="text-[11px] text-honey-gold-dark font-medium leading-none">
                    * Add Rs. {(freeShippingThreshold - cartSubtotal).toLocaleString()} more for FREE shipping!
                  </p>
                )}
                <div className="flex justify-between text-base border-t border-slate-200 pt-3 text-slate-800">
                  <span className="font-bold">Total:</span>
                  <span className="font-display font-black text-xl text-forest-green">
                    Rs. {cartTotal.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <button
                  onClick={handleCheckoutClick}
                  className="w-full bg-forest-green hover:bg-forest-green-light text-white font-bold py-3.5 rounded-xl shadow transition-all flex items-center justify-center space-x-2 cursor-pointer text-sm"
                >
                  <span>Proceed to Checkout</span>
                </button>
                <button
                  onClick={onClose}
                  className="w-full bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold py-3.5 rounded-xl transition-all cursor-pointer text-sm"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          )}

        </div>
      </div>

    </div>
  );
};

export default CartDrawer;
