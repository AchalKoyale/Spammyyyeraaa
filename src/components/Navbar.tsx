import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Sparkles, 
  Sun, 
  Moon, 
  ShieldCheck, 
  LogOut, 
  PlusCircle, 
  Database, 
  User as UserIcon,
  Share2,
  Check
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useProfile } from '../context/ProfileContext';
import { useTheme } from '../context/ThemeContext';
import { getSupabaseConfig } from '../lib/supabase';
import { SupabaseSetupModal } from './SupabaseSetupModal';

interface NavbarProps {
  onOpenCreatePost?: () => void;
  onOpenEditProfile?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenCreatePost, onOpenEditProfile }) => {
  const { user, isAdmin, logout } = useAuth();
  const { profile } = useProfile();
  const { theme, toggleTheme } = useTheme();
  const { isConfigured } = getSupabaseConfig();
  const [showDbModal, setShowDbModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const location = useLocation();

  const handleShareWebsite = () => {
    navigator.clipboard.writeText(window.location.origin);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full glass-nav border-b border-warm-border dark:border-warm-darkBorder transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
          
          {/* Logo & Brand */}
          <Link 
            to="/" 
            className="flex items-center gap-2 group focus:outline-none"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-charcoal-900 dark:bg-cream-100 text-cream-50 dark:text-charcoal-900 flex items-center justify-center font-serif text-lg font-bold shadow-sm transition-transform group-hover:scale-105">
              S
            </div>
            <div className="flex flex-col">
              <span className="font-display font-bold tracking-widest text-lg sm:text-xl text-charcoal-950 dark:text-cream-50 flex items-center gap-1.5">
                {profile.website_title || 'SPAMMYERA'}
                <Sparkles className="w-3.5 h-3.5 text-warm-accent fill-warm-accent/20 animate-pulse-subtle" />
              </span>
              <span className="text-[10px] sm:text-xs tracking-wider text-charcoal-700 dark:text-cream-300 font-mono -mt-1 hidden sm:block">
                @{profile.username}’s photo dump
              </span>
            </div>
          </Link>

          {/* Action Center */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* Supabase status indicator badge */}
            <button
              onClick={() => setShowDbModal(true)}
              className={`text-xs px-2.5 py-1 rounded-full font-mono flex items-center gap-1.5 transition-all border ${
                isConfigured 
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/50' 
                  : 'bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/40 dark:text-amber-200 dark:border-amber-800/50'
              }`}
              title="Click to view Database & Supabase connection"
            >
              <Database className="w-3 h-3" />
              <span className="hidden md:inline">
                {isConfigured ? 'Supabase Connected' : 'Demo Mode (Click to setup)'}
              </span>
              <span className={`w-1.5 h-1.5 rounded-full ${isConfigured ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
            </button>

            {/* Share link button */}
            <button
              onClick={handleShareWebsite}
              className="p-2 sm:px-3 sm:py-1.5 text-xs font-medium rounded-full border border-warm-border dark:border-warm-darkBorder hover:bg-cream-200/60 dark:hover:bg-charcoal-800 transition-colors flex items-center gap-1.5"
              title="Share gallery link"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{copiedLink ? 'Copied Link!' : 'Share'}</span>
            </button>

            {/* Dark/Light mode toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full border border-warm-border dark:border-warm-darkBorder hover:bg-cream-200/60 dark:hover:bg-charcoal-800 text-charcoal-800 dark:text-cream-200 transition-transform active:scale-95"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-warm-accent" />
              ) : (
                <Moon className="w-4 h-4 text-charcoal-700" />
              )}
            </button>

            {/* Admin Controls */}
            {isAdmin ? (
              <div className="flex items-center gap-2">
                {onOpenCreatePost && (
                  <button
                    onClick={onOpenCreatePost}
                    className="flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full bg-charcoal-900 hover:bg-black dark:bg-cream-100 dark:hover:bg-white text-cream-50 dark:text-charcoal-900 text-xs sm:text-sm font-medium shadow-sm transition-all active:scale-95"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span className="hidden sm:inline">New Dump</span>
                  </button>
                )}

                <Link
                  to="/admin"
                  className={`p-1.5 rounded-full border transition-all ${
                    location.pathname === '/admin'
                      ? 'border-warm-accent ring-2 ring-warm-accent/30'
                      : 'border-warm-border dark:border-warm-darkBorder hover:border-charcoal-700'
                  }`}
                  title="Admin Dashboard"
                >
                  <img
                    src={profile.avatar_url}
                    alt={profile.display_name}
                    className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover"
                  />
                </Link>

                <button
                  onClick={logout}
                  className="p-2 text-charcoal-600 hover:text-red-600 dark:text-cream-400 dark:hover:text-red-400 transition-colors"
                  title="Sign out of owner dashboard"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-1.5 rounded-full border border-warm-border dark:border-warm-darkBorder hover:border-charcoal-900 dark:hover:border-cream-100 text-xs font-medium text-charcoal-800 dark:text-cream-200 transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-warm-accent" />
                <span>Owner Login</span>
              </Link>
            )}

          </div>

        </div>
      </header>

      {/* Supabase modal */}
      {showDbModal && <SupabaseSetupModal onClose={() => setShowDbModal(false)} />}
    </>
  );
};
