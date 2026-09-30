import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { getOrders, updateOrderStatus } from '../api/orders';
import { ApiError } from '../utils/api';

const STATUS_OPTIONS = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

const STATUS_COLORS = {
  pending: 'bg-slate-100 text-slate-600',
  confirmed: 'bg-blue-50 text-blue-600',
  processing: 'bg-amber-50 text-amber-600',
  shipped: 'bg-purple-50 text-purple-600',
  delivered: 'bg-green-50 text-green-600',
  cancelled: 'bg-red-50 text-red-600',
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState('');

  const load = async (filter) => {
    setLoading(true);
    const data = await getOrders(filter ? { status: filter } : {});
    setOrders(data.results ?? data);
    setLoading(false);
  };

  useEffect(() => { load(statusFilter); }, [statusFilter]);

  const handleStatusChange = async (order, newStatus) => {
    setError('');
    try {
      const updated = await updateOrderStatus(order.id, { status: newStatus });
      setOrders((prev) => prev.map((o) => (o.id === order.id ? updated : o)));
      if (selected?.id === order.id) setSelected(updated);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to update status.');
    }
  };

  const toggleVerified = async (order) => {
    const updated = await updateOrderStatus(order.id, { whatsapp_verified: !order.whatsapp_verified });
    setOrders((prev) => prev.map((o) => (o.id === order.id ? updated : o)));
    if (selected?.id === order.id) setSelected(updated);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Orders</h1>
          <p className="text-slate-400 text-sm mt-1">Guest checkout orders placed on the storefront.</p>
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm">
          <option value="">All statuses</option>
          {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {error && <p className="text-red-500 text-sm">{error}</p>}

      {loading ? (
        <p className="text-slate-400">Loading...</p>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-400">
              <tr>
                <th className="px-5 py-3">Order #</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">City</th>
                <th className="px-5 py-3">Total</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">WhatsApp</th>
                <th className="px-5 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-t border-slate-50">
                  <td className="px-5 py-3 font-mono text-xs text-slate-500">{o.order_number}</td>
                  <td className="px-5 py-3 font-semibold text-slate-700">{o.customer_name}<br /><span className="text-slate-400 font-normal">{o.phone}</span></td>
                  <td className="px-5 py-3 text-slate-500">{o.city}</td>
                  <td className="px-5 py-3 font-bold text-slate-700">Rs. {Number(o.total).toLocaleString()}</td>
                  <td className="px-5 py-3">
                    <select value={o.status} onChange={(e) => handleStatusChange(o, e.target.value)}
                      className={`text-xs font-bold px-2.5 py-1.5 rounded-full border-0 ${STATUS_COLORS[o.status]}`}>
                      {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td className="px-5 py-3">
                    <button onClick={() => toggleVerified(o)}
                      className={`text-xs font-bold px-2.5 py-1.5 rounded-full ${o.whatsapp_verified ? 'bg-green-50 text-green-600' : 'bg-slate-100 text-slate-400'}`}>
                      {o.whatsapp_verified ? 'Verified' : 'Unverified'}
                    </button>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button onClick={() => setSelected(o)} className="text-[#1f4d3c] font-bold text-xs">View</button>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr><td colSpan={7} className="px-5 py-10 text-center text-slate-400">No orders found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 space-y-4 relative">
            <button onClick={() => setSelected(null)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-700"><X size={18} /></button>
            <div>
              <h2 className="font-bold text-lg text-slate-800">{selected.order_number}</h2>
              <p className="text-xs text-slate-400">{new Date(selected.created_at).toLocaleString()}</p>
            </div>

            <div className="text-sm space-y-1 bg-slate-50 rounded-xl p-4">
              <p><strong>{selected.customer_name}</strong> — {selected.phone}</p>
              <p>{selected.address}, {selected.city}</p>
              <p className="text-slate-500">Payment: {selected.payment_method === 'cod' ? 'Cash on Delivery' : 'Bank Transfer'}</p>
              {selected.note && <p className="text-slate-500">Note: {selected.note}</p>}
            </div>

            <div className="space-y-2">
              {selected.items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm border-b border-slate-50 pb-2">
                  <span>{item.product_name} ({item.weight}) x {item.quantity}</span>
                  <span className="font-semibold">Rs. {Number(item.line_total).toLocaleString()}</span>
                </div>
              ))}
            </div>

            <div className="text-sm space-y-1 pt-2 border-t border-slate-100">
              <div className="flex justify-between"><span>Subtotal</span><span>Rs. {Number(selected.subtotal).toLocaleString()}</span></div>
              <div className="flex justify-between"><span>Shipping</span><span>{Number(selected.shipping_fee) === 0 ? 'FREE' : `Rs. ${Number(selected.shipping_fee).toLocaleString()}`}</span></div>
              <div className="flex justify-between font-bold text-base"><span>Total</span><span>Rs. {Number(selected.total).toLocaleString()}</span></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
