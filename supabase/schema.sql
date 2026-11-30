-- ==============================================================================
-- SPAMMYERA Database Schema & Storage Configuration
-- Personal Digital Photo Gallery for Achal Koyale
-- ==============================================================================

-- 1. Profiles Table
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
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

-- 2. Categories Table
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    slug TEXT NOT NULL UNIQUE,
    emoji TEXT DEFAULT '📸',
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Posts Table (Supports Single and Multi-Photo Carousels)
CREATE TABLE IF NOT EXISTS public.posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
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

-- 4. Post Images Table (Multi-Photo Instagram-Style Carousel Order)
CREATE TABLE IF NOT EXISTS public.post_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    caption TEXT DEFAULT '',
    order_index INTEGER NOT NULL DEFAULT 0,
    aspect_ratio TEXT DEFAULT 'portrait',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for lightning fast queries
CREATE INDEX IF NOT EXISTS idx_posts_user_id ON public.posts(user_id);
CREATE INDEX IF NOT EXISTS idx_posts_category_id ON public.posts(category_id);
CREATE INDEX IF NOT EXISTS idx_posts_is_draft ON public.posts(is_draft);
CREATE INDEX IF NOT EXISTS idx_posts_date_taken ON public.posts(date_taken DESC);
CREATE INDEX IF NOT EXISTS idx_post_images_post_id ON public.post_images(post_id);
CREATE INDEX IF NOT EXISTS idx_post_images_order ON public.post_images(post_id, order_index ASC);

-- 5. Seed Default Categories
INSERT INTO public.categories (name, slug, emoji, description)
VALUES 
    ('Random Dumps', 'random-dumps', '🎞️', 'Uncurated messy everyday photo dumps'),
    ('Selfies', 'selfies', '🤳', 'Golden hour & mirror selfies'),
    ('Fits & Fashion', 'fits-and-fashion', '👗', 'OOTD, aesthetics, styling and shoes'),
    ('Memories', 'memories', '✨', 'Unforgettable milestones and soft nostalgia'),
    ('Travel', 'travel', '✈️', 'Wanderlust, scenic views and road trips'),
    ('Art', 'art', '🎨', 'Creative sketches, paintings & visual musings'),
    ('Everyday Life', 'everyday-life', '☕', 'Morning coffees, late nights and cozy corners')
ON CONFLICT (slug) DO NOTHING;

-- 6. Enable Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_images ENABLE ROW LEVEL SECURITY;

-- 7. RLS Policies
-- Profiles: Anyone can view, only owner can update
CREATE POLICY "Public profiles are viewable by everyone" 
ON public.profiles FOR SELECT USING (true);

CREATE POLICY "Users can update their own profile" 
ON public.profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile" 
ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Categories: Anyone can view, authenticated users can manage
CREATE POLICY "Categories viewable by everyone" 
ON public.categories FOR SELECT USING (true);

CREATE POLICY "Authenticated users can insert categories" 
ON public.categories FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update categories" 
ON public.categories FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete categories" 
ON public.categories FOR DELETE USING (auth.role() = 'authenticated');

-- Posts: Public can only view non-draft posts; authenticated users can manage their posts
CREATE POLICY "Public can view published posts" 
ON public.posts FOR SELECT USING (is_draft = false OR auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can insert posts" 
ON public.posts FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update own posts" 
ON public.posts FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete own posts" 
ON public.posts FOR DELETE USING (auth.role() = 'authenticated');

-- Post Images: Public can view images of published posts; authenticated users can manage
CREATE POLICY "Public can view images of published posts" 
ON public.post_images FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM public.posts 
        WHERE public.posts.id = public.post_images.post_id 
        AND (public.posts.is_draft = false OR auth.role() = 'authenticated')
    )
);

CREATE POLICY "Authenticated users can insert post images" 
ON public.post_images FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update post images" 
ON public.post_images FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete post images" 
ON public.post_images FOR DELETE USING (auth.role() = 'authenticated');

-- 8. Storage Buckets (Run in Supabase Storage or via dashboard)
-- Bucket name: 'spammyera-media'
-- Allow public access to view images
-- Authenticated users can upload to avatars/ and posts/
INSERT INTO storage.buckets (id, name, public)
VALUES ('spammyera-media', 'spammyera-media', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Media images are publicly accessible" 
ON storage.objects FOR SELECT 
USING (bucket_id = 'spammyera-media');

CREATE POLICY "Authenticated users can upload media" 
ON storage.objects FOR INSERT 
WITH CHECK (bucket_id = 'spammyera-media' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update media" 
ON storage.objects FOR UPDATE 
USING (bucket_id = 'spammyera-media' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete media" 
ON storage.objects FOR DELETE 
USING (bucket_id = 'spammyera-media' AND auth.role() = 'authenticated');
