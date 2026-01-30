import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Loader2, Upload, Filter, Mail, CheckCircle, XCircle, FileText, User, RefreshCw, Copy } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { useSmartHR } from '../context/SmartHRContext';

const ATSModule = () => {
  const { atsState, setAtsState } = useSmartHR();
  const { jobs, candidates, loading } = atsState;
  
  const [files, setFiles] = useState(null);
  const [activeCandidate, setActiveCandidate] = useState(null);
  
  // Local state for immediate UI feedback
  const [emailDraft, setEmailDraft] = useState("");
  const [emailLoading, setEmailLoading] = useState(false);

  useEffect(() => { if (atsState.jobs.length === 0) fetchJobs(); }, []);

  const fetchJobs = async () => {
    try {
      const res = await axios.get('http://localhost:8000/api/jobs', { 
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } 
      });
      setAtsState(p => ({ ...p, jobs: res.data }));
    } catch (e) {
      console.error("Job Fetch Error:", e);
    }
  };

  const handleUpload = async () => {
    if(!files || !atsState.selectedJobId) return alert("Please select a Job and add Resume files.");
    
    setAtsState(p => ({ ...p, loading: true }));
    const fd = new FormData();
    fd.append('job_id', atsState.selectedJobId);
    for (let f of files) fd.append('files', f);
    
    try {
      await axios.post('http://localhost:8000/api/ats/upload-bulk', fd, { 
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } 
      });
      fetchCandidates(atsState.selectedJobId);
      alert("Analysis Complete");
    } catch(e) { 
      alert("Upload Failed. Check backend console."); 
    }
    setAtsState(p => ({ ...p, loading: false }));
  };

  const fetchCandidates = async (id) => {
    try {
      const res = await axios.get(`http://localhost:8000/api/jobs/${id}/candidates`, { 
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } 
      });
      setAtsState(p => ({ 
        ...p, 
        selectedJobId: id, 
        candidates: res.data.sort((a,b) => b.match_score - a.match_score) 
      }));
    } catch (e) {
      console.error("Candidate Fetch Error:", e);
    }
  };

  const handleCandidateClick = (candidate) => {
    setActiveCandidate(candidate);
    setEmailDraft(""); // Clear previous email to avoid confusion
  };

  const updateStatus = async (status) => {
    if (!activeCandidate) return;
    setEmailLoading(true);
    
    try {
      // 1. Call Backend
      const res = await axios.post(`http://localhost:8000/api/candidates/${activeCandidate.id}/status`, 
        { status }, 
        { headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } }
      );
      
      // 2. Update Local State
      setActiveCandidate(prev => ({ ...prev, status: status }));
      setEmailDraft(res.data.email_draft);

      // 3. Update Global List (so the list view reflects the new status)
      const updatedList = candidates.map(c => 
        c.id === activeCandidate.id ? { ...c, status: status } : c
      );
      setAtsState(p => ({ ...p, candidates: updatedList }));

    } catch(e) { 
      console.error(e);
      alert("Status Update Failed"); 
    }
    setEmailLoading(false);
  };

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col gap-6">
      
      {/* --- Top Control Bar --- */}
      <div className="card flex items-center justify-between py-4 px-6">
        <div className="flex items-center gap-4 flex-1">
          <div className="bg-blue-50 p-2 rounded-lg text-blue-600"><Filter size={20}/></div>
          <select 
            className="input-field max-w-xs font-bold text-slate-700"
            onChange={e => fetchCandidates(e.target.value)}
          >
            <option value="">-- Select Active Pipeline --</option>
            {jobs.map(j => <option key={j.id} value={j.id}>{j.title}</option>)}
          </select>
        </div>
        <div className="flex items-center gap-3">
          <input type="file" multiple id="resumes" className="hidden" onChange={e => setFiles(e.target.files)} />
          <label htmlFor="resumes" className="btn-secondary cursor-pointer text-xs flex items-center gap-2">
            <Upload size={14}/> {files ? `${files.length} Files` : "Add Resumes"}
          </label>
          <button onClick={handleUpload} disabled={loading} className="btn-primary">
            {loading ? <Loader2 className="animate-spin" size={16}/> : <RefreshCw size={16}/>}
            Run Analysis
          </button>
        </div>
      </div>

      <div className="flex-1 flex gap-6 overflow-hidden">
        
        {/* --- Left: Candidate List --- */}
        <div className="w-1/3 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
          <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
            <h3 className="font-bold text-slate-700 text-sm">Candidates</h3>
            <span className="bg-slate-200 text-slate-600 px-2 py-0.5 rounded text-xs font-bold">{candidates.length}</span>
          </div>
          <div className="overflow-y-auto flex-1 p-2 space-y-2">
            {candidates.map(c => (
              <div 
                key={c.id} 
                onClick={() => handleCandidateClick(c)} 
                className={`p-4 rounded-lg border cursor-pointer transition-all hover:shadow-md ${activeCandidate?.id === c.id ? 'border-blue-500 bg-blue-50/50 ring-1 ring-blue-500' : 'border-slate-100 bg-white hover:border-blue-200'}`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm">{c.name}</h4>
                    <p className="text-xs text-slate-500 mt-1">{c.email}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className={`text-xs font-extrabold ${c.match_score >= 80 ? 'text-emerald-600' : 'text-amber-600'}`}>{c.match_score}% Match</span>
                    <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                        c.status === 'Shortlisted' ? 'bg-emerald-100 text-emerald-700' :
                        c.status === 'Rejected' ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-500'
                    }`}>{c.status}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* --- Right: Detail View (Split Layout) --- */}
        <div className="w-2/3 bg-slate-50/50 rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
          {activeCandidate ? (
            <div className="flex flex-col h-full">
              
              {/* 1. Header & Actions (Fixed Top) */}
              <div className="p-6 bg-white border-b border-slate-200 flex justify-between items-center shadow-sm z-10">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-slate-800 rounded-full flex items-center justify-center text-white font-bold text-lg">
                    {activeCandidate.name.charAt(0)}
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">{activeCandidate.name}</h2>
                    <p className="text-xs text-slate-500 font-medium">Applied for {jobs.find(j => j.id == activeCandidate.job_id)?.title}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => updateStatus("Shortlisted")} className="btn-primary bg-emerald-600 hover:bg-emerald-700 border-none">
                    <CheckCircle size={16}/> Shortlist
                  </button>
                  <button onClick={() => updateStatus("Rejected")} className="btn-secondary text-rose-600 hover:bg-rose-50 hover:border-rose-200">
                    <XCircle size={16}/> Reject
                  </button>
                </div>
              </div>

              {/* 2. Scrollable Content Area */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                
                {/* AI Assessment Card */}
                <div className="bg-white p-5 rounded-lg border border-blue-100 shadow-sm relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase mb-3 flex items-center gap-2">
                    <FileText size={14} className="text-blue-500"/> AI Assessment
                  </h4>
                  <div className="prose prose-sm max-w-none text-slate-600">
                    <ReactMarkdown>
                      {activeCandidate.analysis ? JSON.parse(activeCandidate.analysis).analysis : "Analysis pending..."}
                    </ReactMarkdown>
                  </div>
                </div>

                {/* Email Draft Card (Outlook Style) */}
                {emailLoading ? (
                  <div className="py-12 flex flex-col items-center justify-center text-slate-400">
                    <Loader2 size={32} className="animate-spin mb-3 text-blue-600"/>
                    <p className="text-sm font-semibold animate-pulse">Drafting Professional Email...</p>
                  </div>
                ) : emailDraft && (
                  <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden animate-fadeIn">
                     {/* Email Header */}
                     <div className="bg-slate-50 px-5 py-3 border-b border-slate-100 flex justify-between items-center">
                        <span className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2">
                          <Mail size={14}/> 
                          {activeCandidate.status === 'Shortlisted' ? 'Invitation Draft' : 'Rejection Draft'}
                        </span>
                        <button onClick={() => navigator.clipboard.writeText(emailDraft)} className="text-blue-600 text-xs font-bold hover:underline flex items-center gap-1">
                          <Copy size={12}/> Copy Text
                        </button>
                     </div>
                     
                     {/* Email Body */}
                     <div className="p-6 text-sm text-slate-800 font-sans leading-relaxed whitespace-pre-wrap">
                        {emailDraft}
                     </div>
                     
                     {/* Email Footer Action */}
                     <div className="px-5 py-3 bg-slate-50 border-t border-slate-100">
                        <button className="w-full btn-primary bg-blue-600 hover:bg-blue-700">
                          Send via Outlook
                        </button>
                     </div>
                  </div>
                )}
              </div>

            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-400">
              <User size={64} className="mb-4 opacity-20"/>
              <p className="font-semibold">Select a candidate to view details</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ATSModule;