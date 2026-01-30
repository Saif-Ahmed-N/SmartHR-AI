import React, { useState } from 'react';
import axios from 'axios';
import { Loader2, Mic, UploadCloud, FileText, PlayCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
// IMPORT API_URL
import { API_URL } from '../context/SmartHRContext'; 

const MeetingModule = () => {
  const [file, setFile] = useState(null);
  const [transcript, setTranscript] = useState("");
  const [loading, setLoading] = useState(false);

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error("No token");

      const fd = new FormData(); 
      fd.append('file', file);
      
      // USE API_URL
      const res = await axios.post(`${API_URL}/api/meetings/transcribe`, fd, { 
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data' 
        } 
      });
      setTranscript(res.data.transcript);
    } catch (e) { 
      alert("Transcription Failed: " + (e.response?.status === 401 ? "Session Expired" : "Error")); 
    }
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-140px)] flex flex-col gap-6">
      
      {!transcript ? (
        <div className="flex-1 flex flex-col items-center justify-center">
          <div className="card p-12 w-full max-w-lg text-center border-dashed border-2 border-slate-300 bg-slate-50 hover:bg-white hover:border-blue-400 transition-all">
            <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <Mic size={32}/>
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Upload Meeting Recording</h2>
            <p className="text-sm text-slate-500 mb-8">Supports MP3, WAV, M4A (Max 25MB)</p>
            
            <input type="file" id="audio-upload" className="hidden" onChange={e => setFile(e.target.files[0])} />
            <label htmlFor="audio-upload" className="btn-secondary w-full justify-center py-3 mb-4 cursor-pointer">
              {file ? file.name : "Select Audio File"}
            </label>
            
            <button onClick={handleUpload} disabled={!file || loading} className="btn-primary w-full justify-center py-3">
              {loading ? <Loader2 className="animate-spin" size={18}/> : <><UploadCloud size={18}/> Start Transcription</>}
            </button>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col gap-6 h-full overflow-hidden">
           <div className="card p-4 flex justify-between items-center bg-white">
              <div className="flex items-center gap-3">
                 <div className="bg-emerald-100 text-emerald-600 p-2 rounded-full"><PlayCircle size={20}/></div>
                 <div>
                    <h3 className="font-bold text-slate-800 text-sm">Transcription Complete</h3>
                    <p className="text-xs text-slate-500">{file?.name}</p>
                 </div>
              </div>
              <button onClick={() => setTranscript("")} className="text-xs font-bold text-slate-400 hover:text-slate-600">Upload New</button>
           </div>
           
           <div className="card flex-1 bg-white overflow-hidden flex flex-col">
              <div className="px-6 py-4 border-b border-slate-100">
                 <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wide flex items-center gap-2"><FileText size={14}/> Transcript Output</h3>
              </div>
              <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                 <div className="prose prose-sm text-slate-700 max-w-none">
                    <ReactMarkdown>{transcript}</ReactMarkdown>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};
export default MeetingModule;