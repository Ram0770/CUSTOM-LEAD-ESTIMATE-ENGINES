import React from 'react';
import { Hash, Check, HelpCircle } from 'lucide-react';

/**
 * Reusable Numeric Input Component
 */
export function NumberInput({ question, value, onChange, error }) {
  const handleChange = (e) => {
    const rawVal = e.target.value;
    onChange(rawVal === '' ? '' : Number(rawVal));
  };

  return (
    <div className="space-y-2">
      <div className="relative flex items-center rounded-xl bg-slate-900/70 border border-slate-700/80 focus-within:border-sky-500 focus-within:ring-2 focus-within:ring-sky-500/20 transition-all overflow-hidden">
        <div className="pl-4 pr-2 text-slate-400">
          <Hash className="w-5 h-5" />
        </div>
        <input
          type="number"
          id={`input-${question.key}`}
          min={question.min ?? undefined}
          max={question.max ?? undefined}
          value={value ?? ''}
          onChange={handleChange}
          placeholder={`Enter ${question.unit ? `${question.unit}` : 'number'}...`}
          className="w-full py-3.5 pr-4 bg-transparent text-white font-semibold text-lg focus:outline-none placeholder:text-slate-500"
        />
        {question.unit && (
          <span className="px-4 py-3.5 bg-slate-800/80 border-l border-slate-700 text-sky-400 font-medium text-sm select-none">
            {question.unit}
          </span>
        )}
      </div>

      {(question.min !== null || question.max !== null) && (
        <div className="flex justify-between items-center text-xs text-slate-400 px-1">
          {question.min !== null && (
            <span>Min: {question.min.toLocaleString()} {question.unit}</span>
          )}
          {question.max !== null && (
            <span>Max: {question.max.toLocaleString()} {question.unit}</span>
          )}
        </div>
      )}

      {error && (
        <p className="text-rose-400 text-xs font-medium pl-1 animate-fadeIn">{error}</p>
      )}
    </div>
  );
}

/**
 * Reusable Select/Radio Options Input Component
 */
export function SelectInput({ question, value, onChange, error }) {
  const options = question.options || [];

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {options.map((opt) => {
          const isSelected = String(value) === String(opt.value);
          return (
            <button
              key={opt.value}
              type="button"
              id={`opt-${question.key}-${opt.value}`}
              onClick={() => onChange(opt.value)}
              className={`relative flex items-center justify-between p-4 rounded-xl text-left border transition-all duration-200 cursor-pointer ${
                isSelected
                  ? 'bg-sky-950/60 border-sky-500 text-white shadow-lg shadow-sky-950/50 ring-1 ring-sky-500'
                  : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-800/50'
              }`}
            >
              <span className="font-medium pr-3 text-sm sm:text-base leading-snug">
                {opt.label}
              </span>
              <div className={`w-5 h-5 rounded-full flex items-center justify-center border transition-all ${
                isSelected
                  ? 'bg-sky-500 border-sky-500 text-slate-950'
                  : 'border-slate-700 bg-slate-900'
              }`}>
                {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
              </div>
            </button>
          );
        })}
      </div>

      {error && (
        <p className="text-rose-400 text-xs font-medium pl-1 animate-fadeIn">{error}</p>
      )}
    </div>
  );
}

/**
 * Dynamic Question Field Renderer
 */
export function DynamicQuestionField({ question, value, onChange, error }) {
  if (!question) return null;

  return (
    <div className="glass-panel p-6 sm:p-8 rounded-2xl space-y-4 shadow-xl border border-slate-800">
      <div className="flex items-start justify-between gap-4">
        <label htmlFor={`input-${question.key}`} className="block text-lg sm:text-xl font-bold text-white leading-snug">
          {question.label}
          {question.required && <span className="text-sky-400 ml-1.5">*</span>}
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
