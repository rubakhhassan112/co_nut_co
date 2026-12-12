import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { getActivity } from '../api/activity';

const ACTIONS = [
  ['', 'All activity'],
  ['order_placed', 'New orders'],
  ['order_update', 'Order updates'],
  ['create', 'Created'],
  ['update', 'Edited'],
  ['delete', 'Deleted'],
  ['settings', 'Settings'],
  ['login', 'Logins'],
  ['login_failed', 'Failed logins'],
  ['account', 'Accounts'],
];

const BADGE = {
  login: 'bg-slate-100 text-slate-600',
  login_failed: 'bg-red-50 text-red-600',
  create: 'bg-green-50 text-green-600',
  update: 'bg-blue-50 text-blue-600',
  delete: 'bg-red-50 text-red-600',
  order_placed: 'bg-amber-50 text-amber-700',
  order_update: 'bg-purple-50 text-purple-600',
  settings: 'bg-indigo-50 text-indigo-600',
  account: 'bg-teal-50 text-teal-600',
};

const show = (v) => (v === null || v === undefined || v === '' ? '(empty)' : String(v));

export default function Activity() {
  const [rows, setRows] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [action, setAction] = useState('');
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const pageSize = 50;

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const t = setTimeout(async () => {
      try {
        const data = await getActivity({ page, page_size: pageSize, action, search });
        if (cancelled) return;
        setRows(data.results ?? []);
        setCount(data.count ?? 0);
        setError('');
      } catch (err) {
        if (!cancelled) setError(err.message || 'Could not load activity.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, search ? 300 : 0);
    return () => { cancelled = true; clearTimeout(t); };
  }, [page, action, search]);

  const pages = Math.max(1, Math.ceil(count / pageSize));

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Activity</h1>
          <p className="text-slate-400 text-sm mt-1">Who logged in, what was changed, and new customer orders.</p>
        </div>
        <div className="flex gap-2">
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search..."
            className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm" />
          <select value={action} onChange={(e) => { setAction(e.target.value); setPage(1); }}
            className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm">
            {ACTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
      </div>

      {error && <p className="text-red-500 text-sm">{error}</p>}

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase text-slate-400">
            <tr>
              <th className="px-5 py-3">When</th>
              <th className="px-5 py-3">Who</th>
              <th className="px-5 py-3">Type</th>
              <th className="px-5 py-3">What happened</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const keys = Object.keys(r.changes || {});
              const isOpen = open === r.id;
              return (
                <React.Fragment key={r.id}>
                  <tr className="border-t border-slate-50 align-top">
                    <td className="px-5 py-3 text-slate-500 whitespace-nowrap">{new Date(r.created_at).toLocaleString()}</td>
                    <td className="px-5 py-3 font-semibold text-slate-700">
                      {r.username || 'system'}
                      {r.ip_address && <div className="text-[11px] font-normal text-slate-400">{r.ip_address}</div>}
                    </td>
                    <td className="px-5 py-3">
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full whitespace-nowrap ${BADGE[r.action] || BADGE.login}`}>{r.action_label}</span>
                    </td>
                    <td className="px-5 py-3 text-slate-700">{r.summary}</td>
                    <td className="px-5 py-3 text-right">
                      {keys.length > 0 && (
                        <button onClick={() => setOpen(isOpen ? null : r.id)} className="text-[#1f4d3c] font-bold text-xs inline-flex items-center gap-1">
                          Details {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        </button>
                      )}
                    </td>
                  </tr>
                  {isOpen && (
                    <tr className="bg-slate-50/60">
                      <td colSpan={5} className="px-5 py-3">
                        <ul className="space-y-1 text-xs text-slate-600">
                          {keys.map((k) => (
                            <li key={k}>
                              <span className="font-bold">{k.replace(/_/g, ' ')}:</span>{' '}
                              <span className="text-red-500 line-through">{show(r.changes[k][0])}</span>{' '}
                              <span className="text-slate-400">→</span>{' '}
                              <span className="text-green-600 font-semibold">{show(r.changes[k][1])}</span>
                            </li>
                          ))}
                        </ul>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
            {!loading && rows.length === 0 && (
              <tr><td colSpan={5} className="px-5 py-10 text-center text-slate-400">No activity yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-sm text-slate-500">
        <span>{count} entries</span>
        <div className="flex items-center gap-2">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40">Previous</button>
          <span>Page {page} of {pages}</span>
          <button disabled={page >= pages} onClick={() => setPage(page + 1)} className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40">Next</button>
        </div>
      </div>
    </div>
  );
}
