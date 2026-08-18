import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { 
  Save, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  Sliders, 
  Eye,
  EyeOff
} from 'lucide-react';

export default function ConfigEditor({ onConfigSaved }) {
  const [configData, setConfigData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saveState, setSaveState] = useState({ status: 'idle', message: '' });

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
          message: `Saved successfully! Configuration updated to Version #${res.data.config_version}.` 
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
      <div className="flex items-center justify-center p-12 text-slate-600 font-semibold">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600 mr-3" />
        <span>Loading Owner Configuration...</span>
      </div>
    );
  }

  if (!configData) return null;

  return (
    <form onSubmit={handleSave} className="space-y-8 animate-fade-in">
      {/* Header & Save Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 zippay-card p-6 rounded-3xl border-stone-300">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-black text-slate-900 tracking-tight">Pricing & Form Configurator</h2>
            <span className="px-3 py-1 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 font-extrabold text-xs">
              v{configData.config_version}
            </span>
          </div>
          <p className="text-xs text-slate-600 mt-1 font-medium">
            Modifications will immediately take effect on all new customer estimates without redeploying.
          </p>
        </div>

        <button
          type="submit"
          disabled={saveState.status === 'saving'}
          className="flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl zippay-button-primary font-extrabold text-xs uppercase tracking-wider disabled:opacity-50"
        >
          {saveState.status === 'saving' ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="w-4 h-4 stroke-[2.5]" />
              Save Configuration
            </>
          )}
        </button>
      </div>

      {/* Save Status Banners */}
      {saveState.status === 'success' && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 flex items-center gap-3 text-emerald-900 text-xs font-bold animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
          <span>{saveState.message}</span>
        </div>
      )}

      {saveState.status === 'error' && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-300 flex items-center gap-3 text-rose-800 text-xs font-bold animate-fade-in">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <span>{saveState.message}</span>
        </div>
      )}

      {/* GLOBAL MODIFIERS CARD */}
      <div className="zippay-card p-6 sm:p-8 rounded-3xl space-y-6 border-stone-300">
        <div className="flex items-center gap-3 border-b border-stone-200 pb-4">
          <div className="p-2.5 rounded-2xl bg-emerald-100 text-emerald-800 border border-emerald-300">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-black text-slate-900">Global Pricing Formula Modifiers</h3>
            <p className="text-xs text-slate-600 font-semibold">Adjust standard waste allowance, permit fees, and price spread</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Waste Factor */}
          <div>
            <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
              Waste Factor Rate
            </label>
            <div className="relative flex items-center rounded-2xl bg-white border border-stone-300 shadow-sm">
              <input
                type="number"
                step="0.01"
                min="0"
                max="1"
                value={configData.modifiers?.waste_factor ?? 0.10}
                onChange={(e) => handleModifierChange('waste_factor', e.target.value)}
                className="w-full p-3.5 bg-transparent text-slate-900 font-extrabold text-sm focus:outline-none"
              />
              <span className="px-4 py-3.5 text-xs text-emerald-800 font-extrabold bg-stone-100 rounded-r-2xl border-l border-stone-300">
                {(Number(configData.modifiers?.waste_factor || 0) * 100).toFixed(0)}%
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1 font-medium">Default: 0.10 (10% material waste)</p>
          </div>

          {/* Permit Fee */}
          <div>
            <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
              Flat Permit Fee ({configData.business?.currency || 'USD'})
            </label>
            <div className="relative flex items-center rounded-2xl bg-white border border-stone-300 shadow-sm">
              <span className="pl-4 text-emerald-700 font-extrabold">$</span>
              <input
                type="number"
                step="1"
                min="0"
                value={configData.modifiers?.permit_flat_fee ?? 350}
                onChange={(e) => handleModifierChange('permit_flat_fee', e.target.value)}
                className="w-full p-3.5 bg-transparent text-slate-900 font-extrabold text-sm focus:outline-none"
              />
            </div>
            <p className="text-[11px] text-slate-500 mt-1 font-medium">Added to final mid estimate</p>
          </div>

          {/* Range Spread Pct */}
          <div>
            <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
              Estimate Range Spread (%)
            </label>
            <div className="relative flex items-center rounded-2xl bg-white border border-stone-300 shadow-sm">
              <input
                type="number"
                step="1"
                min="1"
                max="50"
                value={configData.modifiers?.range_spread_pct ?? 12}
                onChange={(e) => handleModifierChange('range_spread_pct', e.target.value)}
                className="w-full p-3.5 bg-transparent text-slate-900 font-extrabold text-sm focus:outline-none"
              />
              <span className="px-4 py-3.5 text-xs text-emerald-800 font-extrabold bg-stone-100 rounded-r-2xl border-l border-stone-300">
                %
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1 font-medium">±12% low/high spread around mid</p>
          </div>
        </div>
      </div>

      {/* QUESTIONS & OPTIONS EDITOR */}
      <div className="space-y-6">
        <h3 className="text-lg font-black text-slate-900 px-1">Questions & Rates Configurator</h3>

        {configData.questions.map((q, qIndex) => (
          <div 
            key={q.key} 
            className={`zippay-card p-6 sm:p-8 rounded-3xl space-y-6 transition-all ${
              q.active ? 'border-stone-300' : 'border-stone-200 opacity-60 bg-stone-100/50'
            }`}
          >
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-4">
              <div className="flex items-center gap-3 flex-1">
                <span className="w-9 h-9 rounded-xl bg-stone-100 text-emerald-700 font-black text-sm flex items-center justify-center border border-stone-300">
                  #{qIndex + 1}
                </span>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-extrabold uppercase px-2.5 py-0.5 rounded-lg bg-stone-200 text-slate-700 border border-stone-300">
                      key: {q.key}
                    </span>
                    <span className="text-xs font-mono font-extrabold uppercase px-2.5 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 border border-emerald-300">
                      type: {q.type}
                    </span>
                  </div>
                </div>
              </div>

              {/* Active Toggle */}
              <button
                type="button"
                onClick={() => handleActiveToggle(qIndex)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-extrabold text-xs uppercase tracking-wider transition-all ${
                  q.active
                    ? 'bg-emerald-100 border border-emerald-300 text-emerald-800'
                    : 'bg-rose-100 border border-rose-300 text-rose-800'
                }`}
              >
                {q.active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                {q.active ? 'Active' : 'Inactive'}
              </button>
            </div>

            {/* Question Label & Limits */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2">
                <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                  Question Label (Customer Facing)
                </label>
                <input
                  type="text"
                  value={q.label}
                  onChange={(e) => handleQuestionLabelChange(qIndex, e.target.value)}
                  className="w-full p-3.5 rounded-2xl bg-white border border-stone-300 text-slate-900 font-extrabold text-sm focus:border-emerald-600 focus:outline-none shadow-sm"
                />
              </div>

              {q.type === 'number' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                      Min ({q.unit || ''})
                    </label>
                    <input
                      type="number"
                      value={q.min ?? ''}
                      onChange={(e) => handleLimitChange(qIndex, 'min', e.target.value)}
                      className="w-full p-3.5 rounded-2xl bg-white border border-stone-300 text-slate-900 font-extrabold text-sm focus:border-emerald-600 focus:outline-none shadow-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                      Max ({q.unit || ''})
                    </label>
                    <input
                      type="number"
                      value={q.max ?? ''}
                      onChange={(e) => handleLimitChange(qIndex, 'max', e.target.value)}
                      className="w-full p-3.5 rounded-2xl bg-white border border-stone-300 text-slate-900 font-extrabold text-sm focus:border-emerald-600 focus:outline-none shadow-sm"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Option Cards */}
            {q.type === 'select' && q.options && (
              <div className="space-y-3 pt-2">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                  Selectable Options & Pricing Multipliers
                </h4>

                <div className="grid grid-cols-1 gap-3">
                  {q.options.map((opt, optIndex) => (
                    <div 
                      key={opt.value} 
                      className="p-4 rounded-2xl bg-white border border-stone-200 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-4 items-center"
                    >
                      <div>
                        <span className="text-[10px] font-mono font-bold text-slate-400 block uppercase">value: {opt.value}</span>
                        <label className="block text-xs font-extrabold text-slate-700 mb-1">Option Label</label>
                        <input
                          type="text"
                          value={opt.label}
                          onChange={(e) => handleOptionLabelChange(qIndex, optIndex, e.target.value)}
                          className="w-full p-3 rounded-xl bg-stone-50 border border-stone-300 text-slate-900 text-xs font-extrabold focus:outline-none focus:border-emerald-600"
                        />
                      </div>

                      {opt.rate_per_sqft !== undefined && opt.rate_per_sqft !== null && (
                        <div>
                          <label className="block text-xs font-extrabold text-emerald-700 mb-1">
                            Material Rate ($ / sq ft)
                          </label>
                          <input
                            type="number"
                            step="0.05"
                            value={opt.rate_per_sqft}
                            onChange={(e) => handleOptionNumChange(qIndex, optIndex, 'rate_per_sqft', e.target.value)}
                            className="w-full p-3 rounded-xl bg-stone-50 border border-emerald-400 text-slate-900 font-black text-sm focus:outline-none focus:border-emerald-600"
                          />
                        </div>
                      )}

                      {opt.multiplier !== undefined && opt.multiplier !== null && (
                        <div>
                          <label className="block text-xs font-extrabold text-emerald-700 mb-1">
                            Cost Multiplier
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            value={opt.multiplier}
                            onChange={(e) => handleOptionNumChange(qIndex, optIndex, 'multiplier', e.target.value)}
                            className="w-full p-3 rounded-xl bg-stone-50 border border-emerald-400 text-slate-900 font-black text-sm focus:outline-none focus:border-emerald-600"
                          />
                        </div>
                      )}

                      {opt.tear_off_per_sqft !== undefined && opt.tear_off_per_sqft !== null && (
                        <div>
                          <label className="block text-xs font-extrabold text-emerald-700 mb-1">
                            Tear-Off Rate ($ / sq ft)
                          </label>
                          <input
                            type="number"
                            step="0.05"
                            value={opt.tear_off_per_sqft}
                            onChange={(e) => handleOptionNumChange(qIndex, optIndex, 'tear_off_per_sqft', e.target.value)}
                            className="w-full p-3 rounded-xl bg-stone-50 border border-emerald-400 text-slate-900 font-black text-sm focus:outline-none focus:border-emerald-600"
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
