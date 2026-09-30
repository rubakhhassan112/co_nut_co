import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../api/auth';
import { ApiError } from '../utils/api';

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', email: '', password: '', firstName: '', lastName: '', phone: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      setSuccess(true);
      setTimeout(() => navigate('/login'), 1200);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f6f5f2] px-4">
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-sm border border-slate-100 p-8 space-y-6">
        <div className="text-center space-y-1">
          <h1 className="font-bold text-xl text-[#1f4d3c]">co nut & co</h1>
          <p className="text-slate-400 text-sm">Create Inventory Portal Account</p>
        </div>

        {success ? (
          <p className="text-center text-sm text-green-600 font-semibold">Account created! Redirecting to login...</p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <input required placeholder="Username" value={form.username} onChange={handleChange('username')}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-[#1f4d3c]" />
            <input required type="email" placeholder="Email" value={form.email} onChange={handleChange('email')}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-[#1f4d3c]" />
            <div className="grid grid-cols-2 gap-3">
              <input placeholder="First name" value={form.firstName} onChange={handleChange('firstName')}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-[#1f4d3c]" />
              <input placeholder="Last name" value={form.lastName} onChange={handleChange('lastName')}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-[#1f4d3c]" />
            </div>
            <input placeholder="Phone" value={form.phone} onChange={handleChange('phone')}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-[#1f4d3c]" />
            <input required type="password" placeholder="Password" value={form.password} onChange={handleChange('password')}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-[#1f4d3c]" />

            {error && <p className="text-red-500 text-xs">{error}</p>}

            <button type="submit" disabled={loading}
              className="w-full bg-[#1f4d3c] hover:bg-[#2f6b52] disabled:opacity-60 text-white font-bold py-3 rounded-full transition-colors text-sm">
              {loading ? 'Creating...' : 'Create Account'}
            </button>
          </form>
        )}

        <p className="text-center text-xs text-slate-400">
          Already have an account? <Link to="/login" className="text-[#1f4d3c] font-bold">Log in</Link>
        </p>
      </div>
    </div>
  );
}
