import React, { useEffect, useMemo, useState } from 'react';
import { DollarSign, ShoppingBag, TrendingUp, XCircle } from 'lucide-react';
import { getOrders } from '../api/orders';
import { ApiError } from '../utils/api';
import StatCard from '../components/StatCard';

const RANGES = [
  { key: '7d', label: 'Last 7 days', days: 7 },
  { key: '30d', label: 'Last 30 days', days: 30 },
  { key: '90d', label: 'Last 90 days', days: 90 },
  { key: 'all', label: 'All time', days: null },
];

// Colors validated with the dataviz skill's palette script (all-checks pass,
// non-adjacent red/green) so the 6 order statuses stay tell-apart-able for
// colorblind viewers; "pending" is deliberately a neutral gray, not a hue -
// it represents "nothing has happened yet", not a distinct category.
const STATUS_ORDER = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
const STATUS_META = {
  pending: { label: 'Pending', color: '#94a3b8' },
  confirmed: { label: 'Confirmed', color: '#3b82f6' },
  processing: { label: 'Processing', color: '#f59e0b' },
  shipped: { label: 'Shipped', color: '#8b5cf6' },
  delivered: { label: 'Delivered', color: '#16a34a' },
  cancelled: { label: 'Cancelled', color: '#ef4444' },
};

const PAYMENT_META = {
  cod: { label: 'Cash on Delivery', color: '#2a78d6' },
  bank: { label: 'Bank Transfer', color: '#eb6834' },
};

const formatRs = (n) => `Rs. ${Math.round(n).toLocaleString()}`;

// Horizontal bar row: label left, track+fill middle, value at the tip - per
// the dataviz skill's bar mark spec (rounded end, value labeled, never
// relying on the fill color alone since every row is also text-labeled).
const BarRow = ({ label, sublabel, value, max, color }) => {
  const pct = max > 0 ? Math.max((value / max) * 100, value > 0 ? 3 : 0) : 0;
  return (
    <div className="flex items-center gap-3">
      <div className="w-32 shrink-0 text-sm font-semibold text-slate-700 truncate" title={label}>
        {label}
        {sublabel && <span className="block text-[11px] font-normal text-slate-400">{sublabel}</span>}
      </div>
      <div className="flex-1 h-4 rounded-full bg-slate-100 overflow-hidden">
        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
      <div className="w-28 shrink-0 text-right text-sm font-bold text-slate-700 tabular-nums">{formatRs(value)}</div>
    </div>
  );
};

export default function Finance() {
  const [orders, setOrders] = useState(null); // null = loading
  const [error, setError] = useState('');
  const [range, setRange] = useState('30d');

  useEffect(() => {
    (async () => {
      try {
        const data = await getOrders();
        setOrders(data.results ?? data);
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Failed to load orders.');
      }
    })();
  }, []);

  const preset = RANGES.find((r) => r.key === range);

  const filtered = useMemo(() => {
    if (!orders) return [];
    if (!preset.days) return orders;
    const cutoff = Date.now() - preset.days * 24 * 60 * 60 * 1000;
    return orders.filter((o) => new Date(o.created_at).getTime() >= cutoff);
  }, [orders, range]);

  const stats = useMemo(() => {
    const counted = filtered.filter((o) => o.status !== 'cancelled');
    const revenue = counted.reduce((sum, o) => sum + Number(o.total), 0);
    const cancelledValue = filtered
      .filter((o) => o.status === 'cancelled')
      .reduce((sum, o) => sum + Number(o.total), 0);
    return {
      revenue,
      orderCount: filtered.length,
      avgOrderValue: counted.length ? revenue / counted.length : 0,
      cancelledValue,
    };
  }, [filtered]);

  const byPaymentMethod = useMemo(() => {
    const totals = { cod: 0, bank: 0 };
    filtered.filter((o) => o.status !== 'cancelled').forEach((o) => {
      totals[o.payment_method] = (totals[o.payment_method] || 0) + Number(o.total);
    });
    return totals;
  }, [filtered]);

  const byStatus = useMemo(() => {
    const totals = {};
    STATUS_ORDER.forEach((s) => { totals[s] = { count: 0, value: 0 }; });
    filtered.forEach((o) => {
      totals[o.status].count += 1;
      totals[o.status].value += Number(o.total);
    });
    return totals;
  }, [filtered]);

  const dailyRevenue = useMemo(() => {
    // Bucket by day for short ranges; by month once the range gets long
    // enough that daily bars would be too thin to read.
    const byMonth = !preset.days || preset.days > 30;
    const buckets = new Map();
    filtered.filter((o) => o.status !== 'cancelled').forEach((o) => {
      const d = new Date(o.created_at);
      const key = byMonth
        ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
        : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      buckets.set(key, (buckets.get(key) || 0) + Number(o.total));
    });
    return [...buckets.keys()].sort().map((key) => ({
      key,
      label: byMonth
        ? new Date(`${key}-01`).toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
        : new Date(key).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      value: buckets.get(key),
    }));
  }, [filtered, range]);

  const topProducts = useMemo(() => {
    const totals = new Map();
    filtered.filter((o) => o.status !== 'cancelled').forEach((o) => {
      o.items.forEach((item) => {
        totals.set(item.product_name, (totals.get(item.product_name) || 0) + Number(item.line_total));
      });
    });
    return [...totals.entries()]
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [filtered]);

  if (error) return <p className="text-red-500 text-sm">{error}</p>;
  if (!orders) return <p className="text-slate-400">Loading finance data...</p>;

  const maxDaily = Math.max(...dailyRevenue.map((d) => d.value), 1);
  const maxProduct = Math.max(...topProducts.map((p) => p.value), 1);
  const maxPayment = Math.max(...Object.values(byPaymentMethod), 1);
  const maxStatus = Math.max(...Object.values(byStatus).map((s) => s.value), 1);
  const labelStep = Math.max(Math.ceil(dailyRevenue.length / 8), 1);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Finance</h1>
          <p className="text-slate-400 text-sm mt-1">Revenue, order value, and payment breakdowns.</p>
        </div>
        <div className="flex gap-1.5 bg-slate-100 p-1 rounded-xl w-fit">
          {RANGES.map((r) => (
            <button
              key={r.key}
              onClick={() => setRange(r.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                range === r.key ? 'bg-white text-[#1f4d3c] shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={DollarSign} label="Revenue" value={formatRs(stats.revenue)} tone="text-green-600" />
        <StatCard icon={ShoppingBag} label="Orders" value={stats.orderCount} tone="text-blue-600" />
        <StatCard icon={TrendingUp} label="Avg. order value" value={formatRs(stats.avgOrderValue)} tone="text-[#1f4d3c]" />
        <StatCard icon={XCircle} label="Cancelled value" value={formatRs(stats.cancelledValue)} tone="text-red-600" />
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
        <h2 className="font-bold text-slate-800">Revenue over time</h2>
        {dailyRevenue.length === 0 ? (
          <p className="text-slate-400 text-sm">No orders in this range.</p>
        ) : (
          <div className="flex items-end gap-1.5 h-40">
            {dailyRevenue.map((d, i) => (
              <div key={d.key} className="flex-1 flex flex-col items-center justify-end gap-1.5 min-w-0 h-full">
                <div className="flex-1 w-full flex items-end">
                  <div
                    className="w-full max-w-[28px] mx-auto rounded-t-[4px] bg-[#1f4d3c]"
                    style={{ height: `${Math.max((d.value / maxDaily) * 100, d.value > 0 ? 4 : 0)}%` }}
                    title={`${d.label}: ${formatRs(d.value)}`}
                  />
                </div>
                <span className="text-[10px] text-slate-400 truncate w-full text-center">
                  {i % labelStep === 0 || i === dailyRevenue.length - 1 ? d.label : ''}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
          <h2 className="font-bold text-slate-800">Revenue by payment method</h2>
          <div className="space-y-3">
            {Object.entries(PAYMENT_META).map(([key, meta]) => (
              <BarRow key={key} label={meta.label} value={byPaymentMethod[key] || 0} max={maxPayment} color={meta.color} />
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
          <h2 className="font-bold text-slate-800">Orders by status</h2>
          <div className="space-y-3">
            {STATUS_ORDER.map((key) => (
              <BarRow
                key={key}
                label={STATUS_META[key].label}
                sublabel={`${byStatus[key].count} order${byStatus[key].count === 1 ? '' : 's'}`}
                value={byStatus[key].value}
                max={maxStatus}
                color={STATUS_META[key].color}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
        <h2 className="font-bold text-slate-800">Top products by revenue</h2>
        {topProducts.length === 0 ? (
          <p className="text-slate-400 text-sm">No sales in this range.</p>
        ) : (
          <div className="space-y-3">
            {topProducts.map((p) => (
              <BarRow key={p.name} label={p.name} value={p.value} max={maxProduct} color="#1f4d3c" />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
