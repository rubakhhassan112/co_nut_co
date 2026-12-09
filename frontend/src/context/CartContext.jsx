import React, { createContext, useContext, useState, useEffect } from 'react';
import { useCatalog } from './CatalogContext';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const { settings } = useCatalog();
  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem('conut_cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });

  useEffect(() => {
    localStorage.setItem('conut_cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product, quantity = 1, selectedWeight = '500g') => {
    setCart((prevCart) => {
      // Find item with same id and weight
      const existingItemIndex = prevCart.findIndex(
        (item) => item.id === product.id && item.weight === selectedWeight
      );

      if (existingItemIndex > -1) {
        const newCart = [...prevCart];
        newCart[existingItemIndex].quantity += quantity;
        return newCart;
      }

      // Determine price + backend weight_option id for this weight
      const weightOption = product.weightOptions?.find(opt => opt.weight === selectedWeight) || { price: product.price };
      const price = weightOption.price;

      return [
        ...prevCart,
        {
          id: product.id,
          weightOptionId: weightOption.id, // real backend WeightOption id, required to place an order
          name: product.name,
          slug: product.slug,
          image: product.image,
          weight: selectedWeight,
          price: price,
          quantity: quantity,
        },
      ];
    });
  };

  const removeFromCart = (productId, selectedWeight) => {
    setCart((prevCart) =>
      prevCart.filter((item) => !(item.id === productId && item.weight === selectedWeight))
    );
  };

  const updateQuantity = (productId, selectedWeight, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId, selectedWeight);
      return;
    }
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.id === productId && item.weight === selectedWeight
          ? { ...item, quantity }
          : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const cartSubtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
  const cartItemsCount = cart.reduce((count, item) => count + item.quantity, 0);
  
  // Shipping rule comes from the backend site settings (the server re-validates it on checkout)
  const freeShippingThreshold = settings.freeShippingThreshold;
  const shippingFee = cartSubtotal >= freeShippingThreshold || cartSubtotal === 0 ? 0 : settings.flatShippingFee;
  const cartTotal = cartSubtotal + shippingFee;

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartSubtotal,
        cartItemsCount,
        shippingFee,
        freeShippingThreshold,
        cartTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
