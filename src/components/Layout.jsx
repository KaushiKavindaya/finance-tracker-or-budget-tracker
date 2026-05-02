import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Receipt, BarChart2, Settings, UserCircle, Wallet } from 'lucide-react';

const Layout = ({ children }) => {
  const location = useLocation();

  // Navigation Links with Icons
  const navigation = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Transactions', path: '/transactions', icon: Receipt },
    { name: 'Analytics', path: '/analytics', icon: BarChart2 },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <div className="flex h-screen bg-gray-50/50 font-sans text-gray-900 overflow-hidden">
      
      {/* Sidebar (Hidden on very small screens, visible on md and up) */}
      <aside className="w-72 bg-white border-r border-gray-100 flex flex-col hidden md:flex z-10 shadow-sm">
        
        {/* Logo Section */}
        <div className="p-8 flex items-center gap-3">
          <div className="bg-black text-white p-2 rounded-xl">
            <Wallet size={24} />
          </div>
          <h1 className="text-2xl font-black tracking-tight text-gray-900">
            FinTracker<span className="text-purple-600">.</span>
          </h1>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 px-4 space-y-2 mt-4">
          {navigation.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;

            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center gap-4 px-4 py-4 rounded-2xl font-bold transition-all duration-200 ${
                  isActive
                    ? 'bg-gray-900 text-white shadow-lg shadow-gray-200 translate-x-1'
                    : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <Icon size={20} className={isActive ? 'text-purple-400' : 'text-gray-400'} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* User Profile Section (Bottom of Sidebar) */}
        <div className="p-6 border-t border-gray-50 m-4 rounded-[24px] bg-gray-50">
          <div className="flex items-center gap-3">
            <UserCircle size={36} className="text-gray-400" />
            <div>
              <p className="text-sm font-black text-gray-800">Demo User</p>
              <p className="text-xs font-bold text-gray-400">Dev Mode Active</p>
            </div>
          </div>
        </div>

      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto relative">
        {/* Mobile Header (Only shows on small screens) */}
        <header className="md:hidden bg-white p-4 border-b border-gray-100 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-2">
            <div className="bg-black text-white p-1.5 rounded-lg">
              <Wallet size={20} />
            </div>
            <h1 className="text-xl font-black tracking-tight">FinTracker.</h1>
          </div>
          {/* A simple mobile nav alternative could go here, for now it's just a header */}
        </header>

        {/* The actual page content is injected here */}
        <div className="h-full">
          {children}
        </div>
      </main>

    </div>
  );
};

export default Layout;