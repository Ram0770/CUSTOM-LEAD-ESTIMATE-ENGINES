import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ConfigEditor from '../components/owner/ConfigEditor';
import LeadsTable from '../components/owner/LeadsTable';
import { api } from '../services/api';
import { 
  ShieldCheck, 
  Sliders, 
  Users, 
  LogOut, 
  Globe,
  ExternalLink,
  Layers
} from 'lucide-react';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('config');
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('owner_token');
    if (!token) {
      navigate('/admin/login');
      return;
    }

    try {
      const storedUser = localStorage.getItem('owner_user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (e) {
      setUser({ username: 'admin' });
    }
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await api.logoutAdmin();
    } catch (e) {
      // Ignore
    } finally {
      localStorage.removeItem('owner_token');
      localStorage.removeItem('owner_user');
      navigate('/admin/login');
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f0e6] text-slate-900 flex flex-col">
      {/* Light Admin Navbar */}
      <header className="border-b border-stone-300/80 bg-[#f5f0e6]/90 backdrop-blur-xl sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white flex items-center justify-center shadow-md shadow-emerald-700/20">
              <Layers className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-slate-900 text-base sm:text-lg tracking-tight">
                  Northline Roofing
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 text-[10px] font-extrabold uppercase tracking-widest">
                  Owner Admin
                </span>
              </div>
              <p className="text-xs text-slate-600 hidden sm:block font-medium">
                Hyderabad, Telangana • Live MongoDB Management Panel
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => window.open('/', '_blank')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-stone-300 hover:bg-stone-50 text-slate-700 text-xs font-bold transition-all shadow-sm"
              title="View Public Estimator"
            >
              <Globe className="w-3.5 h-3.5 text-teal-600" />
              <span className="hidden sm:inline">View Estimator</span>
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </button>

            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-100 hover:bg-rose-200 border border-rose-300 text-rose-800 text-xs font-extrabold transition-all"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Admin Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Light Tab Navigation */}
        <div className="flex items-center gap-2 border-b border-stone-300/80 pb-4">
          <button
            onClick={() => setActiveTab('config')}
            className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-extrabold text-xs uppercase tracking-wider transition-all ${
              activeTab === 'config'
                ? 'zippay-button-primary shadow-md'
                : 'bg-white text-slate-600 hover:text-slate-900 hover:bg-stone-50 border border-stone-300'
            }`}
          >
            <Sliders className="w-4 h-4 stroke-[2.5]" />
            Configuration Editor
          </button>

          <button
            onClick={() => setActiveTab('leads')}
            className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-extrabold text-xs uppercase tracking-wider transition-all ${
              activeTab === 'leads'
                ? 'zippay-button-primary shadow-md'
                : 'bg-white text-slate-600 hover:text-slate-900 hover:bg-stone-50 border border-stone-300'
            }`}
          >
            <Users className="w-4 h-4 stroke-[2.5]" />
            Customer Leads
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'config' && <ConfigEditor />}
        {activeTab === 'leads' && <LeadsTable />}
      </main>
    </div>
  );
}
