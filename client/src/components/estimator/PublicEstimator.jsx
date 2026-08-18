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
  RotateCcw
} from 'lucide-react';

export default function PublicEstimator() {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);

  // Form step state
  const [currentStep, setCurrentStep] = useState(0); // 0 to questions.length = questions, questions.length = contact, questions.length + 1 = result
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
  const business = config?.business || { name: 'Northline Roofing & Exteriors', region: 'Columbus, OH', currency: 'USD' };

  // Current question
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

  // Loading State UI
  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center space-y-4">
        <div className="relative">
          <div className="w-16 h-16 rounded-full border-4 border-sky-500/20 border-t-sky-500 animate-spin"></div>
          <Calculator className="w-6 h-6 text-sky-400 absolute inset-0 m-auto" />
        </div>
        <div className="space-y-1">
          <h3 className="text-xl font-bold text-white">Loading Roofing Estimator...</h3>
          <p className="text-sm text-slate-400">Fetching pricing configuration from Northline Roofing & Exteriors</p>
        </div>
      </div>
    );
  }

  // Error Loading Config UI
  if (fetchError) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-6">
        <div className="glass-panel max-w-md w-full p-8 rounded-2xl text-center space-y-6 border border-rose-500/30">
          <div className="w-14 h-14 rounded-full bg-rose-500/10 text-rose-400 flex items-center justify-center mx-auto">
            <AlertCircle className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-white">Connection Error</h3>
            <p className="text-sm text-slate-300">{fetchError}</p>
          </div>
          <button
            onClick={loadConfig}
            className="w-full py-3 px-6 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-semibold transition-all shadow-lg shadow-sky-600/30"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 sm:py-12 space-y-8">
      {/* Business Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-400 text-xs sm:text-sm font-medium">
          <Building2 className="w-4 h-4" />
          <span>{business.name}</span>
          <span className="text-slate-600">•</span>
          <MapPin className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-300">{business.region}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Instant Roofing Cost Estimator
        </h1>
        <p className="text-slate-400 text-sm sm:text-base max-w-lg mx-auto">
          Get an accurate, personalized estimate range for your roofing project in seconds.
        </p>
      </div>

      {/* Progress Bar (Visible during questions & contact) */}
      {!isResultStep && (
        <div className="space-y-2">
          <div className="flex justify-between text-xs font-semibold text-slate-400 px-1">
            <span>
              {isQuestionStep ? `Step ${currentStep + 1} of ${questions.length + 1}` : 'Final Step'}
            </span>
            <span>
              {Math.round(((currentStep + 1) / (questions.length + 1)) * 100)}% Complete
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-sky-500 to-blue-600 transition-all duration-300 rounded-full"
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
              className={`flex items-center gap-2 px-5 py-3 rounded-xl font-medium text-sm transition-all ${
                currentStep === 0
                  ? 'opacity-0 pointer-events-none'
                  : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300'
              }`}
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>

            <button
              type="button"
              onClick={handleNext}
              className="flex items-center gap-2 px-7 py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-sm sm:text-base shadow-lg shadow-sky-600/30 transition-all ml-auto hover:translate-x-0.5"
            >
              Continue
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* CONTACT CAPTURE STEP */}
      {isContactStep && (
        <form onSubmit={handleSubmitEstimate} className="glass-panel p-6 sm:p-8 rounded-2xl space-y-6 shadow-xl border border-slate-800">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-sky-400" />
              Where should we send your estimate?
            </h2>
            <p className="text-sm text-slate-400">
              Provide your details to calculate and view your official estimate range.
            </p>
          </div>

          {submitError && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-3 text-rose-300 text-sm">
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">{submitError}</p>
              </div>
            </div>
          )}

          <div className="space-y-4">
            {/* Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Full Name <span className="text-sky-400">*</span>
              </label>
              <div className="relative flex items-center rounded-xl bg-slate-900/70 border border-slate-700 focus-within:border-sky-500">
                <User className="w-5 h-5 text-slate-400 ml-4 shrink-0" />
                <input
                  type="text"
                  value={contact.name}
                  onChange={(e) => handleContactChange('name', e.target.value)}
                  placeholder="e.g. John Doe"
                  className="w-full p-3.5 bg-transparent text-white font-medium focus:outline-none placeholder:text-slate-500"
                />
              </div>
              {fieldErrors.name && (
                <p className="text-rose-400 text-xs font-medium mt-1 pl-1">{fieldErrors.name}</p>
              )}
            </div>

            {/* Phone */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Phone Number <span className="text-sky-400">*</span>
              </label>
              <div className="relative flex items-center rounded-xl bg-slate-900/70 border border-slate-700 focus-within:border-sky-500">
                <Phone className="w-5 h-5 text-slate-400 ml-4 shrink-0" />
                <input
                  type="tel"
                  value={contact.phone}
                  onChange={(e) => handleContactChange('phone', e.target.value)}
                  placeholder="e.g. (614) 555-0199"
                  className="w-full p-3.5 bg-transparent text-white font-medium focus:outline-none placeholder:text-slate-500"
                />
              </div>
              {fieldErrors.phone && (
                <p className="text-rose-400 text-xs font-medium mt-1 pl-1">{fieldErrors.phone}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Email Address <span className="text-sky-400">*</span>
              </label>
              <div className="relative flex items-center rounded-xl bg-slate-900/70 border border-slate-700 focus-within:border-sky-500">
                <Mail className="w-5 h-5 text-slate-400 ml-4 shrink-0" />
                <input
                  type="email"
                  value={contact.email}
                  onChange={(e) => handleContactChange('email', e.target.value)}
                  placeholder="e.g. john@example.com"
                  className="w-full p-3.5 bg-transparent text-white font-medium focus:outline-none placeholder:text-slate-500"
                />
              </div>
              {fieldErrors.email && (
                <p className="text-rose-400 text-xs font-medium mt-1 pl-1">{fieldErrors.email}</p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={handleBack}
              disabled={submitting}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium text-sm transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold text-base shadow-xl shadow-sky-600/30 transition-all hover:scale-[1.02] disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Calculating...
                </>
              ) : (
                <>
                  Calculate Estimate
                  <CheckCircle2 className="w-5 h-5" />
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* ESTIMATE RESULT STEP */}
      {isResultStep && estimateResult && (
        <div className="glass-panel p-8 sm:p-10 rounded-3xl space-y-8 text-center border border-sky-500/30 shadow-2xl shadow-sky-950/50 animate-fadeIn">
          <div className="w-16 h-16 rounded-2xl bg-sky-500/10 border border-sky-500/30 text-sky-400 flex items-center justify-center mx-auto shadow-inner">
            <CheckCircle2 className="w-10 h-10 stroke-[2.5]" />
          </div>

          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-sky-400 bg-sky-500/10 px-3 py-1 rounded-full border border-sky-500/20">
              Estimated Roofing Cost
            </span>
            
            <div className="text-4xl sm:text-5xl font-black text-white tracking-tight pt-2">
              {formatCurrency(estimateResult.estimate_low, estimateResult.currency)} – {formatCurrency(estimateResult.estimate_high, estimateResult.currency)}
            </div>

            <p className="text-slate-300 text-sm sm:text-base max-w-md mx-auto leading-relaxed pt-1">
              This estimated range is based on your specified roof dimensions, selected materials, and height factors.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 text-left space-y-2 text-xs text-slate-400">
            <div className="flex justify-between items-center text-slate-300 font-semibold border-b border-slate-800 pb-2">
              <span>Prepared for {contact.name}</span>
              <span>{business.name}</span>
            </div>
            <p>Config Version: #{estimateResult.config_version} • Pricing Currency: {estimateResult.currency}</p>
            <p>Our team at Northline Roofing & Exteriors ({business.region}) will review your submission and contact you at {contact.phone} to schedule a detailed site inspection.</p>
          </div>

          <div className="pt-2">
            <button
              onClick={handleRestart}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-medium text-sm transition-all"
            >
              <RotateCcw className="w-4 h-4" />
              Calculate Another Estimate
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
