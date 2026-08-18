import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import PublicEstimator from './components/estimator/PublicEstimator';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import { Shield, Layers } from 'lucide-react';

function AppLayout() {
  return (
    <div className="min-h-screen bg-[#f5f0e6] text-slate-900 flex flex-col font-sans relative">
      {/* Light Header */}
      <header className="sticky top-0 z-50 px-4 py-4 backdrop-blur-xl bg-[#f5f0e6]/85 border-b border-stone-300/60 shadow-sm">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 flex items-center justify-center shadow-md shadow-emerald-700/20 group-hover:scale-105 transition-all">
              <Layers className="w-5 h-5 text-white stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg tracking-tight text-slate-900 group-hover:text-emerald-700 transition-colors">
                  Northline Roofing
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-300">
                  Engine v3.0
                </span>
              </div>
              <span className="text-[11px] text-slate-500 block -mt-0.5 font-medium">
                Hyderabad, Telangana
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-stone-50 border border-stone-300 text-slate-700 hover:text-slate-900 font-bold text-xs sm:text-sm transition-all shadow-sm"
            >
              <Shield className="w-4 h-4 text-emerald-600" />
              <span>Owner Panel</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <PublicEstimator />
      </main>

      {/* Light Footer */}
      <footer className="border-t border-stone-300/60 py-8 mt-12 bg-[#ede6d8]/60 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-600 font-medium">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></div>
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
