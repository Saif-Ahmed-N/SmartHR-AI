import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Users, Briefcase, UserCheck, Calendar, TrendingUp } from 'lucide-react';
// IMPORT API_URL
import { API_URL } from '../context/SmartHRContext'; 

const StatCard = ({ title, value, icon: Icon, color }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition-shadow">
    <div className={`p-4 rounded-xl ${color}`}>
      <Icon size={24} className="text-white" />
    </div>
    <div>
      <p className="text-slate-500 text-sm font-medium">{title}</p>
      <h3 className="text-2xl font-bold text-slate-800">{value}</h3>
    </div>
  </div>
);

const HomeDashboard = () => {
  const [stats, setStats] = useState({ active_jobs: 0, total_candidates: 0, shortlisted: 0, interviews: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem('token');
        // USE API_URL
        const res = await axios.get(`${API_URL}/api/dashboard/stats`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        setStats(res.data);
      } catch (e) {
        console.error("Failed to load stats");
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800">Overview</h1>
        <p className="text-slate-500">Welcome back! Here's what's happening in your pipeline.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard title="Active Jobs" value={stats.active_jobs} icon={Briefcase} color="bg-blue-500" />
        <StatCard title="Total Candidates" value={stats.total_candidates} icon={Users} color="bg-indigo-500" />
        <StatCard title="Shortlisted" value={stats.shortlisted} icon={UserCheck} color="bg-emerald-500" />
        <StatCard title="Interviews Set" value={stats.interviews} icon={Calendar} color="bg-purple-500" />
      </div>

      {/* Quick Actions / Recent Activity could go here */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl p-8 text-white relative overflow-hidden">
        <div className="relative z-10">
          <h2 className="text-2xl font-bold mb-2">SmartHR AI Enterprise</h2>
          <p className="text-slate-300 max-w-xl mb-6">
            Your ATS is running in the background. You have {stats.total_candidates} candidates processed automatically this week.
          </p>
          <button className="bg-white text-slate-900 px-6 py-2 rounded-lg font-bold hover:bg-slate-100 transition-colors">
            View Recruitment Pipeline
          </button>
        </div>
        <TrendingUp size={200} className="absolute -right-10 -bottom-10 text-white opacity-5" />
      </div>
    </div>
  );
};

export default HomeDashboard;