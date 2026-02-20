
import React, { useState } from 'react';
import { useAppStore } from '../store';
import { Search, Music2, Sparkles, AlertCircle, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Home: React.FC = () => {
  const [url, setUrl] = useState('');
  const analyzeSong = useAppStore(state => state.analyzeSong);
  const error = useAppStore(state => state.error);
  const status = useAppStore(state => state.status);
  const navigate = useNavigate();

  const isAnalyzing = status === 'analyzing';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim() || isAnalyzing) return;
    
    await analyzeSong(url);
    
    const currentState = useAppStore.getState();
    
    if (currentState.status === 'analyzing') {
        const tempId = `analyzing-${Date.now()}`;
        navigate(`/song/${tempId}`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      
      {/* Ambient Background Effects */}
      <div className="absolute top-[-20%] left-[-10%] w-[60vw] h-[60vw] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none animate-pulse-slow" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[60vw] h-[60vw] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none animate-pulse-slow delay-1000" />

      <div className="w-full max-w-xl text-center space-y-8 relative z-10">
        
        {/* Logo / Brand */}
        <div className="flex flex-col items-center space-y-4">
          <div className="relative group">
             <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl blur opacity-40 group-hover:opacity-75 transition duration-1000"></div>
             <div className="relative w-20 h-20 bg-slate-900 rounded-2xl flex items-center justify-center border border-slate-800 shadow-2xl">
                <Music2 className="w-10 h-10 text-indigo-400 group-hover:scale-110 transition-transform duration-300" />
             </div>
          </div>
          
          <div>
            <h1 className="text-5xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white to-slate-400 pb-2">
              Chord Player
            </h1>
            <p className="text-slate-400 text-lg flex items-center justify-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>AI-powered musical companion</span>
              <Sparkles className="w-4 h-4 text-amber-400" />
            </p>
          </div>
        </div>

        {/* Input Card */}
        <div className="bg-slate-900/60 p-1 rounded-2xl border border-slate-800/50 shadow-2xl backdrop-blur-xl transition-all hover:border-slate-700/50">
          <div className="bg-slate-950/50 p-6 rounded-xl">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
                </div>
                <input
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="Paste YouTube URL here..."
                  className="w-full bg-slate-900 border border-slate-800 text-slate-100 text-lg rounded-xl pl-12 pr-4 py-4 focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-600 shadow-inner"
                />
              </div>

              <button
                type="submit"
                disabled={!url.trim() || isAnalyzing}
                className="w-full bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 disabled:from-slate-800 disabled:to-slate-800 disabled:cursor-not-allowed text-white font-semibold text-lg py-4 rounded-xl transition-all shadow-lg shadow-indigo-900/20 active:scale-[0.98] flex items-center justify-center space-x-2"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <span>Analyze Song</span>
                )}
              </button>
            </form>

            {error && (
              <div className="mt-4 p-4 bg-red-950/30 border border-red-900/30 rounded-xl flex items-center gap-3 text-red-400 text-sm animate-in fade-in slide-in-from-top-2">
                 <AlertCircle className="w-5 h-5 shrink-0" />
                 {error}
              </div>
            )}
          </div>
        </div>

        {/* Features / Social Proof */}
        <div className="grid grid-cols-3 gap-6 text-center text-sm text-slate-500 pt-8 border-t border-slate-800/30">
          <div className="hover:text-slate-300 transition-colors cursor-default">
            <span className="block font-bold text-slate-200 text-lg mb-1">98%</span>
            Accuracy
          </div>
          <div className="hover:text-slate-300 transition-colors cursor-default">
            <span className="block font-bold text-slate-200 text-lg mb-1">0ms</span>
            Latency
          </div>
          <div className="hover:text-slate-300 transition-colors cursor-default">
            <span className="block font-bold text-slate-200 text-lg mb-1">Free</span>
            Beta Access
          </div>
        </div>
      </div>
      
      {/* CSS for custom slow pulse */}
      <style>{`
        @keyframes pulse-slow {
          0%, 100% { opacity: 0.1; transform: scale(1); }
          50% { opacity: 0.2; transform: scale(1.1); }
        }
        .animate-pulse-slow {
          animation: pulse-slow 8s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
      `}</style>
    </div>
  );
};
