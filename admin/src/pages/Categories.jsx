import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Pencil, X } from 'lucide-react';
import { getCategories, createCategory, updateCategory, deleteCategory } from '../api/products';
import { ApiError } from '../utils/api';
import ImageInput from '../components/ImageInput';

const emptyForm = { name: '', image: '', display_order: 0 };

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // null = not open, {} = new, {...} = editing
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    const data = await getCategories();
    setCategories(data.results ?? data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openNew = () => { setForm(emptyForm); setEditing({}); setError(''); };
  const openEdit = (cat) => { setForm({ name: cat.name, image: cat.image, display_order: cat.display_order }); setEditing(cat); setError(''); };
  const close = () => setEditing(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editing?.slug) {
        await updateCategory(editing.slug, form);
      } else {
        await createCategory(form);
      }
      close();
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to save category.');
    }
  };

  const handleDelete = async (cat) => {
    if (!confirm(`Delete category "${cat.name}"? Products in it must be reassigned first.`)) return;
    try {
      await deleteCategory(cat.slug);
      load();
    } catch (err) {
      alert(err instanceof ApiError ? err.message : 'Failed to delete.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Categories</h1>
          <p className="text-slate-400 text-sm mt-1">Organize products into shop categories.</p>
        </div>
        <button onClick={openNew} className="flex items-center gap-2 bg-[#1f4d3c] hover:bg-[#2f6b52] text-white font-bold text-sm px-4 py-2.5 rounded-xl">
          <Plus size={16} /> New Category
        </button>
      </div>

      {loading ? (
        <p className="text-slate-400">Loading...</p>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-400">
              <tr>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Slug</th>
                <th className="px-5 py-3">Order</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr key={cat.id} className="border-t border-slate-50">
                  <td className="px-5 py-3 font-semibold text-slate-700">{cat.name}</td>
                  <td className="px-5 py-3 text-slate-400">{cat.slug}</td>
                  <td className="px-5 py-3 text-slate-400">{cat.display_order}</td>
                  <td className="px-5 py-3 text-right space-x-2">
                    <button onClick={() => openEdit(cat)} className="text-slate-400 hover:text-[#1f4d3c] inline-flex"><Pencil size={16} /></button>
                    <button onClick={() => handleDelete(cat)} className="text-slate-400 hover:text-red-500 inline-flex"><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing !== null && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 space-y-4 relative">
            <button onClick={close} className="absolute top-4 right-4 text-slate-400 hover:text-slate-700"><X size={18} /></button>
            <h2 className="font-bold text-lg text-slate-800">{editing?.slug ? 'Edit Category' : 'New Category'}</h2>
            <form onSubmit={handleSubmit} className="space-y-3">
              <input required placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm" />
              <ImageInput value={form.image} onChange={(url) => setForm({ ...form, image: url })} />
              <input type="number" placeholder="Display order" value={form.display_order}
                onChange={(e) => setForm({ ...form, display_order: Number(e.target.value) })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm" />
              {error && <p className="text-red-500 text-xs">{error}</p>}
              <button type="submit" className="w-full bg-[#1f4d3c] hover:bg-[#2f6b52] text-white font-bold py-2.5 rounded-xl text-sm">
                Save
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
