import React, { useState } from 'react';
import { 
  X, 
  Database, 
  Copy, 
  Check, 
  ExternalLink, 
  Key, 
  Globe, 
  ShieldCheck, 
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import { getSupabaseConfig, setCustomSupabaseConfig, clearCustomSupabaseConfig } from '../lib/supabase';

interface SupabaseSetupModalProps {
  onClose: () => void;
}

export const SupabaseSetupModal: React.FC<SupabaseSetupModalProps> = ({ onClose }) => {
  const { url: currentUrl, anonKey: currentKey, isConfigured } = getSupabaseConfig();
  const [urlInput, setUrlInput] = useState(currentUrl || '');
  const [keyInput, setKeyInput] = useState(currentKey || '');
  const [copiedSql, setCopiedSql] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.startsWith('https://')) {
      alert('Supabase URL must start with https://');
      return;
    }
    setCustomSupabaseConfig(urlInput, keyInput);
    setSaveSuccess(true);
  };

  const handleCopySql = () => {
    const sqlScript = `-- Run this in Supabase SQL Editor:
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    display_name TEXT NOT NULL DEFAULT 'Achal Koyale',
    username TEXT NOT NULL DEFAULT 'achalkoyale',
    avatar_url TEXT DEFAULT 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
    bio TEXT DEFAULT 'a little corner of my chaos ✨ capturing fleeting moments, vintage fits & uncurated life.',
    tagline TEXT DEFAULT 'Welcome to my little corner of the internet.',
    website_title TEXT DEFAULT 'SPAMMYERA',
    instagram_url TEXT DEFAULT 'https://instagram.com/achalkoyale',
    pinterest_url TEXT DEFAULT '',
    tiktok_url TEXT DEFAULT '',
    spotify_url TEXT DEFAULT '',
    location TEXT DEFAULT 'Mumbai, India',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    slug TEXT NOT NULL UNIQUE,
    emoji TEXT DEFAULT '📸',
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID,
    category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
    caption TEXT DEFAULT '',
    hashtags TEXT[] DEFAULT ARRAY[]::TEXT[],
    location TEXT DEFAULT '',
    date_taken DATE DEFAULT CURRENT_DATE,
    is_draft BOOLEAN DEFAULT false,
    likes_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.post_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    caption TEXT DEFAULT '',
    order_index INTEGER NOT NULL DEFAULT 0,
    aspect_ratio TEXT DEFAULT 'portrait',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert Default Categories
INSERT INTO public.categories (name, slug, emoji, description)
VALUES 
    ('Random Dumps', 'random-dumps', '🎞️', 'Everyday photo dumps'),
    ('Selfies', 'selfies', '🤳', 'Golden hour selfies'),
    ('Fits & Fashion', 'fits-and-fashion', '👗', 'OOTD and styling'),
    ('Memories', 'memories', '💫', 'Milestones and nostalgia'),
    ('Travel', 'travel', '✈️', 'Wanderlust and views'),
    ('Art', 'art', '🎨', 'Sketches and art'),
    ('Everyday Life', 'everyday-life', '☕', 'Morning coffee and life')
ON CONFLICT (slug) DO NOTHING;

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_images ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public profiles are viewable by everyone" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Public can view categories" ON public.categories FOR SELECT USING (true);
CREATE POLICY "Public can view published posts" ON public.posts FOR SELECT USING (is_draft = false OR auth.role() = 'authenticated');
CREATE POLICY "Public can view post images" ON public.post_images FOR SELECT USING (true);

-- Insert storage bucket
INSERT INTO storage.buckets (id, name, public) VALUES ('spammyera-media', 'spammyera-media', true) ON CONFLICT (id) DO NOTHING;
CREATE POLICY "Public view storage" ON storage.objects FOR SELECT USING (bucket_id = 'spammyera-media');
CREATE POLICY "Authenticated upload" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'spammyera-media' AND auth.role() = 'authenticated');
`;

    navigator.clipboard.writeText(sqlScript);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-2xl bg-cream-50 dark:bg-charcoal-900 rounded-3xl shadow-2xl border border-warm-border dark:border-warm-darkBorder my-8 overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-warm-border dark:border-warm-darkBorder bg-cream-100/60 dark:bg-charcoal-800/50">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-warm-accent" />
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-charcoal-950 dark:text-cream-50">
              Supabase Backend Setup
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-cream-200 dark:hover:bg-charcoal-700 text-charcoal-600 dark:text-cream-400 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          
          {/* Status banner */}
          <div className={`p-4 rounded-2xl border flex items-start gap-3 ${
            isConfigured
              ? 'bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-200 dark:border-emerald-800'
              : 'bg-amber-50 text-amber-950 border-amber-200 dark:bg-amber-950/40 dark:text-amber-200 dark:border-amber-800'
          }`}>
            {isConfigured ? (
              <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            )}
            <div>
              <h4 className="font-semibold text-xs sm:text-sm font-mono uppercase tracking-wider">
                {isConfigured ? 'Live Supabase Connected' : 'Running in Zero-Friction Demo Mode'}
              </h4>
              <p className="text-xs mt-1 leading-relaxed opacity-90">
                {isConfigured
                  ? 'Your app is actively syncing authentication, multi-photo dumps, profiles, and image uploads to your Supabase PostgreSQL database and Storage bucket.'
                  : 'All features (multi-photo carousel uploads, profile picture cropping, draft posts, categories, and full-screen viewers) are 100% interactive using local browser storage. Connect your real Supabase project below whenever you are ready!'}
              </p>
            </div>
          </div>

          {/* Quick Connect Form */}
          <form onSubmit={handleSaveConfig} className="p-5 rounded-2xl bg-cream-100/70 dark:bg-charcoal-800/40 border border-warm-border dark:border-warm-darkBorder space-y-4">
            <h4 className="font-mono text-xs uppercase tracking-wider font-semibold text-charcoal-800 dark:text-cream-200">
              Connect Supabase Project
            </h4>

            <div>
              <label className="block text-xs font-mono text-charcoal-700 dark:text-cream-300 mb-1 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-warm-accent" />
                <span>Project URL (`VITE_SUPABASE_URL`)</span>
              </label>
              <input
                type="url"
                required
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://xyzabcdefg.supabase.co"
                className="w-full px-3.5 py-2.5 rounded-xl border border-warm-border dark:border-warm-darkBorder bg-cream-50 dark:bg-charcoal-900 text-xs font-mono text-charcoal-950 dark:text-cream-50 focus:outline-none focus:ring-2 focus:ring-warm-accent/50"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-charcoal-700 dark:text-cream-300 mb-1 flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5 text-warm-accent" />
                <span>Project Anon Public API Key (`VITE_SUPABASE_ANON_KEY`)</span>
              </label>
              <input
                type="text"
                required
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-warm-border dark:border-warm-darkBorder bg-cream-50 dark:bg-charcoal-900 text-xs font-mono text-charcoal-950 dark:text-cream-50 focus:outline-none focus:ring-2 focus:ring-warm-accent/50"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              {isConfigured && (
                <button
                  type="button"
                  onClick={clearCustomSupabaseConfig}
                  className="text-xs font-mono text-red-600 hover:underline"
                >
                  Disconnect / Reset
                </button>
              )}
              <button
                type="submit"
                className="ml-auto flex items-center gap-1.5 px-4 py-2 rounded-xl bg-charcoal-900 dark:bg-cream-100 text-cream-50 dark:text-charcoal-900 text-xs font-medium shadow-sm hover:opacity-90"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Save & Connect</span>
              </button>
            </div>
          </form>

          {/* Quick Copy Database Schema */}
          <div className="p-5 rounded-2xl bg-cream-100/70 dark:bg-charcoal-800/40 border border-warm-border dark:border-warm-darkBorder">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-mono text-xs uppercase tracking-wider font-semibold text-charcoal-800 dark:text-cream-200">
                1-Click Database Setup SQL
              </h4>
              <button
                type="button"
                onClick={handleCopySql}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-charcoal-900 dark:bg-cream-100 text-cream-50 dark:text-charcoal-900 text-xs font-mono hover:opacity-90 transition-opacity"
              >
                {copiedSql ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedSql ? 'Copied SQL Script!' : 'Copy Schema SQL'}</span>
              </button>
            </div>
            <p className="text-xs text-charcoal-600 dark:text-cream-400 font-sans leading-relaxed">
              Open your Supabase Dashboard &rarr; <strong>SQL Editor</strong> &rarr; Click <strong>New query</strong> &rarr; Paste and click <strong>Run</strong>. It creates all tables, RLS policies, and the storage bucket automatically!
            </p>
          </div>

          {/* 3 Simple Steps */}
          <div className="space-y-3">
            <h4 className="font-mono text-xs uppercase tracking-wider font-semibold text-charcoal-800 dark:text-cream-200">
              3-Step Supabase Guide:
            </h4>
            <ol className="text-xs text-charcoal-700 dark:text-cream-300 space-y-2 list-decimal list-inside leading-relaxed font-sans">
              <li>
                Create a free project at{' '}
                <a
                  href="https://supabase.com"
                  target="_blank"
                  rel="noreferrer"
                  className="text-warm-accent underline inline-flex items-center gap-0.5"
                >
                  supabase.com <ExternalLink className="w-3 h-3 inline" />
                </a>.
              </li>
              <li>
                Run the copied SQL script in the <strong>SQL Editor</strong>.
              </li>
              <li>
                In <strong>Project Settings &rarr; API</strong>, copy the Project URL and Anon Public Key, and paste them in this form or in your <code>.env</code> file.
              </li>
            </ol>
          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-warm-border dark:border-warm-darkBorder bg-cream-100/40 dark:bg-charcoal-800/40 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-charcoal-900 dark:bg-cream-100 text-cream-50 dark:text-charcoal-900 text-xs font-medium hover:opacity-90"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
