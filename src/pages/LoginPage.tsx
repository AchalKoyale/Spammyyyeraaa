import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Sparkles, 
  ArrowLeft, 
  ShieldCheck, 
  Mail, 
  Lock, 
  AlertCircle, 
  Check,
  UserCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useProfile } from '../context/ProfileContext';

export const LoginPage: React.FC = () => {
  const { login, signUp, loginAsDemoAdmin, isConfigured } = useAuth();
  const { profile } = useProfile();
  const navigate = useNavigate();

  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    if (isSignUp) {
      const res = await signUp(email, password);
      setIsLoading(false);
      if (res.error) {
        setErrorMsg(res.error.message);
      } else {
        setSuccessMsg(res.message || 'Account created! Please check your email.');
      }
    } else {
      const res = await login(email, password);
      setIsLoading(false);
      if (res.error) {
        setErrorMsg(res.error.message);
      } else {
        navigate('/admin');
      }
    }
  };

  const handleDemoLogin = () => {
    loginAsDemoAdmin();
    navigate('/admin');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-cream-50 dark:bg-charcoal-950 text-charcoal-900 dark:text-cream-50 transition-colors">
      <div className="w-full max-w-md">
        
        {/* Back Link */}
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-mono text-charcoal-600 dark:text-cream-400 hover:text-charcoal-950 dark:hover:text-cream-50 mb-6 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to {profile.website_title || 'SPAMMYERA'} Gallery</span>
        </Link>

        {/* Card */}
        <div className="p-8 sm:p-10 rounded-3xl bg-cream-100 dark:bg-charcoal-900 border border-warm-border dark:border-warm-darkBorder shadow-xl">
          
          <div className="text-center mb-8">
            <div className="w-12 h-12 rounded-full bg-charcoal-900 dark:bg-cream-100 text-cream-50 dark:text-charcoal-900 flex items-center justify-center mx-auto mb-3 shadow-sm font-serif text-xl font-bold">
              S
            </div>
            <h1 className="font-serif text-2xl font-bold text-charcoal-950 dark:text-cream-50">
              {isSignUp ? 'Create Owner Account' : 'Owner Portal Sign In'}
            </h1>
            <p className="text-xs text-charcoal-600 dark:text-cream-400 font-sans mt-1">
              Authorized access for {profile.display_name} to curate dumps
            </p>
          </div>

          {/* Notifications */}
          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 text-xs font-mono flex items-center gap-2 border border-red-200 dark:border-red-800">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs font-mono flex items-center gap-2 border border-emerald-200 dark:border-emerald-800">
              <Check className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-charcoal-700 dark:text-cream-300 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-charcoal-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="achalkoyale@gmail.com"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-warm-border dark:border-warm-darkBorder bg-cream-50 dark:bg-charcoal-800 text-sm text-charcoal-950 dark:text-cream-50 focus:outline-none focus:ring-2 focus:ring-warm-accent/50"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-mono uppercase tracking-wider text-charcoal-700 dark:text-cream-300">
                  Password
                </label>
                {!isSignUp && (
                  <Link
                    to="/forgot-password"
                    className="text-[11px] font-mono text-warm-accent hover:underline"
                  >
                    Forgot Password?
                  </Link>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-charcoal-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-warm-border dark:border-warm-darkBorder bg-cream-50 dark:bg-charcoal-800 text-sm text-charcoal-950 dark:text-cream-50 focus:outline-none focus:ring-2 focus:ring-warm-accent/50"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-xl bg-charcoal-900 hover:bg-black dark:bg-cream-100 dark:hover:bg-white text-cream-50 dark:text-charcoal-900 text-xs font-medium shadow-md transition-all disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>{isSignUp ? 'Create Account' : 'Sign In as Owner'}</span>
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Switch */}
          <div className="mt-6 pt-6 border-t border-warm-border dark:border-warm-darkBorder text-center">
            <span className="text-[11px] font-mono text-charcoal-500 block mb-2">
              Instant Localhost Testing Mode:
            </span>
            <button
              type="button"
              onClick={handleDemoLogin}
              className="w-full py-2.5 rounded-xl border border-warm-accent text-warm-accent hover:bg-warm-accent hover:text-white dark:hover:text-charcoal-950 text-xs font-mono font-medium transition-colors flex items-center justify-center gap-1.5"
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>One-Click Owner Login (Demo)</span>
            </button>
          </div>

          {/* Toggle Login / SignUp */}
          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={() => {
                setIsSignUp(!isSignUp);
                setErrorMsg('');
                setSuccessMsg('');
              }}
              className="text-xs font-mono text-charcoal-600 dark:text-cream-400 hover:text-charcoal-950 dark:hover:text-cream-50 hover:underline"
            >
              {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
