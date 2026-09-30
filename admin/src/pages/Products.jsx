import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Pencil, X, AlertTriangle } from 'lucide-react';
import { getProducts, getProduct, getCategories, createProduct, updateProduct, deleteProduct } from '../api/products';
import { ApiError } from '../utils/api';
import ImageInput from '../components/ImageInput';

const emptyForm = {
  name: '', category: '', description: '', benefits: '', image: '',
  rating: 5, reviews_count: 0, badge: '', is_active: true, is_premium: false,
  weight_options: [{ weight: '', price: '', stock_quantity: 0 }],
};

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    const [productsData, categoriesData] = await Promise.all([getProducts(), getCategories()]);
    setProducts(productsData.results ?? productsData);
    setCategories(categoriesData.results ?? categoriesData);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openNew = () => {
    setForm({ ...emptyForm, category: categories[0]?.id ?? '' });
    setEditing({});
    setError('');
  };

  const openEdit = async (row) => {
    setError('');
    // The list row only carries the category slug (lightweight); fetch full detail
    // to get the category's numeric id, which is what the write serializer expects.
    const product = await getProduct(row.slug);
    setForm({
      name: product.name,
      category: product.category.id,
      description: product.description,
      benefits: product.benefits,
      image: product.image,
      rating: product.rating,
      reviews_count: product.reviews_count,
      badge: product.badge,
      is_active: product.is_active,
      is_premium: product.is_premium,
      weight_options: product.weight_options.length
        ? product.weight_options.map((o) => ({ weight: o.weight, price: o.price, stock_quantity: o.stock_quantity }))
        : [{ weight: '', price: '', stock_quantity: 0 }],
    });
    setEditing(product);
  };

  const close = () => setEditing(null);

  const updateWeightRow = (idx, field, value) => {
    const rows = [...form.weight_options];
    rows[idx] = { ...rows[idx], [field]: value };
    setForm({ ...form, weight_options: rows });
  };

  const addWeightRow = () => setForm({ ...form, weight_options: [...form.weight_options, { weight: '', price: '', stock_quantity: 0 }] });
  const removeWeightRow = (idx) => setForm({ ...form, weight_options: form.weight_options.filter((_, i) => i !== idx) });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const payload = {
      ...form,
      rating: Number(form.rating),
      reviews_count: Number(form.reviews_count),
      weight_options: form.weight_options.map((o) => ({
        weight: o.weight,
        price: Number(o.price),
        stock_quantity: Number(o.stock_quantity),
      })),
    };
    try {
      if (editing?.slug) {
        await updateProduct(editing.slug, payload);
      } else {
        await createProduct(payload);
      }
      close();
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to save product.');
    }
  };

  const handleDelete = async (product) => {
    if (!confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    try {
      await deleteProduct(product.slug);
      load();
    } catch (err) {
      alert(err instanceof ApiError ? err.message : 'Failed to delete.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Products</h1>
          <p className="text-slate-400 text-sm mt-1">Manage catalog, pricing, and stock levels.</p>
        </div>
        <button onClick={openNew} className="flex items-center gap-2 bg-[#1f4d3c] hover:bg-[#2f6b52] text-white font-bold text-sm px-4 py-2.5 rounded-xl">
          <Plus size={16} /> New Product
        </button>
      </div>

      {loading ? (
        <p className="text-slate-400">Loading...</p>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-400">
              <tr>
                <th className="px-5 py-3">Product</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Stock</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-t border-slate-50">
                  <td className="px-5 py-3 font-semibold text-slate-700 flex items-center gap-3">
                    {p.image && <img src={p.image} alt="" className="w-9 h-9 rounded-lg object-cover" />}
                    {p.name}
                    {p.is_premium && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-600">Premium</span>
                    )}
                  </td>
                  <td className="px-5 py-3 text-slate-400">{p.category}</td>
                  <td className="px-5 py-3">
                    <span className={`font-semibold ${p.total_stock <= 10 ? 'text-amber-600' : 'text-slate-700'}`}>
                      {p.total_stock}
                    </span>
                    {p.total_stock <= 10 && <AlertTriangle size={14} className="inline ml-1 text-amber-500" />}
                  </td>
                  <td className="px-5 py-3">
                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${p.is_active ? 'bg-green-50 text-green-600' : 'bg-slate-100 text-slate-400'}`}>
                      {p.is_active ? 'Active' : 'Hidden'}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right space-x-2">
                    <button onClick={() => openEdit(p)} className="text-slate-400 hover:text-[#1f4d3c] inline-flex"><Pencil size={16} /></button>
                    <button onClick={() => handleDelete(p)} className="text-slate-400 hover:text-red-500 inline-flex"><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing !== null && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4 py-8 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-2xl p-6 space-y-4 relative my-auto">
            <button onClick={close} className="absolute top-4 right-4 text-slate-400 hover:text-slate-700"><X size={18} /></button>
            <h2 className="font-bold text-lg text-slate-800">{editing?.slug ? 'Edit Product' : 'New Product'}</h2>

            <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
              <div className="grid grid-cols-2 gap-3">
                <input required placeholder="Product name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm col-span-2" />

                <select required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm">
                  <option value="" disabled>Select category</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>

                <input placeholder="Badge (e.g. Best Seller)" value={form.badge} onChange={(e) => setForm({ ...form, badge: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm" />

                <ImageInput value={form.image} onChange={(url) => setForm({ ...form, image: url })} className="col-span-2" />

                <input type="number" step="0.1" min="0" max="5" placeholder="Rating" value={form.rating}
                  onChange={(e) => setForm({ ...form, rating: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm" />
                <input type="number" min="0" placeholder="Reviews count" value={form.reviews_count}
                  onChange={(e) => setForm({ ...form, reviews_count: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm" />
              </div>

              <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={2} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm" />
              <textarea placeholder="Health benefits" value={form.benefits} onChange={(e) => setForm({ ...form, benefits: e.target.value })}
                rows={2} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm" />

              <div className="flex flex-wrap gap-x-6 gap-y-2">
                <label className="flex items-center gap-2 text-sm text-slate-600">
                  <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
                  Visible on storefront
                </label>
                <label className="flex items-center gap-2 text-sm text-slate-600">
                  <input type="checkbox" checked={form.is_premium} onChange={(e) => setForm({ ...form, is_premium: e.target.checked })} />
                  Feature in "Our Premium Picks"
                </label>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-600 uppercase tracking-wide">Weight Options & Stock</span>
                  <button type="button" onClick={addWeightRow} className="text-xs font-bold text-[#1f4d3c] flex items-center gap-1">
                    <Plus size={14} /> Add row
                  </button>
                </div>
                {form.weight_options.map((row, idx) => (
                  <div key={idx} className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2 items-center">
                    <input required placeholder="e.g. 500g" value={row.weight} onChange={(e) => updateWeightRow(idx, 'weight', e.target.value)}
                      className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm" />
                    <input required type="number" step="0.01" placeholder="Price" value={row.price} onChange={(e) => updateWeightRow(idx, 'price', e.target.value)}
                      className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm" />
                    <input required type="number" placeholder="Stock" value={row.stock_quantity} onChange={(e) => updateWeightRow(idx, 'stock_quantity', e.target.value)}
                      className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm" />
                    <button type="button" onClick={() => removeWeightRow(idx)} className="text-slate-400 hover:text-red-500">
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>

              {error && <p className="text-red-500 text-xs">{error}</p>}

              <button type="submit" className="w-full bg-[#1f4d3c] hover:bg-[#2f6b52] text-white font-bold py-2.5 rounded-xl text-sm">
                Save Product
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
