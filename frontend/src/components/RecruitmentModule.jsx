import React from 'react';
import axios from 'axios';
import { Loader2, Briefcase, MapPin, Clock, FileText, CheckCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
// IMPORT API_URL
import { useSmartHR, API_URL } from '../context/SmartHRContext';

const RecruitmentModule = () => {
  const { recruitmentState, setRecruitmentState } = useSmartHR();
  const { formData, generatedJob, loading } = recruitmentState;

  const handleCreate = async () => {
    if (!formData.title || !formData.location) return alert("Please fill in role details");
    setRecruitmentState(p => ({ ...p, loading: true }));
    try {
      // USE API_URL
      const res = await axios.post(`${API_URL}/api/jobs/create`, formData, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      setRecruitmentState(p => ({ ...p, generatedJob: res.data, loading: false }));
    } catch { 
      alert("Generation Failed"); 
      setRecruitmentState(p => ({ ...p, loading: false })); 
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[calc(100vh-140px)]">
      
      {/* LEFT: Input Form */}
      <div className="lg:col-span-1 flex flex-col gap-6">
        <div className="card p-6 flex flex-col gap-5 h-full">
          <div>
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-1">
              <Briefcase size={20} className="text-blue-600"/> New Requisition
            </h2>
            <p className="text-xs text-slate-500">Define the role to auto-generate a JD.</p>
          </div>
          
          <div className="space-y-4 flex-1">
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1.5 mb-1.5">
                <Briefcase size={12}/> Job Title
              </label>
              <input 
                className="input-field" 
                placeholder="e.g. Senior Backend Engineer" 
                value={formData.title}
                onChange={e => setRecruitmentState(p => ({...p, formData: {...p.formData, title: e.target.value}}))} 
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1.5 mb-1.5">
                <MapPin size={12}/> Location
              </label>
              <input 
                className="input-field" 
                placeholder="e.g. Remote / New York" 
                value={formData.location}
                onChange={e => setRecruitmentState(p => ({...p, formData: {...p.formData, location: e.target.value}}))} 
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1.5 mb-1.5">
                <Clock size={12}/> Experience / Level
              </label>
              <input 
                className="input-field" 
                placeholder="e.g. 5+ Years, Mid-Senior" 
                value={formData.experience}
                onChange={e => setRecruitmentState(p => ({...p, formData: {...p.formData, experience: e.target.value}}))} 
              />
            </div>
          </div>

          <button onClick={handleCreate} disabled={loading} className="btn-primary w-full py-3 mt-auto">
            {loading ? <Loader2 className="animate-spin" size={18}/> : "Generate Description"}
          </button>
        </div>
      </div>

      {/* RIGHT: Document Preview */}
      <div className="lg:col-span-2 h-full overflow-hidden">
        <div className="card h-full flex flex-col bg-slate-50 border-slate-200">
          <div className="px-6 py-4 bg-white border-b border-slate-200 flex justify-between items-center">
            <h3 className="text-sm font-bold text-slate-700 flex items-center gap-2">
              <FileText size={16} className="text-slate-400"/> Job Description Preview
            </h3>
            {generatedJob && <span className="badge-success flex items-center gap-1"><CheckCircle size={10}/> Saved</span>}
          </div>
          
          <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
            {generatedJob ? (
              <div className="max-w-3xl mx-auto bg-white p-8 border border-slate-200 shadow-sm rounded-sm">
                <div className="prose prose-sm max-w-none text-slate-800">
                  <ReactMarkdown>{generatedJob.description}</ReactMarkdown>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-60">
                <FileText size={64} className="mb-4 text-slate-300"/>
                <p className="font-semibold text-sm">Enter details to generate a professional JD</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
export default RecruitmentModule;