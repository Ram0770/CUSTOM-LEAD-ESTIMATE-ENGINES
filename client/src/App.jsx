import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import PublicEstimator from './components/estimator/PublicEstimator';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import { Shield, Sparkles, Home, Layers } from 'lucide-react';

function AppLayout() {
  return (
    <div className="min-h-screen text-slate-100 flex flex-col font-sans relative">
      {/* Zippay Floating Header */}
      <header className="sticky top-0 z-50 px-4 py-4 backdrop-blur-xl bg-[rgba(7,10,18,0.75)] border-b border-white/5">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-all">
              <Layers className="w-5 h-5 text-slate-950 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg tracking-tight text-white group-hover:text-emerald-400 transition-colors">
                  Northline Roofing
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Engine v3.0
                </span>
              </div>
              <span className="text-[11px] text-slate-400 block -mt-0.5 font-medium">
                Columbus, OH
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-white/10 text-slate-200 hover:text-white font-semibold text-xs sm:text-sm transition-all shadow-md hover:border-emerald-500/30"
            >
              <Shield className="w-4 h-4 text-emerald-400" />
              <span>Owner Panel</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <PublicEstimator />
      </main>

      {/* Zippay Footer */}
      <footer className="border-t border-white/5 py-8 mt-12 bg-slate-950/60 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
            <span>Config-Driven Roofing Engine • Northline Roofing & Exteriors</span>
          </div>
          <p>© {new Date().getFullYear()} Northline Roofing & Exteriors. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AppLayout />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}
