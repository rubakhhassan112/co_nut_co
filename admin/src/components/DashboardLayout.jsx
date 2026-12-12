import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Package, Tags, ShoppingBag, Wallet, Settings as SettingsIcon, History, UserPlus, LogOut, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useOrderAlerts } from '../hooks/useOrderAlerts';

const navItems = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/products', label: 'Products', icon: Package },
  { to: '/categories', label: 'Categories', icon: Tags },
  { to: '/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/finance', label: 'Finance', icon: Wallet },
  { to: '/settings', label: 'Settings', icon: SettingsIcon },
  { to: '/activity', label: 'Activity', icon: History, adminOnly: true },
  { to: '/register', label: 'Add team member', icon: UserPlus, adminOnly: true },
];

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pending, toasts, dismiss } = useOrderAlerts();
  const items = navItems.filter((i) => !i.adminOnly || user?.is_admin);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-[#f6f5f2]">
      <aside className="w-64 bg-[#1f4d3c] text-white flex flex-col shrink-0">
        <div className="px-6 py-6 border-b border-white/10">
          <h1 className="font-bold text-lg leading-tight">co nut & co</h1>
          <p className="text-xs text-white/60">Inventory Portal</p>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          {items.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive ? 'bg-white/15 text-white' : 'text-white/70 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon size={18} />
              {label}
              {to === '/orders' && pending > 0 && (
                <span className="ml-auto bg-amber-400 text-[#1f4d3c] text-[11px] font-extrabold px-2 py-0.5 rounded-full">{pending}</span>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="px-4 py-4 border-t border-white/10 space-y-3">
          <div className="text-xs text-white/60">
            Signed in as <span className="text-white font-semibold">{user?.username}</span>
            {user?.role && <span className="ml-1 uppercase text-[10px] bg-white/15 px-1.5 py-0.5 rounded">{user.role}</span>}
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 justify-center text-sm font-semibold bg-white/10 hover:bg-white/20 rounded-xl py-2 transition-colors"
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-6 py-8">
          <Outlet />
        </div>
      </main>

      <div className="fixed bottom-4 right-4 z-50 space-y-2 w-80">
        {toasts.map((t) => (
          <div key={t.id} className="bg-white border border-amber-200 shadow-lg rounded-xl p-3 text-sm text-slate-700 flex gap-2 items-start">
            <NavLink to="/orders" onClick={() => dismiss(t.id)} className="flex-1 font-semibold">{t.text}</NavLink>
            <button onClick={() => dismiss(t.id)} className="text-slate-400 hover:text-slate-700"><X size={14} /></button>
          </div>
        ))}
      </div>
    </div>
  );
}
