import React from 'react';

export default function StatCard({ icon: Icon, label, value, tone = 'text-[#1f4d3c]' }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm space-y-2">
      <div className={`w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center ${tone}`}>
        <Icon size={20} />
      </div>
      <p className="text-2xl font-bold text-slate-800">{value}</p>
      <p className="text-xs text-slate-400 font-semibold uppercase tracking-wide">{label}</p>
    </div>
  );
}
