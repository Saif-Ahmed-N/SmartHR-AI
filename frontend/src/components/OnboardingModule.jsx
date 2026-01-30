import React, { useState } from 'react';
import axios from 'axios';
import { Loader2, BookOpen, Layers, CheckSquare, ArrowRight } from 'lucide-react';
// IMPORT API_URL
import { useSmartHR, API_URL } from '../context/SmartHRContext';

const OnboardingModule = () => {
  const { onboardingState, setOnboardingState } = useSmartHR();
  const [loading, setLoading] = useState(false);

  const handleGen = async () => {
    if (!onboardingState.role) return alert("Enter Target Role");
    setLoading(true);
    try {
      // USE API_URL
      const res = await axios.post(`${API_URL}/api/onboarding/checklist`, onboardingState, { 
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } 
      });
      setOnboardingState(p => ({ ...p, checklist: res.data.checklist }));
    } catch(e) { alert("Generation Failed"); }
    setLoading(false);
  };

  const renderChecklist = (text) => {
    if (!text) return null;
    return text.split('\n').map((line, idx) => {
      // 1. Detect Headers (## Step X)
      if (line.trim().startsWith('##')) {
        return (
          <div key={idx} className="flex items-center gap-3 mt-8 mb-4 pb-2 border-b border-slate-200">
             <div className="bg-blue-100 text-blue-700 p-1.5 rounded"><Layers size={16}/></div>
             <h3 className="text-base font-bold text-slate-800">{line.replace(/#/g, '').trim()}</h3>
          </div>
        );
      }
      // 2. Detect Tasks (- [ ])
      if (line.includes('[ ]') || line.trim().startsWith('- ')) {
        const clean = line.replace(/-\s*\[\s*\]/g, '').replace(/-\s+/, '').trim();
        if(!clean) return null;
        return (
          <div key={idx} className="group flex items-start gap-3 mb-2 p-3 bg-white border border-slate-200 rounded-md hover:border-blue-300 hover:shadow-sm transition-all cursor-pointer">
            <div className="mt-0.5 text-slate-300 group-hover:text-blue-500 transition-colors"><CheckSquare size={18}/></div>
            <p className="text-sm text-slate-600 leading-snug font-medium">{clean}</p>
          </div>
        );
      }
      return null;
    });
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-140px)] flex flex-col gap-6">
      <div className="card p-5 bg-white flex items-end gap-4 shadow-sm">
        <div className="flex-1">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5 block">Role</label>
          <input className="input-field" placeholder="e.g. Senior Accountant" value={onboardingState.role} onChange={e => setOnboardingState(p => ({...p, role: e.target.value}))} />
        </div>
        <div className="flex-1">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5 block">Department</label>
          <input className="input-field" placeholder="e.g. Finance" value={onboardingState.department} onChange={e => setOnboardingState(p => ({...p, department: e.target.value}))} />
        </div>
        <button onClick={handleGen} disabled={loading} className="btn-primary px-8 h-[42px] min-w-[140px]">
          {loading ? <Loader2 className="animate-spin" size={18}/> : <span className="flex items-center gap-2">Generate <ArrowRight size={16}/></span>}
        </button>
      </div>

      <div className="flex-1 overflow-hidden card bg-slate-50 border-slate-200 relative">
        {loading && (
          <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center">
            <Loader2 size={40} className="text-blue-600 animate-spin mb-3"/>
            <p className="font-bold text-slate-600">Building Roadmap...</p>
          </div>
        )}
        
        {onboardingState.checklist ? (
          <div className="h-full overflow-y-auto custom-scrollbar p-8">
             <div className="max-w-2xl mx-auto">
                <div className="mb-6 text-center">
                   <h2 className="text-xl font-bold text-slate-900">Onboarding Plan</h2>
                   <p className="text-sm text-slate-500">Structured Roadmap for {onboardingState.role}</p>
                </div>
                {renderChecklist(onboardingState.checklist)}
             </div>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-60">
             <BookOpen size={64} className="mb-4 text-slate-300"/>
             <p className="font-semibold text-sm">Enter role details to generate checklist</p>
          </div>
        )}
      </div>
    </div>
  );
};
export default OnboardingModule;