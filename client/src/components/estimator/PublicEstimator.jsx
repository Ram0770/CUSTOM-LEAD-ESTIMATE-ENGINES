import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { DynamicQuestionField } from '../dynamic/DynamicFormEngine';
import { 
  Building2, 
  MapPin, 
  ArrowRight, 
  ArrowLeft, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  Calculator,
  Phone,
  Mail,
  User,
  ShieldCheck,
  RotateCcw,
  Sparkles,
  TrendingUp,
  Award
} from 'lucide-react';

export default function PublicEstimator() {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);

  // Form step state
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [contact, setContact] = useState({ name: '', phone: '', email: '' });
  const [fieldErrors, setFieldErrors] = useState({});

  // Submission state
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [estimateResult, setEstimateResult] = useState(null);

  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const res = await api.getPublicConfig();
      if (res.success && res.data) {
        setConfig(res.data);
      } else {
        setFetchError('Unable to load estimator configuration.');
      }
    } catch (err) {
      setFetchError(err.message || 'Failed to connect to estimation service.');
    } finally {
      setLoading(false);
    }
  };

  const questions = config?.questions || [];
  const business = config?.business || { name: 'Northline Roofing & Exteriors', region: 'Hyderabad, Telangana', currency: 'USD' };

  const isQuestionStep = currentStep < questions.length;
  const isContactStep = currentStep === questions.length;
  const isResultStep = currentStep === questions.length + 1;
  const activeQuestion = isQuestionStep ? questions[currentStep] : null;

  const handleAnswerChange = (key, value) => {
    setAnswers(prev => ({ ...prev, [key]: value }));
    setFieldErrors(prev => ({ ...prev, [key]: null }));
  };

  const handleContactChange = (field, value) => {
    setContact(prev => ({ ...prev, [field]: value }));
    setFieldErrors(prev => ({ ...prev, [field]: null }));
  };

  const validateCurrentStep = () => {
    if (isQuestionStep && activeQuestion) {
      const val = answers[activeQuestion.key];
      if (activeQuestion.required) {
        if (val === undefined || val === null || String(val).trim() === '') {
          setFieldErrors({ [activeQuestion.key]: 'This question is required.' });
          return false;
        }
      }
      if (activeQuestion.type === 'number' && val !== '' && val !== undefined) {
        const num = Number(val);
        if (isNaN(num)) {
          setFieldErrors({ [activeQuestion.key]: 'Please enter a valid number.' });
          return false;
        }
        if (activeQuestion.min !== null && num < activeQuestion.min) {
          setFieldErrors({ [activeQuestion.key]: `Value must be at least ${activeQuestion.min} ${activeQuestion.unit || ''}` });
          return false;
        }
        if (activeQuestion.max !== null && num > activeQuestion.max) {
          setFieldErrors({ [activeQuestion.key]: `Value cannot exceed ${activeQuestion.max} ${activeQuestion.unit || ''}` });
          return false;
        }
      }
    }

    if (isContactStep) {
      const errors = {};
      if (!contact.name.trim()) errors.name = 'Full name is required.';
      if (!contact.phone.trim()) errors.phone = 'Phone number is required.';
      if (!contact.email.trim()) {
        errors.email = 'Email address is required.';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email.trim())) {
        errors.email = 'Please enter a valid email address.';
      }

      if (Object.keys(errors).length > 0) {
        setFieldErrors(errors);
        return false;
      }
    }

    setFieldErrors({});
    return true;
  };

  const handleNext = () => {
    if (validateCurrentStep()) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    setSubmitError(null);
    setCurrentStep(prev => Math.max(0, prev - 1));
  };

  const handleSubmitEstimate = async (e) => {
    e.preventDefault();
    if (!validateCurrentStep()) return;

    setSubmitting(true);
    setSubmitError(null);

    try {
      const payload = {
        name: contact.name.trim(),
        phone: contact.phone.trim(),
        email: contact.email.trim(),
        answers
      };

      const res = await api.submitEstimate(payload);
      if (res.success && res.data) {
        setEstimateResult(res.data);
        setCurrentStep(questions.length + 1);
      } else {
        setSubmitError(res.message || 'Failed to calculate estimate.');
      }
    } catch (err) {
      setSubmitError(err.message || 'An error occurred while calculating your estimate.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRestart = () => {
    setAnswers({});
    setContact({ name: '', phone: '', email: '' });
    setEstimateResult(null);
    setCurrentStep(0);
    setSubmitError(null);
  };

  const formatCurrency = (val, currencyCode = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currencyCode,
      maximumFractionDigits: 0
    }).format(val);
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center space-y-4">
        <div className="relative">
          <div className="w-16 h-16 rounded-full border-4 border-emerald-200 border-t-emerald-600 animate-spin"></div>
          <Calculator className="w-6 h-6 text-emerald-600 absolute inset-0 m-auto" />
        </div>
        <div className="space-y-1">
          <h3 className="text-xl font-extrabold text-slate-900">Loading Estimator Engine...</h3>
          <p className="text-xs text-slate-600">Fetching pricing parameters from MongoDB</p>
        </div>
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-6">
        <div className="zippay-card max-w-md w-full p-8 rounded-3xl text-center space-y-6 border-rose-300">
          <div className="w-14 h-14 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
            <AlertCircle className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-slate-900">Connection Error</h3>
            <p className="text-xs text-slate-600">{fetchError}</p>
          </div>
          <button
            onClick={loadConfig}
            className="w-full py-3.5 px-6 rounded-2xl zippay-button-primary font-extrabold text-sm"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12 space-y-8">
      {/* Light Hero Banner */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-stone-300 shadow-sm text-xs font-bold text-slate-700">
          <Building2 className="w-3.5 h-3.5 text-emerald-600" />
          <span>{business.name}</span>
          <span className="text-stone-300">•</span>
          <MapPin className="w-3 h-3 text-teal-600" />
          <span>{business.region}</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900 leading-tight">
          Roofing Cost <span className="zippay-gradient-text">Calculator</span>
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-xl mx-auto font-semibold">
          Get an instant, data-driven cost estimation for your roofing replacement or repair in Hyderabad, Telangana.
        </p>

        {/* Badges */}
        <div className="grid grid-cols-3 gap-3 max-w-md mx-auto pt-2">
          <div className="p-3 rounded-2xl bg-white border border-stone-200 shadow-sm text-center">
            <TrendingUp className="w-4 h-4 text-emerald-600 mx-auto mb-1" />
            <span className="text-[10px] font-extrabold text-slate-600 uppercase tracking-wider block">Server Calc</span>
          </div>
          <div className="p-3 rounded-2xl bg-white border border-stone-200 shadow-sm text-center">
            <Sparkles className="w-4 h-4 text-teal-600 mx-auto mb-1" />
            <span className="text-[10px] font-extrabold text-slate-600 uppercase tracking-wider block">Live MongoDB</span>
          </div>
          <div className="p-3 rounded-2xl bg-white border border-stone-200 shadow-sm text-center">
            <Award className="w-4 h-4 text-indigo-600 mx-auto mb-1" />
            <span className="text-[10px] font-extrabold text-slate-600 uppercase tracking-wider block">Version #{config.config_version}</span>
          </div>
        </div>
      </div>

      {/* Progress Track */}
      {!isResultStep && (
        <div className="space-y-2 max-w-xl mx-auto">
          <div className="flex justify-between text-xs font-bold text-slate-600 px-1">
            <span>
              {isQuestionStep ? `Step ${currentStep + 1} of ${questions.length + 1}` : 'Final Step'}
            </span>
            <span className="text-emerald-700 font-extrabold">
              {Math.round(((currentStep + 1) / (questions.length + 1)) * 100)}% Completed
            </span>
          </div>
          <div className="w-full h-3 rounded-full bg-stone-200 border border-stone-300/80 overflow-hidden p-0.5 shadow-inner">
            <div 
              className="h-full bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 transition-all duration-300 rounded-full shadow-sm"
              style={{ width: `${((currentStep + 1) / (questions.length + 1)) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* QUESTION STEPS */}
      {isQuestionStep && activeQuestion && (
        <div className="space-y-6">
          <DynamicQuestionField
            question={activeQuestion}
            value={answers[activeQuestion.key]}
            onChange={(val) => handleAnswerChange(activeQuestion.key, val)}
            error={fieldErrors[activeQuestion.key]}
          />

          <div className="flex items-center justify-between gap-4 pt-2">
            <button
              type="button"
              onClick={handleBack}
              disabled={currentStep === 0}
              className={`flex items-center gap-2 px-6 py-3.5 rounded-2xl font-extrabold text-xs uppercase tracking-wider transition-all ${
                currentStep === 0
                  ? 'opacity-0 pointer-events-none'
                  : 'bg-white border border-stone-300 hover:bg-stone-50 text-slate-700 shadow-sm'
              }`}
            >
              <ArrowLeft className="w-4 h-4 text-slate-600" />
              Previous
            </button>

            <button
              type="button"
              onClick={handleNext}
              className="flex items-center gap-2.5 px-8 py-3.5 rounded-2xl zippay-button-primary font-extrabold text-sm tracking-wide shadow-md ml-auto"
            >
              Continue Step
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </div>
      )}

      {/* CONTACT CAPTURE STEP */}
      {isContactStep && (
        <form onSubmit={handleSubmitEstimate} className="zippay-card p-6 sm:p-10 rounded-3xl space-y-6 animate-fade-in">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold uppercase tracking-wider mb-2 border border-emerald-200">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              Final Details
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              Where should we send your estimate?
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 font-medium">
              Provide your details to calculate and view your official estimate range.
            </p>
          </div>

          {submitError && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex items-start gap-3 text-rose-800 text-xs font-bold">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <span>{submitError}</span>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                Full Name <span className="text-emerald-600">*</span>
              </label>
              <div className="relative flex items-center rounded-2xl bg-white border border-stone-300 focus-within:border-emerald-600 shadow-sm">
                <User className="w-5 h-5 text-slate-400 ml-4 shrink-0" />
                <input
                  type="text"
                  value={contact.name}
                  onChange={(e) => handleContactChange('name', e.target.value)}
                  placeholder="John Doe"
                  className="w-full p-4 bg-transparent text-slate-900 font-bold focus:outline-none placeholder:text-slate-400"
                />
              </div>
              {fieldErrors.name && (
                <p className="text-rose-600 text-xs font-semibold mt-1 pl-1">{fieldErrors.name}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                Phone Number <span className="text-emerald-600">*</span>
              </label>
              <div className="relative flex items-center rounded-2xl bg-white border border-stone-300 focus-within:border-emerald-600 shadow-sm">
                <Phone className="w-5 h-5 text-slate-400 ml-4 shrink-0" />
                <input
                  type="tel"
                  value={contact.phone}
                  onChange={(e) => handleContactChange('phone', e.target.value)}
                  placeholder="(614) 555-0199"
                  className="w-full p-4 bg-transparent text-slate-900 font-bold focus:outline-none placeholder:text-slate-400"
                />
              </div>
              {fieldErrors.phone && (
                <p className="text-rose-600 text-xs font-semibold mt-1 pl-1">{fieldErrors.phone}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                Email Address <span className="text-emerald-600">*</span>
              </label>
              <div className="relative flex items-center rounded-2xl bg-white border border-stone-300 focus-within:border-emerald-600 shadow-sm">
                <Mail className="w-5 h-5 text-slate-400 ml-4 shrink-0" />
                <input
                  type="email"
                  value={contact.email}
                  onChange={(e) => handleContactChange('email', e.target.value)}
                  placeholder="john@example.com"
                  className="w-full p-4 bg-transparent text-slate-900 font-bold focus:outline-none placeholder:text-slate-400"
                />
              </div>
              {fieldErrors.email && (
                <p className="text-rose-600 text-xs font-semibold mt-1 pl-1">{fieldErrors.email}</p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 pt-4 border-t border-stone-200">
            <button
              type="button"
              onClick={handleBack}
              disabled={submitting}
              className="flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white border border-stone-300 hover:bg-stone-50 text-slate-700 font-extrabold text-xs uppercase tracking-wider shadow-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2.5 px-9 py-4 rounded-2xl zippay-button-primary font-extrabold text-sm tracking-wide shadow-md disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Calculating...
                </>
              ) : (
                <>
                  Calculate Estimate
                  <CheckCircle2 className="w-5 h-5 stroke-[2.5]" />
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* ESTIMATE RESULT STEP */}
      {isResultStep && estimateResult && (
        <div className="zippay-card p-8 sm:p-12 rounded-3xl space-y-8 text-center border-emerald-300 animate-fade-in shadow-light-glow">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white flex items-center justify-center mx-auto shadow-lg shadow-emerald-700/25">
            <CheckCircle2 className="w-12 h-12 stroke-[2.5]" />
          </div>

          <div className="space-y-3">
            <span className="text-xs font-extrabold uppercase tracking-widest text-emerald-800 bg-emerald-100 px-4 py-1.5 rounded-full border border-emerald-300">
              Estimated Roofing Cost Range
            </span>

            <div className="text-4xl sm:text-6xl font-black tracking-tight text-slate-900 zippay-gradient-text pt-2">
              {formatCurrency(estimateResult.estimate_low, estimateResult.currency)} – {formatCurrency(estimateResult.estimate_high, estimateResult.currency)}
            </div>

            <p className="text-slate-600 text-xs sm:text-sm max-w-md mx-auto font-semibold leading-relaxed">
              Calculated live using MongoDB Config Version #{estimateResult.config_version} for {business.name}.
            </p>
          </div>

          {/* Breakdown Widget */}
          <div className="p-6 rounded-2xl bg-white border border-stone-200 text-left space-y-3 text-xs shadow-sm">
            <div className="flex justify-between items-center text-slate-900 font-extrabold border-b border-stone-200 pb-3">
              <span>Prepared for {contact.name}</span>
              <span className="text-emerald-700">{business.name}</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-slate-600 font-medium pt-1">
              <div>Roof Area: <strong className="text-slate-900">{estimateResult.breakdown?.roof_area} sq ft</strong></div>
              <div>Base Rate: <strong className="text-slate-900">${estimateResult.breakdown?.material_rate}/sq ft</strong></div>
              <div>Tear Off: <strong className="text-slate-900">${estimateResult.breakdown?.tear_off_rate}/sq ft</strong></div>
              <div>Flat Permit Fee: <strong className="text-slate-900">${estimateResult.breakdown?.permit_fee}</strong></div>
            </div>
          </div>

          <button
            onClick={handleRestart}
            className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-white border border-stone-300 hover:bg-stone-50 text-slate-900 font-extrabold text-xs uppercase tracking-wider transition-all shadow-sm"
          >
            <RotateCcw className="w-4 h-4 text-emerald-600" />
            Calculate Another Estimate
          </button>
        </div>
      )}
    </div>
  );
}
