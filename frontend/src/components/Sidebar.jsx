import React from 'react';
import { Briefcase, MessageSquare, BookOpen, Mic } from 'lucide-react';

const Sidebar = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'recruitment', label: 'Recruitment', icon: <Briefcase size={20} /> },
    { id: 'communication', label: 'Communication', icon: <MessageSquare size={20} /> },
    { id: 'onboarding', label: 'Onboarding', icon: <BookOpen size={20} /> },
    { id: 'meetings', label: 'Meetings', icon: <Mic size={20} /> },
  ];

  return (
    <div className="w-64 bg-slate-900 text-white min-h-screen p-4">
      <h1 className="text-2xl font-bold mb-8 text-blue-400 pl-2">SmartHR AI</h1>
      <nav>
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex items-center w-full p-3 mb-2 rounded-lg transition-colors ${
              activeTab === item.id 
                ? 'bg-blue-600 text-white' 
                : 'hover:bg-slate-800 text-slate-300'
            }`}
          >
            <span className="mr-3">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>
    </div>
  );
};

export default Sidebar;