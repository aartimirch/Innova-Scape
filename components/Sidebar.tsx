import React from 'react';
import { LayoutDashboard, CheckSquare, Calendar, Sparkles, HardHat } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const Sidebar: React.FC = () => {
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  const navItems = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/rooms', label: 'Room Management', icon: CheckSquare },
    { path: '/schedule', label: 'Cleaner Schedule', icon: Calendar },
    { path: '/cleaner-portal', label: 'Cleaner Portal', icon: HardHat },
  ];

  return (
    <div className="w-64 bg-slate-900 text-white min-h-screen flex flex-col fixed left-0 top-0 h-full z-10 shadow-xl">
      <div className="p-6 flex items-center space-x-3 border-b border-slate-700">
        <div className="bg-blue-500 p-2 rounded-lg">
          <Sparkles size={24} className="text-white" />
        </div>
        <h1 className="text-xl font-bold tracking-tight">ScapeClean</h1>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-2">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
              isActive(item.path)
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <item.icon size={20} className={isActive(item.path) ? 'text-white' : 'text-slate-400 group-hover:text-white'} />
            <span className="font-medium">{item.label}</span>
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-700">
        <div className="text-xs text-slate-500 text-center">
          v1.1.0 • Scape Contract
        </div>
      </div>
    </div>
  );
};

export default Sidebar;