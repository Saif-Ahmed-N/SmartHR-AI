import React, { useState } from 'react';
import axios from 'axios';
import { Send, Loader2, Copy, CheckCircle, Edit3, MessageSquare } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
// IMPORT API_URL
import { useSmartHR, API_URL } from '../context/SmartHRContext'; 

const CommunicationModule = () => {
  const { commState, setCommState } = useSmartHR();
  const [loading, setLoading] = useState(false);

  const handleGen = async () => {
    if (!commState.recipient || !commState.topic) return alert("Please fill in Recipient and Topic");
    
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        alert("Session expired. Please log in again.");
        window.location.href = '/login';
        return;
      }

      // USE API_URL HERE
      const res = await axios.post(`${API_URL}/api/communication/draft-email`, {
        recipient: commState.recipient,
        topic: commState.topic,
        tone: commState.tone || "Professional"
      }, { 
        headers: { 'Authorization': `Bearer ${token}` } 
      });
      
      setCommState(p => ({ ...p, generatedEmail: res.data.email_draft }));
    } catch (error) {
      console.error(error);
      alert("Error: " + (error.response?.status === 401 ? "Unauthorized" : "Generation failed"));
    }
    setLoading(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-[calc(100vh-140px)]">
      {/* ... (Rest of the JSX remains exactly the same) ... */}
      
      {/* LEFT: Composer */}
      <div className="card p-6 flex flex-col gap-6 h-full">
        <div className="border-b border-slate-100 pb-4">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Edit3 size={20} className="text-blue-600"/> Compose Email
          </h2>
        </div>
        
        <div className="space-y-5 flex-1 overflow-y-auto pr-2">
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5 block">Recipient</label>
            <input 
              className="input-field" 
              placeholder="e.g. Hiring Manager" 
              value={commState.recipient} 
              onChange={e => setCommState(p => ({...p, recipient: e.target.value}))} 
            />
          </div>
          
          <div className="flex-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5 block">Topic / Context</label>
            <textarea 
              className="input-field h-40 resize-none leading-relaxed" 
              placeholder="Describe the purpose of this email..." 
              value={commState.topic} 
              onChange={e => setCommState(p => ({...p, topic: e.target.value}))} 
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5 block">Tone</label>
            <div className="grid grid-cols-3 gap-2">
              {['Professional', 'Empathetic', 'Direct'].map(t => (
                <button 
                  key={t}
                  onClick={() => setCommState(p => ({...p, tone: t}))}
                  className={`py-2 text-xs font-bold rounded border transition-all ${commState.tone === t ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button onClick={handleGen} disabled={loading} className="btn-primary w-full py-3 mt-auto">
          {loading ? <Loader2 className="animate-spin" size={18}/> : <><Send size={16}/> Generate Draft</>}
        </button>
      </div>

      {/* RIGHT: Result (With Loading Overlay) */}
      <div className="card bg-slate-50 border-slate-200 flex flex-col overflow-hidden h-full relative">
        
        {/* Loading Overlay */}
        {loading && (
          <div className="absolute inset-0 bg-white/90 z-20 flex flex-col items-center justify-center backdrop-blur-sm">
            <Loader2 size={40} className="text-blue-600 animate-spin mb-4"/>
            <h3 className="text-lg font-bold text-slate-800">Drafting Email...</h3>
            <p className="text-sm text-slate-500">Applying {commState.tone || 'Professional'} Tone</p>
          </div>
        )}

        {commState.generatedEmail ? (
          <>
            <div className="px-5 py-3 bg-white border-b border-slate-200 flex justify-between items-center">
               <span className="text-xs font-bold text-emerald-600 uppercase flex items-center gap-1">
                 <CheckCircle size={14}/> Draft Ready
               </span>
               <button onClick={() => navigator.clipboard.writeText(commState.generatedEmail)} className="text-slate-500 hover:text-blue-600 text-xs font-bold flex items-center gap-1 transition-colors">
                 <Copy size={12}/> Copy
               </button>
            </div>
            <div className="flex-1 overflow-y-auto p-8">
               <div className="bg-white p-8 border border-slate-200 shadow-sm rounded-sm min-h-full">
                 <div className="prose prose-sm text-slate-800 whitespace-pre-wrap font-sans">
                   <ReactMarkdown>{commState.generatedEmail}</ReactMarkdown>
                 </div>
               </div>
            </div>
          </>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-60">
            <MessageSquare size={64} className="mb-4 text-slate-300"/>
            <p className="font-semibold text-sm">Draft will appear here</p>
          </div>
        )}
      </div>
    </div>
  );
};
export default CommunicationModule;