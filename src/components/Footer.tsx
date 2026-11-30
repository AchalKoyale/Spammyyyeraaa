import React from 'react';
import { ArrowUp, Sparkles, Heart } from 'lucide-react';
import { useProfile } from '../context/ProfileContext';

export const Footer: React.FC = () => {
  const { profile } = useProfile();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="w-full border-t border-warm-border dark:border-warm-darkBorder bg-cream-100/60 dark:bg-charcoal-900/60 py-12 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
        
        {/* Brand & Tagline */}
        <div className="flex flex-col items-center sm:items-start text-center sm:text-left">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-display font-bold tracking-widest text-lg text-charcoal-950 dark:text-cream-50">
              {profile.website_title || 'SPAMMYERA'}
            </span>
            <Sparkles className="w-3.5 h-3.5 text-warm-accent" />
          </div>
          <p className="text-xs text-charcoal-600 dark:text-cream-400 font-sans">
            A personal digital gallery & uncurated chaos by {profile.display_name}.
          </p>
        </div>

        {/* Center note */}
        <div className="text-xs font-mono text-charcoal-500 dark:text-cream-400 flex items-center gap-1.5">
          <span>Curated with</span>
          <Heart className="w-3.5 h-3.5 text-warm-terracotta fill-warm-terracotta/40" />
          <span>for aesthetic memories</span>
        </div>

        {/* Back to Top */}
        <button
          onClick={scrollToTop}
          className="flex items-center gap-1.5 px-4 py-2 rounded-full border border-warm-border dark:border-warm-darkBorder hover:bg-cream-200 dark:hover:bg-charcoal-800 text-xs font-mono text-charcoal-800 dark:text-cream-200 transition-colors shadow-sm"
        >
          <span>Back to Top</span>
          <ArrowUp className="w-3.5 h-3.5" />
        </button>

      </div>
    </footer>
  );
};
