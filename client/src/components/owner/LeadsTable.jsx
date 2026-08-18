import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { 
  Users, 
  Search, 
  ChevronDown, 
  ChevronUp, 
  Loader2, 
  Calendar, 
  Phone, 
  Mail, 
  FileText,
  AlertCircle
} from 'lucide-react';

export default function LeadsTable() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getAdminLeads();
      if (res.success && Array.isArray(res.data)) {
        setLeads(res.data);
      } else {
        setError('Failed to retrieve customer leads.');
      }
    } catch (err) {
      setError(err.message || 'Error loading leads table.');
    } finally {
      setLoading(false);
    }
  };

  const toggleExpand = (id) => {
    setExpandedId(prev => (prev === id ? null : id));
  };

  const formatCurrency = (val) => {
    if (val === null || val === undefined) return '$0';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(val);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const filteredLeads = leads.filter(lead => {
    const term = searchTerm.toLowerCase();
    return (
      lead.name?.toLowerCase().includes(term) ||
      lead.email?.toLowerCase().includes(term) ||
      lead.phone?.toLowerCase().includes(term) ||
      String(lead.config_version).includes(term)
    );
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12 text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-400 mr-3" />
        <span className="font-semibold text-sm">Loading Customer Leads...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 zippay-card p-6 rounded-3xl border-white/10">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-white tracking-tight">Customer Submissions</h2>
            <p className="text-xs text-slate-400 font-medium">
              Total Leads Captured: <strong className="text-emerald-400">{leads.length}</strong>
            </p>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search name, email, or phone..."
            className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-900/90 border border-white/10 text-white text-xs font-bold focus:outline-none focus:border-emerald-400 placeholder:text-slate-600"
          />
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-3 text-rose-300 text-xs font-bold">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Leads Table Container */}
      <div className="zippay-card rounded-3xl border-white/10 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-950/80 border-b border-white/10 text-[11px] font-extrabold uppercase text-slate-400 tracking-wider">
                <th className="py-4 px-6">Customer</th>
                <th className="py-4 px-6">Contact Info</th>
                <th className="py-4 px-6">Estimate Range</th>
                <th className="py-4 px-6">Submitted Date</th>
                <th className="py-4 px-6">Config Version</th>
                <th className="py-4 px-6 text-right">Answers</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs">
              {filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-12 text-slate-400 font-medium">
                    No customer leads match your search query.
                  </td>
                </tr>
              ) : (
                filteredLeads.map((lead) => {
                  const isExpanded = expandedId === lead._id;
                  return (
                    <React.Fragment key={lead._id}>
                      <tr 
                        onClick={() => toggleExpand(lead._id)}
                        className={`hover:bg-white/[0.03] transition-colors cursor-pointer ${
                          isExpanded ? 'bg-white/[0.04]' : ''
                        }`}
                      >
                        {/* Name */}
                        <td className="py-4 px-6 font-extrabold text-white">
                          <span>{lead.name}</span>
                        </td>

                        {/* Contact */}
                        <td className="py-4 px-6 text-slate-300">
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5 text-slate-300 font-semibold">
                              <Phone className="w-3.5 h-3.5 text-slate-400" />
                              <span>{lead.phone}</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-slate-400">
                              <Mail className="w-3.5 h-3.5 text-slate-400" />
                              <span>{lead.email}</span>
                            </div>
                          </div>
                        </td>

                        {/* Estimate Range */}
                        <td className="py-4 px-6 font-black text-emerald-400 text-sm">
                          {formatCurrency(lead.estimate_low)} – {formatCurrency(lead.estimate_high)}
                        </td>

                        {/* Date */}
                        <td className="py-4 px-6 text-slate-400 font-medium">
                          <div className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-slate-500" />
                            <span>{formatDate(lead.captured_at)}</span>
                          </div>
                        </td>

                        {/* Config Version */}
                        <td className="py-4 px-6">
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-extrabold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            v{lead.config_version}
                          </span>
                        </td>

                        {/* Expand Button */}
                        <td className="py-4 px-6 text-right">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleExpand(lead._id);
                            }}
                            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 transition-colors border border-white/10"
                          >
                            {isExpanded ? <ChevronUp className="w-4 h-4 text-emerald-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                          </button>
                        </td>
                      </tr>

                      {/* EXPANDABLE ROW DETAILS */}
                      {isExpanded && (
                        <tr className="bg-slate-950/90 border-b border-white/10">
                          <td colSpan="6" className="p-6">
                            <div className="p-6 rounded-2xl bg-slate-900/90 border border-white/10 space-y-4">
                              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                                <h4 className="text-xs font-extrabold uppercase tracking-wider text-emerald-400 flex items-center gap-2">
                                  <FileText className="w-4 h-4" />
                                  Submitted Raw Answers (Config Version #{lead.config_version})
                                </h4>
                                <span className="text-[11px] text-slate-500 font-mono">
                                  Lead ID: {lead._id}
                                </span>
                              </div>

                              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                                {Object.entries(lead.answers || {}).map(([key, val]) => (
                                  <div key={key} className="p-3.5 rounded-xl bg-slate-950 border border-white/5 space-y-1">
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block truncate">
                                      {key.replace(/_/g, ' ')}
                                    </span>
                                    <span className="text-sm font-extrabold text-white block truncate">
                                      {String(val)}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
