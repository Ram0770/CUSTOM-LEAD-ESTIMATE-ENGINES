import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { 
  Save, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  Sliders, 
  DollarSign, 
  Layers, 
  HelpCircle,
  Eye,
  EyeOff
} from 'lucide-react';

export default function ConfigEditor({ onConfigSaved }) {
  const [configData, setConfigData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saveState, setSaveState] = useState({ status: 'idle', message: '' }); // idle | saving | success | error

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    setLoading(true);
    try {
      const res = await api.getAdminConfig();
      if (res.success && res.data) {
        setConfigData(res.data);
      }
    } catch (err) {
      setSaveState({ status: 'error', message: err.message || 'Failed to load current configuration.' });
    } finally {
      setLoading(false);
    }
  };

  const handleQuestionLabelChange = (qIndex, newLabel) => {
    setConfigData(prev => {
      const questions = [...prev.questions];
      questions[qIndex] = { ...questions[qIndex], label: newLabel };
      return { ...prev, questions };
    });
  };

  const handleActiveToggle = (qIndex) => {
    setConfigData(prev => {
      const questions = [...prev.questions];
      questions[qIndex] = { ...questions[qIndex], active: !questions[qIndex].active };
      return { ...prev, questions };
    });
  };

  const handleLimitChange = (qIndex, field, value) => {
    const num = value === '' ? null : Number(value);
    setConfigData(prev => {
      const questions = [...prev.questions];
      questions[qIndex] = { ...questions[qIndex], [field]: num };
      return { ...prev, questions };
    });
  };

  const handleOptionLabelChange = (qIndex, optIndex, newLabel) => {
    setConfigData(prev => {
      const questions = [...prev.questions];
      const options = [...questions[qIndex].options];
      options[optIndex] = { ...options[optIndex], label: newLabel };
      questions[qIndex] = { ...questions[qIndex], options };
      return { ...prev, questions };
    });
  };

  const handleOptionNumChange = (qIndex, optIndex, field, value) => {
    const num = value === '' ? null : Number(value);
    setConfigData(prev => {
      const questions = [...prev.questions];
      const options = [...questions[qIndex].options];
      options[optIndex] = { ...options[optIndex], [field]: num };
      questions[qIndex] = { ...questions[qIndex], options };
      return { ...prev, questions };
    });
  };

  const handleModifierChange = (field, value) => {
    const num = value === '' ? 0 : Number(value);
    setConfigData(prev => ({
      ...prev,
      modifiers: { ...prev.modifiers, [field]: num }
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaveState({ status: 'saving', message: 'Saving updated configuration...' });

    try {
      const res = await api.updateAdminConfig(configData);
      if (res.success && res.data) {
        setConfigData(res.data);
        setSaveState({ 
          status: 'success', 
          message: `Saved successfully! Active Configuration updated to Version #${res.data.config_version}.` 
        });
        if (onConfigSaved) onConfigSaved();
        
        setTimeout(() => {
          setSaveState({ status: 'idle', message: '' });
        }, 5000);
      } else {
        setSaveState({ status: 'error', message: res.message || 'Failed to save configuration.' });
      }
    } catch (err) {
      setSaveState({ status: 'error', message: err.message || 'Error persisting configuration updates.' });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12 text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin text-sky-400 mr-3" />
        <span>Loading Owner Configuration...</span>
      </div>
    );
  }

  if (!configData) return null;

  return (
    <form onSubmit={handleSave} className="space-y-8">
      {/* Header & Save Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel p-6 rounded-2xl border border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-white">Pricing & Form Configurator</h2>
            <span className="px-2.5 py-0.5 rounded-full bg-sky-500/10 border border-sky-500/30 text-sky-400 font-bold text-xs">
              v{configData.config_version}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Modifications will immediately take effect on all new customer estimates without redeploying.
          </p>
        </div>

        <button
          type="submit"
          disabled={saveState.status === 'saving'}
          className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-sm shadow-lg shadow-sky-600/30 transition-all disabled:opacity-50"
        >
          {saveState.status === 'saving' ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              Save Configuration
            </>
          )}
        </button>
      </div>

      {/* Save Status Banners */}
      {saveState.status === 'success' && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-3 text-emerald-300 text-sm animate-fadeIn">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>{saveState.message}</span>
        </div>
      )}

      {saveState.status === 'error' && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-3 text-rose-300 text-sm animate-fadeIn">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          <span>{saveState.message}</span>
        </div>
      )}

      {/* GLOBAL MODIFIERS CARD */}
      <div className="glass-panel p-6 sm:p-8 rounded-2xl space-y-6 border border-slate-800">
        <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
          <div className="p-2 rounded-xl bg-sky-500/10 text-sky-400">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Global Pricing Formula Modifiers</h3>
            <p className="text-xs text-slate-400">Adjust standard waste allowance, permit fees, and price spread</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Waste Factor */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Waste Factor Rate
            </label>
            <div className="relative flex items-center rounded-xl bg-slate-900/80 border border-slate-700">
              <input
                type="number"
                step="0.01"
                min="0"
                max="1"
                value={configData.modifiers?.waste_factor ?? 0.10}
                onChange={(e) => handleModifierChange('waste_factor', e.target.value)}
                className="w-full p-3 bg-transparent text-white font-medium focus:outline-none"
              />
              <span className="px-3 py-3 text-xs text-slate-400 bg-slate-800/80 rounded-r-xl border-l border-slate-700">
                {(Number(configData.modifiers?.waste_factor || 0) * 100).toFixed(0)}%
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">Default: 0.10 (10% material waste)</p>
          </div>

          {/* Permit Fee */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Flat Permit Fee ({configData.business?.currency || 'USD'})
            </label>
            <div className="relative flex items-center rounded-xl bg-slate-900/80 border border-slate-700">
              <span className="pl-3 text-slate-400 font-bold">$</span>
              <input
                type="number"
                step="1"
                min="0"
                value={configData.modifiers?.permit_flat_fee ?? 350}
                onChange={(e) => handleModifierChange('permit_flat_fee', e.target.value)}
                className="w-full p-3 bg-transparent text-white font-medium focus:outline-none"
              />
            </div>
            <p className="text-xs text-slate-500 mt-1">Added to final mid estimate</p>
          </div>

          {/* Range Spread Pct */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Estimate Range Spread (%)
            </label>
            <div className="relative flex items-center rounded-xl bg-slate-900/80 border border-slate-700">
              <input
                type="number"
                step="1"
                min="1"
                max="50"
                value={configData.modifiers?.range_spread_pct ?? 12}
                onChange={(e) => handleModifierChange('range_spread_pct', e.target.value)}
                className="w-full p-3 bg-transparent text-white font-medium focus:outline-none"
              />
              <span className="px-3 py-3 text-xs text-slate-400 bg-slate-800/80 rounded-r-xl border-l border-slate-700">
                %
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">±12% low/high spread around mid</p>
          </div>
        </div>
      </div>

      {/* QUESTIONS & OPTIONS EDITOR */}
      <div className="space-y-6">
        <h3 className="text-lg font-bold text-white px-1">Questions & Rates Configurator</h3>

        {configData.questions.map((q, qIndex) => (
          <div 
            key={q.key} 
            className={`glass-panel p-6 sm:p-8 rounded-2xl space-y-6 border transition-all ${
              q.active ? 'border-slate-800' : 'border-slate-800/40 opacity-60 bg-slate-950/40'
            }`}
          >
            {/* Question Top Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3 flex-1">
                <span className="w-8 h-8 rounded-lg bg-slate-800 text-sky-400 font-bold text-sm flex items-center justify-center border border-slate-700">
                  #{qIndex + 1}
                </span>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono uppercase px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                      key: {q.key}
                    </span>
                    <span className="text-xs font-mono uppercase px-2 py-0.5 rounded bg-sky-950 text-sky-400 border border-sky-800">
                      type: {q.type}
                    </span>
                  </div>
                </div>
              </div>

              {/* Active Toggle Switch */}
              <button
                type="button"
                onClick={() => handleActiveToggle(qIndex)}
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl font-semibold text-xs transition-all ${
                  q.active
                    ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                    : 'bg-rose-500/10 border border-rose-500/30 text-rose-400'
                }`}
              >
                {q.active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                {q.active ? 'Active' : 'Inactive'}
              </button>
            </div>

            {/* Question Label & Limits */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Question Label (Displayed to Customer)
                </label>
                <input
                  type="text"
                  value={q.label}
                  onChange={(e) => handleQuestionLabelChange(qIndex, e.target.value)}
                  className="w-full p-3 rounded-xl bg-slate-900/80 border border-slate-700 text-white font-medium focus:border-sky-500 focus:outline-none"
                />
              </div>

              {q.type === 'number' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                      Min ({q.unit || ''})
                    </label>
                    <input
                      type="number"
                      value={q.min ?? ''}
                      onChange={(e) => handleLimitChange(qIndex, 'min', e.target.value)}
                      className="w-full p-3 rounded-xl bg-slate-900/80 border border-slate-700 text-white font-medium focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                      Max ({q.unit || ''})
                    </label>
                    <input
                      type="number"
                      value={q.max ?? ''}
                      onChange={(e) => handleLimitChange(qIndex, 'max', e.target.value)}
                      className="w-full p-3 rounded-xl bg-slate-900/80 border border-slate-700 text-white font-medium focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Option Cards / Sub-fields */}
            {q.type === 'select' && q.options && (
              <div className="space-y-3 pt-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Selectable Options & Rates
                </h4>

                <div className="grid grid-cols-1 gap-3">
                  {q.options.map((opt, optIndex) => (
                    <div 
                      key={opt.value} 
                      className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-4 items-center"
                    >
                      <div>
                        <span className="text-[10px] font-mono text-slate-500 block uppercase">value: {opt.value}</span>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">Option Label</label>
                        <input
                          type="text"
                          value={opt.label}
                          onChange={(e) => handleOptionLabelChange(qIndex, optIndex, e.target.value)}
                          className="w-full p-2.5 rounded-lg bg-slate-950 border border-slate-700 text-white text-sm font-medium focus:outline-none focus:border-sky-500"
                        />
                      </div>

                      {/* Material Rate per Sq Ft */}
                      {opt.rate_per_sqft !== undefined && opt.rate_per_sqft !== null && (
                        <div>
                          <label className="block text-xs font-semibold text-sky-400 mb-1">
                            Material Rate ($ / sq ft)
                          </label>
                          <input
                            type="number"
                            step="0.05"
                            value={opt.rate_per_sqft}
                            onChange={(e) => handleOptionNumChange(qIndex, optIndex, 'rate_per_sqft', e.target.value)}
                            className="w-full p-2.5 rounded-lg bg-slate-950 border border-sky-500/50 text-white font-bold text-sm focus:outline-none focus:border-sky-400"
                          />
                        </div>
                      )}

                      {/* Multiplier */}
                      {opt.multiplier !== undefined && opt.multiplier !== null && (
                        <div>
                          <label className="block text-xs font-semibold text-sky-400 mb-1">
                            Cost Multiplier
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            value={opt.multiplier}
                            onChange={(e) => handleOptionNumChange(qIndex, optIndex, 'multiplier', e.target.value)}
                            className="w-full p-2.5 rounded-lg bg-slate-950 border border-sky-500/50 text-white font-bold text-sm focus:outline-none focus:border-sky-400"
                          />
                        </div>
                      )}

                      {/* Tear Off Rate */}
                      {opt.tear_off_per_sqft !== undefined && opt.tear_off_per_sqft !== null && (
                        <div>
                          <label className="block text-xs font-semibold text-sky-400 mb-1">
                            Tear-Off Rate ($ / sq ft)
                          </label>
                          <input
                            type="number"
                            step="0.05"
                            value={opt.tear_off_per_sqft}
                            onChange={(e) => handleOptionNumChange(qIndex, optIndex, 'tear_off_per_sqft', e.target.value)}
                            className="w-full p-2.5 rounded-lg bg-slate-950 border border-sky-500/50 text-white font-bold text-sm focus:outline-none focus:border-sky-400"
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </form>
  );
}
