import React from 'react';
import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  LayoutDashboard,
  ListChecks,
  ClipboardList,
  HelpCircle,
  MapPinned,
} from 'lucide-react';

export default function Sidebar() {
  const role = useSelector((s) => s.auth?.user?.role) || 'citizen';
  const isAdmin = role === 'admin';

  const links = [
    { to: '/home', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/issues', icon: MapPinned, label: 'All reports' },
    {
      to: '/my-issues',
      icon: isAdmin ? ClipboardList : ListChecks,
      label: isAdmin ? 'Assigned reports' : 'My reports',
    },
    { to: '/help-settings', icon: HelpCircle, label: 'Help & settings' },
  ];

  const base =
    'flex items-center gap-3 px-4 py-2.5 mx-2.5 rounded-lg text-sm transition-all duration-200';
  const active = 'bg-white/15 text-white font-semibold shadow-sm ring-1 ring-white/20';
  const inactive = 'text-white/70 hover:bg-white/10 hover:text-white';

  return (
    <aside className="w-56 bg-primary text-white flex-shrink-0 min-h-[calc(100vh-3.5rem)] border-r border-white/5">
      <div className="px-5 pt-6 pb-4">
        <p className="text-[10px] uppercase tracking-[0.16em] text-white/40 font-semibold">
          Navigation
        </p>
      </div>
      <nav className="pb-6">
        <ul className="space-y-1">
          {links.map(({ to, icon: Icon, label }) => (
            <li key={to}>
              <NavLink
                to={to}
                className={({ isActive }) => `${base} ${isActive ? active : inactive}`}
              >
                <Icon size={18} className="opacity-80" />
                <span>{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
