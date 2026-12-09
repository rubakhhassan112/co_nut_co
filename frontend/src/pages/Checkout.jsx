import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useCatalog } from '../context/CatalogContext';
import { digitsOnly } from '../utils/siteSettings';
import { CreditCard, CheckCircle, MessageCircle, ArrowLeft, Truck } from 'lucide-react';
import { placeOrder } from '../api/orders';
import { ApiError } from '../utils/api';

const Checkout = ({ setActiveView }) => {
  const { cart, cartSubtotal, shippingFee, freeShippingThreshold, cartTotal, clearCart, removeFromCart } = useCart();
  const { settings } = useCatalog();

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    city: '',
    note: '',
    paymentMethod: 'cod', // cod or bank
  });

  const [formErrors, setFormErrors] = useState({});
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [placedOrderSummary, setPlacedOrderSummary] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const pakCities = [
    'Islamabad', 'Rawalpindi', 'Lahore', 'Karachi', 'Peshawar', 
    'Faisalabad', 'Multan', 'Gujranwala', 'Sialkot', 'Quetta', 'Gilgit', 'Skardu'
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.name.trim()) errors.name = 'Full name is required';
    if (!formData.phone.trim()) errors.phone = 'Phone number is required';
    else if (!/^\d{10,12}$/.test(formData.phone.replace(/[\s-]/g, ''))) {
      errors.phone = 'Please enter a valid phone number (e.g. 03001234567)';
    }
    if (!formData.address.trim()) errors.address = 'Shipping address is required';
    if (!formData.city.trim()) errors.city = 'City is required';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitError('');
    setIsSubmitting(true);

    try {
      // Server re-validates stock/price/shipping and creates the real Order record.
      const order = await placeOrder({
        name: formData.name,
        phone: formData.phone,
        address: formData.address,
        city: formData.city,
        note: formData.note,
        paymentMethod: formData.paymentMethod,
        items: cart.map((item) => ({
          weightOptionId: item.weightOptionId,
          quantity: item.quantity,
        })),
      });

      // Build the WhatsApp confirmation message from the SERVER's numbers, not the client's.
      const orderItemsText = order.items
        .map((item) => `- ${item.product_name} (${item.weight}) x ${item.quantity} = Rs. ${Number(item.line_total).toLocaleString()}`)
        .join('\n');

      const totalText = `Order #: ${order.order_number}\n` +
                        `Subtotal: Rs. ${Number(order.subtotal).toLocaleString()}\n` +
                        `Shipping: ${Number(order.shipping_fee) === 0 ? 'FREE' : `Rs. ${Number(order.shipping_fee).toLocaleString()}`}\n` +
                        `Total Payable: Rs. ${Number(order.total).toLocaleString()}`;

      const customerDetailsText = `Customer Name: ${formData.name}\n` +
                                  `Phone: ${formData.phone}\n` +
                                  `Shipping Address: ${formData.address}, ${formData.city}\n` +
                                  `Payment Method: ${formData.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Bank Transfer'}\n` +
                                  `Note: ${formData.note || 'None'}`;

      const orderMsg = `Hi co nut & co! I would like to confirm my order:\n\n` +
                       `=== ORDER ITEMS ===\n${orderItemsText}\n\n` +
                       `=== SUMMARY ===\n${totalText}\n\n` +
                       `=== CUSTOMER DETAILS ===\n${customerDetailsText}\n\n` +
                       `Please confirm my order. Thank you!`;

      setPlacedOrderSummary({
        orderNumber: order.order_number,
        items: order.items.map((item) => ({
          name: item.product_name,
          weight: item.weight,
          price: Number(item.price),
          quantity: item.quantity,
        })),
        subtotal: Number(order.subtotal),
        shipping: Number(order.shipping_fee),
        total: Number(order.total),
        customer: { ...formData },
        message: orderMsg,
      });

      setOrderSuccess(true);
      clearCart();
    } catch (err) {
      if (err instanceof ApiError) {
        // A weight option can disappear from under an already-added cart item
        // (e.g. its price/stock was edited and the row was recreated with a
        // new id). Rather than leaving the customer stuck on a cryptic
        // "Product option 34 no longer exists" message with no way to
        // recover from this screen, find and drop the stale item so they can
        // just retry.
        const staleMatch = /Product option (\d+) no longer exists/.exec(err.message);
        if (staleMatch) {
          const staleId = Number(staleMatch[1]);
          const staleItem = cart.find((item) => item.weightOptionId === staleId);
          if (staleItem) {
            removeFromCart(staleItem.id, staleItem.weight);
            setSubmitError(
              `"${staleItem.name}" (${staleItem.weight}) is no longer available and was removed from your cart. Please review your order and try again.`
            );
          } else {
            setSubmitError(err.message);
          }
        } else {
          setSubmitError(err.message);
        }
      } else {
        setSubmitError('Something went wrong placing your order. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenWhatsApp = () => {
    if (placedOrderSummary) {
      const encodedMsg = encodeURIComponent(placedOrderSummary.message);
      window.open(`https://wa.me/${digitsOnly(settings.whatsappNumber)}?text=${encodedMsg}`, '_blank');
    }
  };

  if (cart.length === 0 && !orderSuccess) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="text-5xl">🛒</div>
        <h2 className="text-2xl font-bold text-forest-green">Your cart is empty</h2>
        <p className="text-slate-400 text-sm max-w-xs mx-auto">You cannot checkout with an empty cart.</p>
        <button 
          onClick={() => setActiveView('shop')}
          className="bg-forest-green hover:bg-forest-green-light text-white font-bold px-6 py-2.5 rounded-full cursor-pointer transition-colors"
        >
          Go to Shop
        </button>
      </div>
    );
  }

  if (orderSuccess && placedOrderSummary) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-8 animate-fade-in">
        <div className="flex justify-center">
          <div className="w-20 h-20 bg-honey-gold/10 text-honey-gold rounded-full flex items-center justify-center border-2 border-honey-gold">
            <CheckCircle size={48} className="fill-current text-white" />
          </div>
        </div>

        <div className="space-y-3">
          <h1 className="font-display font-black text-3xl text-forest-green">Order Registered Successfully!</h1>
          <p className="text-slate-500 max-w-md mx-auto text-sm">
            Thank you, <strong>{placedOrderSummary.customer.name}</strong>. Your order <strong>#{placedOrderSummary.orderNumber}</strong> is registered. Please click the button below to send details on WhatsApp to complete verification!
          </p>
        </div>

        {/* WhatsApp complete button */}
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4 max-w-lg mx-auto">
          <h3 className="font-bold text-slate-800 text-sm block">Complete Verification via WhatsApp</h3>
          <p className="text-slate-500 text-xs leading-relaxed">
            Clicking this will open WhatsApp on your device and pre-fill the order details. Send it to us to confirm your delivery address and schedule shipment.
          </p>
          <button
            onClick={handleOpenWhatsApp}
            className="w-full bg-[#25D366] hover:bg-[#20ba5a] text-white font-bold py-3.5 px-6 rounded-full shadow hover:shadow-lg transform hover:-translate-y-0.5 transition-all flex items-center justify-center space-x-2 cursor-pointer"
          >
            <MessageCircle size={20} className="fill-current" />
            <span>Send Details on WhatsApp</span>
          </button>
        </div>

        {/* Order Details Invoice */}
        <div className="bg-white border border-slate-100 rounded-3xl p-6 text-left shadow-sm space-y-4 max-w-md mx-auto text-sm text-slate-600">
          <h3 className="font-bold text-forest-green text-base border-b border-slate-100 pb-3">Order Invoice Summary</h3>
          <div className="space-y-2">
            {placedOrderSummary.items.map((item, idx) => (
              <div key={idx} className="flex justify-between text-xs">
                <span>{item.name} ({item.weight}) x {item.quantity}</span>
                <span className="font-semibold text-slate-800">Rs. {(item.price * item.quantity).toLocaleString()}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-slate-100 pt-3 space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span>Rs. {placedOrderSummary.subtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping Fee:</span>
              <span>{placedOrderSummary.shipping === 0 ? 'FREE' : `Rs. ${placedOrderSummary.shipping.toLocaleString()}`}</span>
            </div>
            <div className="flex justify-between font-bold text-sm text-slate-800 border-t border-slate-100 pt-2">
              <span>Total Payable:</span>
              <span className="text-forest-green">Rs. {placedOrderSummary.total.toLocaleString()}</span>
            </div>
          </div>
          <div className="border-t border-slate-100 pt-3 text-xs space-y-1 bg-slate-50 p-3 rounded-xl border">
            <p><strong>Shipping To:</strong> {placedOrderSummary.customer.address}, {placedOrderSummary.customer.city}</p>
            <p><strong>Phone Number:</strong> {placedOrderSummary.customer.phone}</p>
            <p><strong>Payment Mode:</strong> {placedOrderSummary.customer.paymentMethod === 'cod' ? 'Cash on Delivery (COD)' : 'Bank Transfer'}</p>
          </div>
        </div>

        <div>
          <button
            onClick={() => setActiveView('home')}
            className="text-forest-green hover:text-honey-gold font-bold text-sm flex items-center space-x-1.5 mx-auto cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Return to Homepage</span>
          </button>
        </div>

      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 min-h-screen">
      
      {/* Breadcrumb back */}
      <button
        onClick={() => setActiveView('shop')}
        className="flex items-center space-x-1.5 text-slate-500 hover:text-forest-green font-bold text-sm cursor-pointer group"
      >
        <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
        <span>Back to Store</span>
      </button>

      <div className="border-b border-slate-100 pb-4">
        <h1 className="font-display font-extrabold text-3xl text-forest-green">Secure Checkout</h1>
        <p className="text-slate-500 text-sm mt-1">Complete your shipment details. We support Cash on Delivery nationwide.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Form (7 Cols) */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 bg-white border border-slate-100 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
          
          <h2 className="font-display font-bold text-xl text-forest-green border-b border-slate-100 pb-3">Shipping Information</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Full Name */}
            <div className="space-y-1.5">
              <label htmlFor="name" className="text-xs font-bold text-slate-600 block uppercase tracking-wider">Full Name:</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className={`w-full px-4 py-2.5 rounded-xl border focus:outline-none focus:border-forest-green text-sm bg-slate-50 ${formErrors.name ? 'border-red-500 bg-red-50/10' : 'border-slate-200'}`}
                placeholder="e.g. Rubakh"
              />
              {formErrors.name && <p className="text-red-500 text-xs">{formErrors.name}</p>}
            </div>

            {/* Phone Number */}
            <div className="space-y-1.5">
              <label htmlFor="phone" className="text-xs font-bold text-slate-600 block uppercase tracking-wider">Phone Number (WhatsApp):</label>
              <input
                type="text"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                className={`w-full px-4 py-2.5 rounded-xl border focus:outline-none focus:border-forest-green text-sm bg-slate-50 ${formErrors.phone ? 'border-red-500 bg-red-50/10' : 'border-slate-200'}`}
                placeholder="e.g. 03442003180"
              />
              {formErrors.phone && <p className="text-red-500 text-xs">{formErrors.phone}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Address */}
            <div className="space-y-1.5 md:col-span-2">
              <label htmlFor="address" className="text-xs font-bold text-slate-600 block uppercase tracking-wider">Complete Shipping Address:</label>
              <input
                type="text"
                id="address"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                className={`w-full px-4 py-2.5 rounded-xl border focus:outline-none focus:border-forest-green text-sm bg-slate-50 ${formErrors.address ? 'border-red-500 bg-red-50/10' : 'border-slate-200'}`}
                placeholder="e.g. House 12, Street 3, G-11/3"
              />
              {formErrors.address && <p className="text-red-500 text-xs">{formErrors.address}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* City */}
            <div className="space-y-1.5">
              <label htmlFor="city" className="text-xs font-bold text-slate-600 block uppercase tracking-wider">City:</label>
              <input
                type="text"
                id="city"
                name="city"
                list="cities"
                value={formData.city}
                onChange={handleInputChange}
                className={`w-full px-4 py-2.5 rounded-xl border focus:outline-none focus:border-forest-green text-sm bg-slate-50 ${formErrors.city ? 'border-red-500 bg-red-50/10' : 'border-slate-200'}`}
                placeholder="Select or type your city"
              />
              <datalist id="cities">
                {pakCities.map(c => <option key={c} value={c} />)}
              </datalist>
              {formErrors.city && <p className="text-red-500 text-xs">{formErrors.city}</p>}
            </div>

            {/* Note */}
            <div className="space-y-1.5">
              <label htmlFor="note" className="text-xs font-bold text-slate-600 block uppercase tracking-wider">Order Note (Optional):</label>
              <input
                type="text"
                id="note"
                name="note"
                value={formData.note}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-forest-green text-sm bg-slate-50"
                placeholder="e.g. Please deliver after 2:00 PM"
              />
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className="space-y-3 pt-2">
            <span className="text-xs font-bold text-slate-600 block uppercase tracking-wider">Select Payment Method:</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              
              {/* COD Option */}
              <label className={`flex items-start p-4 rounded-xl border cursor-pointer transition-all ${formData.paymentMethod === 'cod' ? 'border-forest-green bg-forest-green/5' : 'border-slate-200 hover:border-slate-300'}`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cod"
                  checked={formData.paymentMethod === 'cod'}
                  onChange={handleInputChange}
                  className="mt-1 text-forest-green focus:ring-forest-green shrink-0"
                />
                <div className="ml-3 text-sm">
                  <span className="font-bold text-slate-800 block">Cash on Delivery (COD)</span>
                  <span className="text-xs text-slate-500 block mt-0.5">Pay in cash when order is delivered.</span>
                </div>
              </label>

              {/* Bank Transfer Option (only when enabled in site settings) */}
              {settings.bankTransferEnabled && (
                <label className={`flex items-start p-4 rounded-xl border cursor-pointer transition-all ${formData.paymentMethod === 'bank' ? 'border-forest-green bg-forest-green/5' : 'border-slate-200 hover:border-slate-300'}`}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="bank"
                    checked={formData.paymentMethod === 'bank'}
                    onChange={handleInputChange}
                    className="mt-1 text-forest-green focus:ring-forest-green shrink-0"
                  />
                  <div className="ml-3 text-sm">
                    <span className="font-bold text-slate-800 block">Bank Transfer (Pre-paid)</span>
                    <span className="text-xs text-slate-500 block mt-0.5">Pay via Bank/EasyPaisa/JazzCash before dispatch.</span>
                  </div>
                </label>
              )}

            </div>
          </div>

          {/* Bank details info box (only if bank transfer is selected) */}
          {settings.bankTransferEnabled && formData.paymentMethod === 'bank' && (
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl text-xs text-slate-600 space-y-2.5 animate-fade-in">
              <p className="font-bold text-forest-green text-sm flex items-center space-x-1.5">
                <CreditCard size={16} />
                <span>Our Bank Account Details:</span>
              </p>
              <div className="space-y-1">
                {settings.bankName && <p><strong>Bank:</strong> {settings.bankName}</p>}
                {settings.bankAccountTitle && <p><strong>Account Title:</strong> {settings.bankAccountTitle}</p>}
                {settings.bankAccountNumber && <p><strong>Account Number:</strong> {settings.bankAccountNumber}</p>}
                {settings.bankIban && <p><strong>IBAN:</strong> {settings.bankIban}</p>}
              </div>
              <p className="text-honey-gold-dark font-semibold">
                * Note: Please make the transfer and send the receipt screenshot on WhatsApp ({settings.whatsappNumber}) along with your order details to verify shipment.
              </p>
            </div>
          )}

          {submitError && (
            <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl p-4">
              {submitError}
            </div>
          )}

          <div className="pt-4 border-t border-slate-100">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-forest-green hover:bg-forest-green-light disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold py-4 rounded-full shadow hover:shadow-lg transform hover:-translate-y-0.5 transition-all flex items-center justify-center space-x-2 cursor-pointer text-base"
            >
              <span>{isSubmitting ? 'Placing Order...' : 'Place Order & Confirm on WhatsApp'}</span>
            </button>
          </div>

        </form>

        {/* Right Column: Order Summary (5 Cols) */}
        <div className="lg:col-span-5 bg-white border border-slate-100 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
          
          <h2 className="font-display font-bold text-xl text-forest-green border-b border-slate-100 pb-3">Order Summary</h2>

          {/* Cart Products List */}
          <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 no-scrollbar">
            {cart.map((item, idx) => (
              <div key={`${item.id}-${item.weight}`} className="flex justify-between items-center text-sm border-b border-slate-50 pb-3 last:border-b-0 last:pb-0">
                <div className="space-y-0.5 flex-1 min-w-0 pr-4">
                  <h4 className="font-bold text-slate-800 truncate">{item.name}</h4>
                  <p className="text-xs text-slate-400">Weight: <span className="font-bold text-forest-green">{item.weight}</span> x {item.quantity}</p>
                </div>
                <span className="font-bold text-slate-700 shrink-0">Rs. {(item.price * item.quantity).toLocaleString()}</span>
              </div>
            ))}
          </div>

          {/* Pricing summary */}
          <div className="border-t border-slate-100 pt-4 space-y-2.5 text-sm text-slate-600">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span className="font-bold text-slate-800">Rs. {cartSubtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping Fee:</span>
              <span className="font-bold text-slate-800">
                {shippingFee === 0 ? 'FREE' : `Rs. ${shippingFee.toLocaleString()}`}
              </span>
            </div>
            {shippingFee > 0 && (
              <div className="bg-[#faf8f5] p-3 rounded-xl border border-slate-100 flex items-center space-x-2 text-xs text-slate-500">
                <Truck size={16} className="text-honey-gold shrink-0" />
                <span>Add Rs. {(freeShippingThreshold - cartSubtotal).toLocaleString()} more items for Free Delivery!</span>
              </div>
            )}
            
            <div className="flex justify-between text-base border-t border-slate-200 pt-3 text-slate-800 font-bold">
              <span>Total Payable:</span>
              <span className="font-display font-black text-xl text-forest-green">Rs. {cartTotal.toLocaleString()}</span>
            </div>
          </div>

          {/* Sourcing/trust details */}
          <div className="bg-[#faf8f5] p-4 rounded-2xl border border-slate-100 text-xs text-slate-500 leading-relaxed space-y-2">
            <p><strong>✓ Sourced Directly:</strong> All items are fresh stock sourced straight from local farmers in Skardu & Hunza Valley.</p>
            <p><strong>✓ COD Verification:</strong> Once submitted, we will confirm order processing with you via phone call or WhatsApp within 24 hours.</p>
          </div>

        </div>

      </div>

    </div>
  );
};

export default Checkout;
