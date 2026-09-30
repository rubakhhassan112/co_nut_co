import { api } from '../utils/api';

/**
 * items: [{ weightOptionId, quantity }]
 * Backend re-validates price, stock, and shipping fee - never trust client totals.
 */
export async function placeOrder({ name, phone, address, city, note, paymentMethod, items }) {
  return api.post('/orders/', {
    name,
    phone,
    address,
    city,
    note,
    payment_method: paymentMethod,
    items: items.map((item) => ({
      weight_option_id: item.weightOptionId,
      quantity: item.quantity,
    })),
  });
}
