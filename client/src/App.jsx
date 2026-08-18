import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import PublicEstimator from './components/estimator/PublicEstimator';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import { Shield, Home } from 'lucide-react';

function AppLayout() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Public Header */}
      <header className="border-b border-slate-800/80 bg-slate-900/60 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center shadow-lg shadow-sky-600/20 group-hover:scale-105 transition-transform">
              <Home className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-extrabold text-lg text-white tracking-tight group-hover:text-sky-400 transition-colors">
                Northline Roofing
              </span>
              <span className="text-xs text-slate-400 block -mt-0.5 font-medium">
                Columbus, OH
              </span>
            </div>
          </Link>

          <Link
            to="/admin/login"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white font-semibold text-xs sm:text-sm transition-all"
          >
            <Shield className="w-4 h-4 text-sky-400" />
            Owner Access
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <PublicEstimator />
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 py-6 text-center text-xs text-slate-500">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>© {new Date().getFullYear()} Northline Roofing & Exteriors. All rights reserved.</p>
          <p className="text-slate-600">Config-Driven Roofing Estimation Engine</p>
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
