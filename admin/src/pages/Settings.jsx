import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { getSiteSettings, updateSiteSettings } from '../api/settings';
import { ApiError } from '../utils/api';

const inputCls =
  'w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1f4d3c]/30';

function Field({ label, hint, children }) {
  return (
    <label className="block space-y-1">
      <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">{label}</span>
      {children}
      {hint && <span className="text-xs text-slate-400 block">{hint}</span>}
    </label>
  );
}

function Section({ title, description, children }) {
  return (
    <section className="bg-white rounded-2xl border border-slate-100 p-6 space-y-4">
      <div>
        <h2 className="font-bold text-slate-800">{title}</h2>
        {description && <p className="text-sm text-slate-400 mt-0.5">{description}</p>}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{children}</div>
    </section>
  );
}

export default function Settings() {
  const [form, setForm] = useState(null);
  const [status, setStatus] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getSiteSettings()
      .then(setForm)
      .catch((err) => setStatus({ type: 'error', text: err.message || 'Failed to load settings.' }));
  }, []);

  const set = (key) => (e) =>
    setForm((f) => ({ ...f, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatus({ type: '', text: '' });
    try {
      const { updated_at, ...payload } = form; // eslint-disable-line no-unused-vars
      setForm(await updateSiteSettings(payload));
      setStatus({ type: 'ok', text: 'Saved. The storefront shows the new values right away.' });
    } catch (err) {
      setStatus({ type: 'error', text: err instanceof ApiError ? err.message : 'Failed to save.' });
    } finally {
      setSaving(false);
    }
  };

  if (!form) {
    return <p className="text-slate-400 text-sm">{status.text || 'Loading settings...'}</p>;
  }

  const text = (key, label, hint, props = {}) => (
    <Field label={label} hint={hint}>
      <input className={inputCls} value={form[key] ?? ''} onChange={set(key)} {...props} />
    </Field>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Store Settings</h1>
          <p className="text-slate-400 text-sm mt-1">Contact details, homepage text, shipping and payment info shown on the storefront.</p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 bg-[#1f4d3c] text-white font-semibold px-5 py-2.5 rounded-xl disabled:opacity-60"
        >
          <Save size={16} /> {saving ? 'Saving...' : 'Save changes'}
        </button>
      </div>

      {status.text && (
        <div className={`text-sm rounded-xl p-3 border ${status.type === 'ok' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-600'}`}>
          {status.text}
        </div>
      )}

      <Section title="Contact" description="Used for the call buttons and WhatsApp orders. Use international format.">
        {text('phone', 'Phone (calls)', 'e.g. +92 326 8232156')}
        {text('whatsapp_number', 'WhatsApp number', 'Customers send their order details here.')}
        {text('email', 'Email', 'Leave empty to hide it from the footer.', { type: 'email' })}
        {text('address_text', 'Address / sourcing line', 'Shown in the footer.')}
      </Section>

      <Section title="Homepage & footer text">
        {text('store_name', 'Store name')}
        {text('hero_title_top', 'Hero heading - line 1')}
        {text('hero_title_bottom', 'Hero heading - line 2')}
        {text('hero_subtitle', 'Hero description')}
        {text('footer_tagline', 'Footer tagline')}
      </Section>

      <Section title="Shipping" description="Applied to every order; the server re-checks it at checkout.">
        {text('free_shipping_threshold', 'Free shipping above (Rs.)', '', { type: 'number', min: 0, step: '1' })}
        {text('flat_shipping_fee', 'Shipping fee below that (Rs.)', '', { type: 'number', min: 0, step: '1' })}
      </Section>

      <Section title="Bank transfer" description="Customers only see the bank option when this is enabled. Enter real account details first.">
        <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 md:col-span-2">
          <input type="checkbox" checked={!!form.bank_transfer_enabled} onChange={set('bank_transfer_enabled')} />
          Enable bank transfer at checkout
        </label>
        {text('bank_name', 'Bank name')}
        {text('bank_account_title', 'Account title')}
        {text('bank_account_number', 'Account number')}
        {text('bank_iban', 'IBAN')}
      </Section>
    </form>
  );
}
