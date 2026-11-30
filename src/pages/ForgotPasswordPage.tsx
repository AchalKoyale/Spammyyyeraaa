import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Mail, Check, AlertCircle, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useProfile } from '../context/ProfileContext';

export const ForgotPasswordPage: React.FC = () => {
  const { resetPassword } = useAuth();
  const { profile } = useProfile();

  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    const res = await resetPassword(email);
    setIsLoading(false);
    if (res.error) {
      setErrorMsg(res.error.message);
    } else {
      setSuccessMsg(res.message || 'Password reset link sent to your inbox.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-cream-50 dark:bg-charcoal-950 text-charcoal-900 dark:text-cream-50 transition-colors">
      <div className="w-full max-w-md">
        
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-mono text-charcoal-600 dark:text-cream-400 hover:text-charcoal-950 dark:hover:text-cream-50 mb-6 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Owner Login</span>
        </Link>

        <div className="p-8 sm:p-10 rounded-3xl bg-cream-100 dark:bg-charcoal-900 border border-warm-border dark:border-warm-darkBorder shadow-xl">
          <div className="text-center mb-6">
            <h1 className="font-serif text-2xl font-bold text-charcoal-950 dark:text-cream-50 mb-1">
              Reset Password
            </h1>
            <p className="text-xs text-charcoal-600 dark:text-cream-400 font-sans">
              Enter your email address and we'll send you recovery instructions.
            </p>
          </div>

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

          <form onSubmit={handleReset} className="space-y-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-charcoal-700 dark:text-cream-300 mb-1.5">
                Owner Email Address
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

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-xl bg-charcoal-900 hover:bg-black dark:bg-cream-100 dark:hover:bg-white text-cream-50 dark:text-charcoal-900 text-xs font-medium shadow-md transition-all disabled:opacity-50"
            >
              {isLoading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};
