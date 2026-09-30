import React, { useEffect, useState } from 'react';
import { Package, ShoppingBag, AlertTriangle, DollarSign } from 'lucide-react';
import { getProducts } from '../api/products';
import { getOrders } from '../api/orders';
import StatCard from '../components/StatCard';

export default function Overview() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [productsData, ordersData] = await Promise.all([getProducts(), getOrders()]);
        const products = productsData.results ?? productsData;
        const orders = ordersData.results ?? ordersData;

        const lowStock = products.filter((p) => p.total_stock > 0 && p.total_stock <= 10).length;
        const pendingOrders = orders.filter((o) => o.status === 'pending').length;
        const revenue = orders
          .filter((o) => o.status !== 'cancelled')
          .reduce((sum, o) => sum + Number(o.total), 0);

        setStats({
          productCount: products.length,
          lowStock,
          pendingOrders,
          revenue,
        });
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <p className="text-slate-400">Loading overview...</p>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Overview</h1>
        <p className="text-slate-400 text-sm mt-1">Snapshot of your storefront's inventory and orders.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Package} label="Total Products" value={stats.productCount} />
        <StatCard icon={AlertTriangle} label="Low Stock Items" value={stats.lowStock} tone="text-amber-600" />
        <StatCard icon={ShoppingBag} label="Pending Orders" value={stats.pendingOrders} tone="text-blue-600" />
        <StatCard icon={DollarSign} label="Total Order Value" value={`Rs. ${stats.revenue.toLocaleString()}`} tone="text-green-600" />
      </div>
    </div>
  );
}
