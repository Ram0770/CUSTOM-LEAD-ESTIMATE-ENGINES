import React from 'react';
import { Hash, Check } from 'lucide-react';

/**
 * Light Theme Numeric Input Component
 */
export function NumberInput({ question, value, onChange, error }) {
  const handleChange = (e) => {
    const rawVal = e.target.value;
    onChange(rawVal === '' ? '' : Number(rawVal));
  };

  return (
    <div className="space-y-2">
      <div className="relative flex items-center rounded-2xl bg-white border border-stone-300 focus-within:border-emerald-600 focus-within:ring-2 focus-within:ring-emerald-600/20 transition-all overflow-hidden shadow-sm">
        <div className="pl-4 pr-2 text-slate-400">
          <Hash className="w-5 h-5 text-emerald-600" />
        </div>
        <input
          type="number"
          id={`input-${question.key}`}
          min={question.min ?? undefined}
          max={question.max ?? undefined}
          value={value ?? ''}
          onChange={handleChange}
          placeholder={`Enter ${question.unit ? `${question.unit}` : 'number'}...`}
          className="w-full py-4 pr-4 bg-transparent text-slate-900 font-bold text-xl focus:outline-none placeholder:text-slate-400 tracking-tight"
        />
        {question.unit && (
          <span className="px-5 py-4 bg-stone-100 border-l border-stone-200 text-emerald-700 font-extrabold text-sm tracking-wide select-none">
            {question.unit}
          </span>
        )}
      </div>

      {(question.min !== null || question.max !== null) && (
        <div className="flex justify-between items-center text-xs text-slate-600 font-medium px-1">
          {question.min !== null && (
            <span>Min limit: <strong className="text-slate-900">{question.min.toLocaleString()} {question.unit}</strong></span>
          )}
          {question.max !== null && (
            <span>Max limit: <strong className="text-slate-900">{question.max.toLocaleString()} {question.unit}</strong></span>
          )}
        </div>
      )}

      {error && (
        <p className="text-rose-600 text-xs font-semibold pl-1 animate-fade-in">{error}</p>
      )}
    </div>
  );
}

/**
 * Light Theme Select Tile Input Component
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
                  ? 'zippay-card-active text-slate-900'
                  : 'bg-white border border-stone-200 text-slate-700 hover:border-stone-300 hover:bg-stone-50/80 shadow-sm'
              }`}
            >
              <span className="font-extrabold text-sm sm:text-base leading-snug tracking-tight pr-3 text-slate-900">
                {opt.label}
              </span>
              <div className={`w-6 h-6 rounded-full flex items-center justify-center border transition-all shrink-0 ${
                isSelected
                  ? 'bg-emerald-600 border-emerald-600 text-white shadow-md shadow-emerald-600/30'
                  : 'border-stone-300 bg-stone-100'
              }`}>
                {isSelected && <Check className="w-4 h-4 stroke-[3]" />}
              </div>
            </button>
          );
        })}
      </div>

      {error && (
        <p className="text-rose-600 text-xs font-semibold pl-1 animate-fade-in">{error}</p>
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
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
          <span className="text-[11px] font-extrabold uppercase tracking-widest text-emerald-700">
            {question.type} question
          </span>
        </div>
        <label htmlFor={`input-${question.key}`} className="block text-xl sm:text-2xl font-extrabold text-slate-900 leading-tight tracking-tight">
          {question.label}
          {question.required && <span className="text-emerald-600 ml-1.5">*</span>}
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
