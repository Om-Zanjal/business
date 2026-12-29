import React, { useState, useEffect } from 'react';
import {
  X, Mail, Lock, User, Check, Loader2,
  Facebook, Linkedin, ShieldCheck, Info,
  Zap, ShoppingBag
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile } from '../lib/types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: UserProfile) => void;
  initialMode?: 'login' | 'register';
}

const TermsContent = () => (
  <div className="space-y-6 text-sm text-gray-600 leading-relaxed font-medium">
    <section>
      <h4 className="text-oprent-purple font-black uppercase tracking-widest text-xs mb-2 flex items-center gap-2">
        <ShieldCheck size={14} /> 1. User Eligibility
      </h4>
      <p>By registering with Oprent, you certify that you are at least 18 years of age. Users must provide valid government-issued identification upon request.</p>
    </section>
    <section>
      <h4 className="text-oprent-purple font-black uppercase tracking-widest text-xs mb-2 flex items-center gap-2">
        <Info size={14} /> 2. Liability
      </h4>
      <p>Lenders ensure safety. Renters are liable for damages beyond wear and tear. Oprent is a platform, not a direct party to the rental.</p>
    </section>
  </div>
);

const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onAuthSuccess,
  initialMode = 'login',
}) => {
  const [isLogin, setIsLogin] = useState(initialMode === 'login');
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [showTermsOverlay, setShowTermsOverlay] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    phone: '',
  });

  useEffect(() => {
    if (isOpen) {
      setShowForgotPassword(false);
      setAgreedToTerms(false);
      setShowTermsOverlay(false);
      setIsLoading(false);
      setIsSuccess(false);
      setError(null);
      setFormData({ email: '', password: '', fullName: '', phone: '' });
      document.body.style.overflow = 'hidden';
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') onClose();
      };
      window.addEventListener('keydown', onKey);
      return () => {
        window.removeEventListener('keydown', onKey);
        document.body.style.overflow = 'auto';
      };
    }
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      setIsLogin(initialMode === 'login');
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const validate = () => {
    if (!formData.email.includes('@')) return 'Please enter a valid email.';
    if (formData.password.length < 6) return 'Password must be at least 6 characters.';
    if (!isLogin) {
      if (!formData.fullName.trim()) return 'Full name is required.';
      if (!agreedToTerms) return 'You must agree to the Terms & Conditions.';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsLoading(false);
    setIsSuccess(true);

    const displayName = isLogin
      ? (formData.email.split('@')[0]?.replace(/[._-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) || 'Guest User')
      : formData.fullName.trim();

    setTimeout(() => {
      onAuthSuccess({
        name: displayName,
        email: formData.email.trim(),
        phone: formData.phone.trim() || undefined,
      });
      onClose();
    }, 1000);
  };

  const handleSocialLogin = async (provider: string) => {
    setIsLoading(true);
    setError(null);
    await new Promise((resolve) => setTimeout(resolve, 600));
    setIsLoading(false);
    setIsSuccess(true);

    setTimeout(() => {
      onAuthSuccess({
        name: `${provider} User`,
        email: `user@${provider.toLowerCase()}.example.com`,
      });
      onClose();
    }, 800);
  };

  const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsLoading(false);
    setError('Password reset link sent to your email!');
    setTimeout(() => setShowForgotPassword(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/75 backdrop-blur-md" onClick={onClose} />

      <div className="relative bg-white w-full max-w-[850px] h-[85vh] md:h-auto md:min-h-[550px] rounded-[40px] overflow-hidden shadow-2xl animate-scale-up border border-white/20">
        {/* Success Overlay */}
        <AnimatePresence>
          {isSuccess && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-[100] bg-white flex flex-col items-center justify-center p-12 text-center"
            >
              <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mb-6">
                <Check className="text-green-500" size={48} strokeWidth={4} />
              </div>
              <h3 className="text-2xl font-black text-oprent-purple uppercase tracking-tight">Verified!</h3>
              <p className="text-gray-500 font-bold mt-2">Welcome to the Oprent family.</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Terms Overlay */}
        <AnimatePresence>
          {showTermsOverlay && (
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="absolute inset-0 z-[90] bg-white flex flex-col"
            >
              <div className="p-8 border-b bg-gray-50/50 flex items-center justify-between">
                <h3 className="text-xl font-black text-oprent-purple uppercase tracking-widest">Platform Terms</h3>
                <button
                  onClick={() => setShowTermsOverlay(false)}
                  className="p-2 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-xl transition-colors"
                >
                  <X size={24} />
                </button>
              </div>
              <div className="flex-grow p-8 overflow-y-auto no-scrollbar">
                <TermsContent />
              </div>
              <div className="p-6 border-t bg-gray-50/30">
                <button
                  onClick={() => {
                    setAgreedToTerms(true);
                    setShowTermsOverlay(false);
                    setError(null);
                  }}
                  className="w-full bg-oprent-purple text-oprent-yellow py-4 rounded-2xl font-black uppercase tracking-widest hover:brightness-110 active:scale-95 transition-all shadow-lg"
                >
                  Accept Terms
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-6 right-6 p-2 text-gray-400 hover:text-red-500 transition-colors z-[60] bg-white/80 rounded-full"
        >
          <X size={20} />
        </button>

        {/* Sliding Panels Container */}
        <div className="relative w-full h-full md:min-h-[550px] flex">
          {/* Sign Up Form (Left on Desktop, Top on Mobile) */}
          <div
            className={`absolute top-0 left-0 w-full md:w-1/2 h-1/2 md:h-full overflow-y-auto md:overflow-visible transition-all duration-700 ease-in-out z-10 ${
              isLogin
                ? 'opacity-0 translate-y-full md:translate-y-0 md:translate-x-full pointer-events-none'
                : 'opacity-100 translate-y-0 translate-x-0'
            }`}
          >
            <div className="p-4 py-8 md:p-10 min-h-full flex flex-col justify-center items-center text-center">
              <h2 className="text-2xl md:text-3xl font-black text-gray-900 mb-2 md:mb-4">Create your account</h2>
              <div className="flex gap-2 md:gap-3 mb-4 md:mb-6">
                <button
                  type="button"
                  onClick={() => handleSocialLogin('Facebook')}
                  aria-label="Continue with Facebook"
                  className="p-1.5 md:p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all"
                >
                  <Facebook size={16} className="text-blue-600 md:w-[18px] md:h-[18px]" />
                </button>
                <button
                  type="button"
                  onClick={() => handleSocialLogin('Google')}
                  aria-label="Continue with Google"
                  className="p-1.5 md:p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all"
                >
                  <svg className="w-4 h-4 md:w-[18px] md:h-[18px]" viewBox="0 0 24 24">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => handleSocialLogin('LinkedIn')}
                  aria-label="Continue with LinkedIn"
                  className="p-1.5 md:p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all"
                >
                  <Linkedin size={16} className="text-blue-700 md:w-[18px] md:h-[18px]" />
                </button>
              </div>
              <p className="text-gray-400 text-[10px] md:text-xs font-bold uppercase tracking-widest mb-4 md:mb-6">or use your email</p>

              <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-2 md:space-y-3">
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    placeholder="Full Name"
                    className="w-full bg-gray-100 border-none p-2.5 md:p-3 pl-10 md:pl-12 rounded-xl focus:ring-2 focus:ring-oprent-purple outline-none transition-all font-bold text-xs md:text-sm"
                  />
                </div>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="Email Address"
                    className="w-full bg-gray-100 border-none p-2.5 md:p-3 pl-10 md:pl-12 rounded-xl focus:ring-2 focus:ring-oprent-purple outline-none transition-all font-bold text-xs md:text-sm"
                  />
                </div>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    placeholder="Password"
                    className="w-full bg-gray-100 border-none p-2.5 md:p-3 pl-10 md:pl-12 rounded-xl focus:ring-2 focus:ring-oprent-purple outline-none transition-all font-bold text-xs md:text-sm"
                  />
                </div>

                {error && <p className="text-red-500 text-[10px] font-black uppercase tracking-widest text-left ml-1">{error}</p>}

                <label className="flex items-start gap-2 cursor-pointer group pt-1">
                  <button
                    type="button"
                    onClick={() => setAgreedToTerms(!agreedToTerms)}
                    className={`mt-0.5 w-3.5 h-3.5 rounded border flex items-center justify-center transition-all ${
                      agreedToTerms ? 'bg-oprent-purple border-oprent-purple' : 'bg-gray-100 border-gray-300'
                    }`}
                  >
                    {agreedToTerms && <Check className="text-oprent-yellow" size={10} strokeWidth={4} />}
                  </button>
                  <span className="text-[9px] font-black text-gray-500 uppercase tracking-tighter text-left">
                    I agree to{' '}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowTermsOverlay(true);
                      }}
                      className="text-oprent-purple underline"
                    >
                      Terms
                    </button>
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-oprent-purple text-oprent-yellow py-3 md:py-3.5 rounded-xl font-black uppercase tracking-widest text-[10px] md:text-xs shadow-lg hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  {isLoading ? <Loader2 className="animate-spin" size={14} /> : 'Sign Up'}
                </button>

                <div className="mt-4">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">
                    Already have an account?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        setIsLogin(true);
                      }}
                      className="text-oprent-purple font-black hover:underline transition-all"
                    >
                      Sign In
                    </button>
                  </p>
                </div>
              </form>
            </div>
          </div>

          {/* Sign In Form (Right on Desktop, Bottom on Mobile) */}
          <div
            className={`absolute bottom-0 md:top-0 right-0 w-full md:w-1/2 h-1/2 md:h-full overflow-y-auto md:overflow-visible transition-all duration-700 ease-in-out z-10 ${
              !isLogin
                ? 'opacity-0 -translate-y-full md:translate-y-0 md:translate-x-[-100%] pointer-events-none'
                : 'opacity-100 translate-y-0 translate-x-0'
            }`}
          >
            <div className="p-4 py-8 md:p-10 min-h-full flex flex-col justify-center items-center text-center">
              <h2 className="text-2xl md:text-3xl font-black text-gray-900 mb-2 md:mb-4">Welcome Back</h2>
              <div className="flex gap-2 md:gap-3 mb-4 md:mb-6">
                <button
                  type="button"
                  onClick={() => handleSocialLogin('Facebook')}
                  aria-label="Continue with Facebook"
                  className="p-1.5 md:p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all"
                >
                  <Facebook size={16} className="text-blue-600 md:w-[18px] md:h-[18px]" />
                </button>
                <button
                  type="button"
                  onClick={() => handleSocialLogin('Google')}
                  aria-label="Continue with Google"
                  className="p-1.5 md:p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all"
                >
                  <svg className="w-4 h-4 md:w-[18px] md:h-[18px]" viewBox="0 0 24 24">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => handleSocialLogin('LinkedIn')}
                  aria-label="Continue with LinkedIn"
                  className="p-1.5 md:p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all"
                >
                  <Linkedin size={16} className="text-blue-700 md:w-[18px] md:h-[18px]" />
                </button>
              </div>
              <p className="text-gray-400 text-[10px] md:text-xs font-bold uppercase tracking-widest mb-4 md:mb-6">or use your account</p>

              <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-3 md:space-y-4">
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="Email Address"
                    className="w-full bg-gray-100 border-none p-3 md:p-4 pl-10 md:pl-12 rounded-xl focus:ring-2 focus:ring-oprent-purple outline-none transition-all font-bold text-xs md:text-sm"
                  />
                </div>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    placeholder="Password"
                    className="w-full bg-gray-100 border-none p-3 md:p-4 pl-10 md:pl-12 rounded-xl focus:ring-2 focus:ring-oprent-purple outline-none transition-all font-bold text-xs md:text-sm"
                  />
                </div>

                <div className="text-right">
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setShowForgotPassword(true);
                    }}
                    className="text-[10px] md:text-xs font-bold text-gray-500 hover:text-oprent-purple transition-colors"
                  >
                    Forgot password?
                  </button>
                </div>

                {error && <p className="text-red-500 text-[10px] font-black uppercase tracking-widest text-left ml-1">{error}</p>}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-oprent-purple text-oprent-yellow py-3 md:py-4 rounded-xl font-black uppercase tracking-widest text-[10px] md:text-xs shadow-lg hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  {isLoading ? <Loader2 className="animate-spin" size={14} /> : 'Sign In'}
                </button>

                <div className="mt-4">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">
                    Don't have an account?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        setIsLogin(false);
                      }}
                      className="text-oprent-purple font-black hover:underline transition-all"
                    >
                      Sign Up
                    </button>
                  </p>
                </div>
              </form>
            </div>
          </div>

          {/* Sliding Overlay Container */}
          <div
            className={`absolute left-0 md:left-1/2 w-full md:w-1/2 h-1/2 md:h-full overflow-hidden transition-all duration-700 ease-in-out z-[50] ${
              isLogin ? 'top-0 md:top-0 md:-translate-x-full' : 'top-1/2 md:top-0 md:translate-x-0'
            }`}
          >
            <div
              className={`relative h-[200%] md:h-full w-full md:w-[200%] transition-all duration-700 ease-in-out ${
                isLogin
                  ? 'translate-y-0 md:translate-y-0 md:translate-x-0'
                  : '-translate-y-1/2 md:translate-y-0 md:-translate-x-1/2'
              }`}
            >
              {/* Gradient Background */}
              <div className="absolute inset-0 z-0 bg-gradient-to-br from-oprent-purple via-[#3c074e] to-[#4a0e5e]" />

              {/* Subtle Pattern */}
              <div
                className="absolute inset-0 opacity-10 pointer-events-none z-10"
                style={{
                  backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
                  backgroundSize: '30px 30px',
                }}
              />

              {/* Overlay Panels */}
              <div className="flex flex-col md:flex-row h-full relative z-20">
                {/* Left Overlay (Shown in Login mode) */}
                <div
                  className={`w-full md:w-1/2 h-1/2 md:h-full overflow-y-auto no-scrollbar md:overflow-visible flex flex-col justify-center items-center text-center p-6 md:p-12 text-white transition-all duration-700 relative ${
                    isLogin ? 'translate-y-0 md:translate-x-0' : 'translate-y-full md:translate-y-0 md:translate-x-full'
                  }`}
                >
                  <div className="bg-white/10 backdrop-blur-xl p-6 md:p-10 rounded-[32px] border border-white/20 shadow-2xl max-w-[280px] md:max-w-sm">
                    <div className="w-10 h-10 md:w-16 md:h-16 bg-oprent-yellow/20 rounded-xl md:rounded-2xl flex items-center justify-center text-oprent-yellow mb-4 md:mb-6 mx-auto">
                      <Zap size={24} className="md:w-8 md:h-8" strokeWidth={2.5} />
                    </div>
                    <h2 className="text-2xl md:text-4xl font-black mb-2 md:mb-4 tracking-tight">Join Us</h2>
                    <p className="text-white/80 text-xs md:text-base font-medium mb-4 md:mb-8 leading-relaxed">
                      Rent anything, anywhere, anytime. Join our community today.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        setIsLogin(false);
                      }}
                      className="w-full py-3 md:py-4 bg-white text-oprent-purple rounded-xl md:rounded-2xl font-black uppercase tracking-widest text-[10px] md:text-xs hover:bg-oprent-yellow hover:text-oprent-purple transition-all active:scale-95 shadow-xl"
                    >
                      Get Started
                    </button>
                  </div>
                </div>

                {/* Right Overlay (Shown in Register mode) */}
                <div
                  className={`w-full md:w-1/2 h-1/2 md:h-full overflow-y-auto no-scrollbar md:overflow-visible flex flex-col justify-center items-center text-center p-6 md:p-12 text-white transition-all duration-700 relative ${
                    isLogin ? '-translate-y-full md:translate-y-0 md:-translate-x-full' : 'translate-y-0 md:translate-x-0'
                  }`}
                >
                  <div className="bg-white/10 backdrop-blur-xl p-6 md:p-10 rounded-[32px] border border-white/20 shadow-2xl max-w-[280px] md:max-w-sm">
                    <div className="w-10 h-10 md:w-16 md:h-16 bg-white/20 rounded-xl md:rounded-2xl flex items-center justify-center text-white mb-4 md:mb-6 mx-auto">
                      <ShoppingBag size={24} className="md:w-8 md:h-8" strokeWidth={2.5} />
                    </div>
                    <h2 className="text-2xl md:text-4xl font-black mb-2 md:mb-4 tracking-tight">Welcome to Oprent</h2>
                    <p className="text-white/80 text-xs md:text-base font-medium mb-4 md:mb-8 leading-relaxed">
                      Sign in to manage your rentals and continue your journey.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        setIsLogin(true);
                      }}
                      className="w-full py-3 md:py-4 bg-white text-oprent-purple rounded-xl md:rounded-2xl font-black uppercase tracking-widest text-[10px] md:text-xs hover:bg-oprent-yellow hover:text-oprent-purple transition-all active:scale-95 shadow-xl"
                    >
                      Sign In
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Forgot Password Overlay */}
        <AnimatePresence>
          {showForgotPassword && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="absolute inset-0 z-[110] bg-white flex flex-col items-center justify-center p-10 text-center"
            >
              <button
                onClick={() => setShowForgotPassword(false)}
                className="absolute top-6 right-6 p-2 text-gray-300 hover:text-red-500 transition-colors"
              >
                <X size={24} />
              </button>
              <div className="w-full max-w-sm space-y-6">
                <div className="w-16 h-16 bg-oprent-purple/5 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Lock className="text-oprent-purple" size={32} />
                </div>
                <h3 className="text-2xl font-black text-gray-900">Forgot Password?</h3>
                <p className="text-gray-500 font-medium">
                  Enter your email address and we'll send you a link to reset your password.
                </p>
                <form onSubmit={handleForgotPasswordSubmit} className="space-y-4">
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="Email Address"
                      required
                      className="w-full bg-gray-100 border-none p-4 pl-12 rounded-xl focus:ring-2 focus:ring-oprent-purple outline-none transition-all font-bold text-sm"
                    />
                  </div>
                  {error && <p className="text-xs font-bold text-oprent-purple">{error}</p>}
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-oprent-purple text-oprent-yellow py-4 rounded-xl font-black uppercase tracking-widest text-xs shadow-lg hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2"
                  >
                    {isLoading ? <Loader2 className="animate-spin" size={16} /> : 'Send Reset Link'}
                  </button>
                </form>
                <button
                  onClick={() => setShowForgotPassword(false)}
                  className="text-xs font-black text-oprent-purple uppercase tracking-widest hover:underline"
                >
                  Back to Login
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AuthModal;
