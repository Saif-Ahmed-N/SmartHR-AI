import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { Briefcase, MessageSquare, LogOut, FileText, Users, BookOpen, Mic, Bell, Settings } from 'lucide-react';
import { useSmartHR } from '../context/SmartHRContext';

const DashboardLayout = () => {
  const navigate = useNavigate();
  const { resetState } = useSmartHR();

  const handleLogout = () => {
    localStorage.removeItem('token');
    resetState();
    navigate('/login');
  };

  const navItems = [
    // Removed "Overview" as requested
    { path: '/recruitment', label: 'Recruitment', icon: <Briefcase size={18} /> },
    { path: '/ats', label: 'Resume Screener', icon: <Users size={18} /> },
    { path: '/communication', label: 'Communication', icon: <MessageSquare size={18} /> },
    { path: '/onboarding', label: 'Onboarding', icon: <BookOpen size={18} /> },
    { path: '/meetings', label: 'Meetings', icon: <Mic size={18} /> },
  ];

  return (
    <div className="flex h-screen bg-[#f1f5f9] font-sans overflow-hidden">
      
      {/* SIDEBAR: High Contrast Dark Mode (Enterprise Standard) */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col shadow-xl z-20">
        <div className="h-16 flex items-center px-6 border-b border-slate-800 bg-slate-950">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white font-bold text-lg">I</div>
            <span className="font-bold text-white text-lg tracking-tight">Infinitetechai</span>
          </div>
        </div>

        <nav className="flex-1 px-3 py-6 space-y-1">
          <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2">Modules</p>
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `
                flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all duration-200
                ${isActive 
                  ? 'bg-blue-600 text-white shadow-md' 
                  : 'hover:bg-slate-800 hover:text-white text-slate-400'}
              `}
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800 bg-slate-950">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2 text-rose-400 hover:bg-slate-900 hover:text-rose-300 w-full rounded-md transition-all text-xs font-bold uppercase tracking-wide"
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col h-full relative">
        
        {/* HEADER: White, Clean, Structured */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 z-10 shadow-sm">
          <div className="flex items-center gap-2 text-slate-400">
            <Settings size={16} />
            <span className="text-xs font-semibold uppercase tracking-wide">Enterprise Workspace / HR</span>
          </div>
          
          <div className="flex items-center gap-4">
             <button className="text-slate-400 hover:text-slate-600 transition-colors">
               <Bell size={20} />
             </button>
             <div className="h-6 w-px bg-slate-200"></div>
             <div className="flex items-center gap-3">
               <div className="text-right hidden md:block">
                 <p className="text-sm font-bold text-slate-800 leading-none">Admin User</p>
                 <p className="text-[10px] text-slate-500 font-medium">HR Manager</p>
               </div>
               <div className="w-9 h-9 bg-slate-100 rounded border border-slate-200 flex items-center justify-center text-slate-600 font-bold text-sm">
                 HR
               </div>
             </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="flex-1 overflow-y-auto p-6 scroll-smooth">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;