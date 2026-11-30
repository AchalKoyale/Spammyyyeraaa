import React, { useState } from 'react';
import { 
  MapPin, 
  Share2, 
  Edit3, 
  Plus, 
  Check, 
  Sparkles, 
  Camera, 
  ExternalLink, 
  Layers, 
  Heart 
} from 'lucide-react';
import { InstagramIcon } from './InstagramIcon';
import { useProfile } from '../context/ProfileContext';
import { useAuth } from '../context/AuthContext';
import { usePosts } from '../context/PostContext';

interface ProfileHeroProps {
  onOpenEditProfile: () => void;
  onOpenCreatePost: () => void;
}

export const ProfileHero: React.FC<ProfileHeroProps> = ({ onOpenEditProfile, onOpenCreatePost }) => {
  const { profile } = useProfile();
  const { isAdmin } = useAuth();
  const { posts } = usePosts();
  const [copied, setCopied] = useState(false);

  // Statistics calculations
  const publishedPosts = posts.filter(p => !p.is_draft);
  const totalPhotos = publishedPosts.reduce((acc, p) => acc + (p.images?.length || 1), 0);
  const totalLikes = publishedPosts.reduce((acc, p) => acc + (p.likes_count || 0), 0);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.origin);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <section className="relative pt-8 pb-10 sm:pt-12 sm:pb-14 border-b border-warm-border dark:border-warm-darkBorder bg-gradient-to-b from-cream-100/60 to-transparent dark:from-charcoal-900/40">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
        
        {/* Profile Avatar with story ring and live update */}
        <div className="relative inline-block mx-auto mb-5 sm:mb-6 group">
          <div className="p-1 rounded-full bg-gradient-to-tr from-warm-accent via-cream-300 to-warm-accent/40 dark:from-warm-accent/80 dark:to-charcoal-700 shadow-md">
            <div className="p-0.5 rounded-full bg-cream-50 dark:bg-charcoal-950">
              <img
                src={profile.avatar_url}
                alt={profile.display_name}
                className="w-24 h-24 sm:w-32 sm:h-32 rounded-full object-cover shadow-inner transition-transform duration-500 group-hover:scale-[1.02]"
              />
            </div>
          </div>

          {/* Quick Edit avatar overlay for Admin */}
          {isAdmin && (
            <button
              onClick={onOpenEditProfile}
              className="absolute bottom-1 right-1 p-2 rounded-full bg-charcoal-900 dark:bg-cream-100 text-cream-50 dark:text-charcoal-900 shadow-md hover:scale-110 transition-transform"
              title="Edit Profile & Picture"
            >
              <Camera className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Tagline Badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono tracking-wider uppercase text-charcoal-700 dark:text-cream-300 bg-cream-200/50 dark:bg-charcoal-800/60 mb-3 border border-warm-border dark:border-warm-darkBorder">
          <Sparkles className="w-3 h-3 text-warm-accent" />
          <span>{profile.tagline || 'Welcome to my little corner of the internet.'}</span>
        </div>

        {/* Display Name & Username */}
        <h1 className="font-serif text-3xl sm:text-5xl font-medium tracking-tight text-charcoal-950 dark:text-cream-50 mb-2">
          {profile.display_name}
        </h1>
        <p className="font-mono text-xs sm:text-sm text-charcoal-600 dark:text-cream-400 mb-4">
          @{profile.username}
        </p>

        {/* Personal Bio */}
        <p className="max-w-xl mx-auto text-sm sm:text-base leading-relaxed text-charcoal-800 dark:text-cream-200 font-normal mb-6 italic">
          "{profile.bio}"
        </p>

        {/* Meta Stats Bar */}
        <div className="flex items-center justify-center gap-6 sm:gap-10 py-3 px-6 max-w-md mx-auto mb-6 rounded-2xl bg-cream-100/80 dark:bg-charcoal-900/60 border border-warm-border dark:border-warm-darkBorder shadow-sm backdrop-blur-sm">
          <div className="text-center">
            <span className="block font-serif text-xl sm:text-2xl font-semibold text-charcoal-950 dark:text-cream-50">
              {publishedPosts.length}
            </span>
            <span className="text-[11px] font-mono tracking-wider uppercase text-charcoal-600 dark:text-cream-400">
              Dumps
            </span>
          </div>

          <div className="w-px h-8 bg-warm-border dark:bg-warm-darkBorder" />

          <div className="text-center">
            <span className="block font-serif text-xl sm:text-2xl font-semibold text-charcoal-950 dark:text-cream-50 flex items-center justify-center gap-1">
              <Layers className="w-4 h-4 text-warm-accent inline -mt-0.5" />
              {totalPhotos}
            </span>
            <span className="text-[11px] font-mono tracking-wider uppercase text-charcoal-600 dark:text-cream-400">
              Photos
            </span>
          </div>

          <div className="w-px h-8 bg-warm-border dark:bg-warm-darkBorder" />

          <div className="text-center">
            <span className="block font-serif text-xl sm:text-2xl font-semibold text-charcoal-950 dark:text-cream-50 flex items-center justify-center gap-1">
              <Heart className="w-4 h-4 text-warm-terracotta inline -mt-0.5 fill-warm-terracotta/30" />
              {totalLikes}
            </span>
            <span className="text-[11px] font-mono tracking-wider uppercase text-charcoal-600 dark:text-cream-400">
              Appreciations
            </span>
          </div>
        </div>

        {/* Social Links & Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 text-xs">
          
          {/* Location badge */}
          {profile.location && (
            <div className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-cream-200/50 dark:bg-charcoal-800/50 border border-warm-border dark:border-warm-darkBorder text-charcoal-700 dark:text-cream-300">
              <MapPin className="w-3.5 h-3.5 text-warm-accent" />
              <span>{profile.location}</span>
            </div>
          )}

          {/* Instagram Link */}
          {profile.instagram_url && (
            <a
              href={profile.instagram_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-warm-border dark:border-warm-darkBorder hover:border-charcoal-900 dark:hover:border-cream-100 hover:bg-cream-100 dark:hover:bg-charcoal-800 transition-colors text-charcoal-900 dark:text-cream-100 font-medium"
            >
              <InstagramIcon className="w-3.5 h-3.5 text-[#E1306C]" />
              <span>Instagram</span>
              <ExternalLink className="w-3 h-3 opacity-60" />
            </a>
          )}

          {/* Share Bio Link */}
          <button
            onClick={handleCopyLink}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-cream-200/80 hover:bg-cream-300 dark:bg-charcoal-800 dark:hover:bg-charcoal-700 transition-colors text-charcoal-900 dark:text-cream-100 font-medium"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
            <span>{copied ? 'Link Copied to Clipboard!' : 'Share Gallery'}</span>
          </button>

          {/* Owner Quick Controls */}
          {isAdmin && (
            <div className="flex items-center gap-2 mt-2 sm:mt-0">
              <button
                onClick={onOpenEditProfile}
                className="flex items-center gap-1 px-3 py-1.5 rounded-full border border-warm-accent text-warm-accent hover:bg-warm-accent hover:text-white dark:hover:text-charcoal-950 font-medium transition-colors"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Profile</span>
              </button>

              <button
                onClick={onOpenCreatePost}
                className="flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-charcoal-900 dark:bg-cream-100 text-cream-50 dark:text-charcoal-900 font-medium hover:opacity-90 transition-opacity"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Upload New Dump</span>
              </button>
            </div>
          )}

        </div>

      </div>
    </section>
  );
};
