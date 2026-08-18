import React from 'react';
import { Hash, Check, Sparkles } from 'lucide-react';

/**
 * Zippay Fintech Numeric Input Component
 */
export function NumberInput({ question, value, onChange, error }) {
  const handleChange = (e) => {
    const rawVal = e.target.value;
    onChange(rawVal === '' ? '' : Number(rawVal));
  };

  return (
    <div className="space-y-2">
      <div className="relative flex items-center rounded-2xl bg-slate-900/90 border border-white/10 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/20 transition-all overflow-hidden shadow-inner">
        <div className="pl-4 pr-2 text-slate-400">
          <Hash className="w-5 h-5 text-emerald-400" />
        </div>
        <input
          type="number"
          id={`input-${question.key}`}
          min={question.min ?? undefined}
          max={question.max ?? undefined}
          value={value ?? ''}
          onChange={handleChange}
          placeholder={`Enter ${question.unit ? `${question.unit}` : 'number'}...`}
          className="w-full py-4 pr-4 bg-transparent text-white font-bold text-xl focus:outline-none placeholder:text-slate-600 tracking-tight"
        />
        {question.unit && (
          <span className="px-5 py-4 bg-slate-800/80 border-l border-white/10 text-emerald-400 font-bold text-sm tracking-wide select-none">
            {question.unit}
          </span>
        )}
      </div>

      {(question.min !== null || question.max !== null) && (
        <div className="flex justify-between items-center text-xs text-slate-400 font-medium px-1">
          {question.min !== null && (
            <span>Min limit: <strong className="text-slate-200">{question.min.toLocaleString()} {question.unit}</strong></span>
          )}
          {question.max !== null && (
            <span>Max limit: <strong className="text-slate-200">{question.max.toLocaleString()} {question.unit}</strong></span>
          )}
        </div>
      )}

      {error && (
        <p className="text-rose-400 text-xs font-semibold pl-1 animate-fade-in">{error}</p>
      )}
    </div>
  );
}

/**
 * Zippay Fintech Select Tile Input Component
 */
export function SelectInput({ question, value, onChange, error }) {
  const options = question.options || [];

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {options.map((opt) => {
          const isSelected = String(value) === String(opt.value);
          return (
            <button
              key={opt.value}
              type="button"
              id={`opt-${question.key}-${opt.value}`}
              onClick={() => onChange(opt.value)}
              className={`relative flex items-center justify-between p-4 sm:p-5 rounded-2xl text-left transition-all duration-200 cursor-pointer ${
                isSelected
                  ? 'zippay-card-active text-white'
                  : 'bg-slate-900/60 border border-white/5 text-slate-300 hover:border-white/20 hover:bg-slate-800/50'
              }`}
            >
              <span className="font-bold text-sm sm:text-base leading-snug tracking-tight pr-3">
                {opt.label}
              </span>
              <div className={`w-6 h-6 rounded-full flex items-center justify-center border transition-all shrink-0 ${
                isSelected
                  ? 'bg-gradient-to-r from-emerald-400 to-cyan-500 border-emerald-400 text-slate-950 shadow-md shadow-emerald-500/30'
                  : 'border-slate-700 bg-slate-950/80'
              }`}>
                {isSelected && <Check className="w-4 h-4 stroke-[3]" />}
              </div>
            </button>
          );
        })}
      </div>

      {error && (
        <p className="text-rose-400 text-xs font-semibold pl-1 animate-fade-in">{error}</p>
      )}
    </div>
  );
}

/**
 * Dynamic Question Card Wrapper
 */
export function DynamicQuestionField({ question, value, onChange, error }) {
  if (!question) return null;

  return (
    <div className="zippay-card p-6 sm:p-8 rounded-3xl space-y-5 animate-fade-in">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          <span className="text-[11px] font-extrabold uppercase tracking-widest text-emerald-400">
            {question.type} question
          </span>
        </div>
        <label htmlFor={`input-${question.key}`} className="block text-xl sm:text-2xl font-extrabold text-white leading-tight tracking-tight">
          {question.label}
          {question.required && <span className="text-emerald-400 ml-1.5">*</span>}
        </label>
      </div>

      {question.type === 'number' && (
        <NumberInput
          question={question}
          value={value}
          onChange={onChange}
          error={error}
        />
      )}

      {question.type === 'select' && (
        <SelectInput
          question={question}
          value={value}
          onChange={onChange}
          error={error}
        />
      )}
    </div>
  );
}
