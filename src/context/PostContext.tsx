import React, { createContext, useContext, useEffect, useState } from 'react';
import { Post, Category, PostImage } from '../types';
import { supabase, getSupabaseConfig, uploadMediaFile } from '../lib/supabase';

interface CreatePostInput {
  caption: string;
  category_id: string;
  imageFiles: { file?: File; previewUrl: string; caption?: string; aspect_ratio?: 'square' | 'portrait' | 'landscape' }[];
  hashtags: string[];
  location?: string;
  date_taken: string;
  is_draft: boolean;
}

interface PostContextType {
  posts: Post[];
  categories: Category[];
  isLoading: boolean;
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  createPost: (data: CreatePostInput, onProgress?: (p: number) => void) => Promise<{ success: boolean; error?: Error }>;
  updatePost: (id: string, updates: Partial<Post>) => Promise<{ success: boolean; error?: Error }>;
  deletePost: (id: string) => Promise<{ success: boolean; error?: Error }>;
  toggleDraft: (id: string) => Promise<{ success: boolean; error?: Error }>;
  likePost: (id: string) => void;
  createCategory: (name: string, emoji?: string, description?: string) => Promise<{ success: boolean; error?: Error }>;
  deleteCategory: (id: string) => Promise<{ success: boolean; error?: Error }>;
  refreshPosts: () => Promise<void>;
}

const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-all', name: 'Everything', slug: 'everything', emoji: '✨', description: 'All dumps & photos' },
  { id: 'cat-random', name: 'Random Dumps', slug: 'random-dumps', emoji: '🎞️', description: 'Uncurated messy everyday photo dumps' },
  { id: 'cat-selfies', name: 'Selfies', slug: 'selfies', emoji: '🤳', description: 'Golden hour & mirror selfies' },
  { id: 'cat-fashion', name: 'Fits & Fashion', slug: 'fits-and-fashion', emoji: '👗', description: 'OOTD, aesthetics, styling and shoes' },
  { id: 'cat-memories', name: 'Memories', slug: 'memories', emoji: '💫', description: 'Unforgettable milestones and soft nostalgia' },
  { id: 'cat-travel', name: 'Travel', slug: 'travel', emoji: '✈️', description: 'Wanderlust, scenic views and road trips' },
  { id: 'cat-art', name: 'Art', slug: 'art', emoji: '🎨', description: 'Creative sketches, paintings & visual musings' },
  { id: 'cat-everyday', name: 'Everyday Life', slug: 'everyday-life', emoji: '☕', description: 'Morning coffees, late nights and cozy corners' },
];

const INITIAL_POSTS: Post[] = [
  {
    id: 'post-1',
    caption: 'sunday flea market hunt, matcha latte & messy bedroom corners ☕🎞️',
    category_id: 'cat-random',
    category_name: 'Random Dumps',
    hashtags: ['#dump', '#matchalover', '#fleamarket', '#weekendvibes'],
    location: 'Bandra, Mumbai',
    date_taken: '2026-11-26',
    is_draft: false,
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    likes_count: 42,
    images: [
      {
        id: 'img-1-1',
        post_id: 'post-1',
        image_url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1000&q=80',
        caption: 'golden hour glow on the streets',
        order_index: 0,
        aspect_ratio: 'portrait'
      },
      {
        id: 'img-1-2',
        post_id: 'post-1',
        image_url: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=1000&q=80',
        caption: 'warm oat latte with art',
        order_index: 1,
        aspect_ratio: 'square'
      },
      {
        id: 'img-1-3',
        post_id: 'post-1',
        image_url: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=1000&q=80',
        caption: 'camera roll chaos',
        order_index: 2,
        aspect_ratio: 'portrait'
      }
    ]
  },
  {
    id: 'post-2',
    caption: 'thrifting finds and oversized trench coats. autumn palette forever 🍂',
    category_id: 'cat-fashion',
    category_name: 'Fits & Fashion',
    hashtags: ['#ootd', '#vintagefashion', '#neutralaesthetic', '#styling'],
    location: 'Old Town Art District',
    date_taken: '2026-11-24',
    is_draft: false,
    created_at: new Date(Date.now() - 86400000 * 4).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 4).toISOString(),
    likes_count: 57,
    images: [
      {
        id: 'img-2-1',
        post_id: 'post-2',
        image_url: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1000&q=80',
        caption: 'minimalist neutral fit of the day',
        order_index: 0,
        aspect_ratio: 'portrait'
      },
      {
        id: 'img-2-2',
        post_id: 'post-2',
        image_url: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1000&q=80',
        caption: 'texture details',
        order_index: 1,
        aspect_ratio: 'portrait'
      }
    ]
  },
  {
    id: 'post-3',
    caption: 'caught the golden hour right before dusk took over. 🌅',
    category_id: 'cat-selfies',
    category_name: 'Selfies',
    hashtags: ['#goldenhour', '#selfie', '#sunlight', '#vibes'],
    location: 'Balcony Sanctuary',
    date_taken: '2026-11-22',
    is_draft: false,
    created_at: new Date(Date.now() - 86400000 * 6).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 6).toISOString(),
    likes_count: 89,
    images: [
      {
        id: 'img-3-1',
        post_id: 'post-3',
        image_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1000&q=80',
        caption: 'soft light on my favorite sweater',
        order_index: 0,
        aspect_ratio: 'portrait'
      }
    ]
  },
  {
    id: 'post-4',
    caption: 'lost somewhere in the coast. winding roads, salty air and 35mm film memories 🌊✈️',
    category_id: 'cat-travel',
    category_name: 'Travel',
    hashtags: ['#filmphotography', '#traveldiary', '#coastal', '#wanderlust'],
    location: 'Goa Coastal Highway',
    date_taken: '2026-11-20',
    is_draft: false,
    created_at: new Date(Date.now() - 86400000 * 8).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 8).toISOString(),
    likes_count: 64,
    images: [
      {
        id: 'img-4-1',
        post_id: 'post-4',
        image_url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80',
        caption: 'peaceful morning tides',
        order_index: 0,
        aspect_ratio: 'landscape'
      },
      {
        id: 'img-4-2',
        post_id: 'post-4',
        image_url: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1000&q=80',
        caption: 'emerald waters and quiet boat rides',
        order_index: 1,
        aspect_ratio: 'landscape'
      },
      {
        id: 'img-4-3',
        post_id: 'post-4',
        image_url: 'https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=1000&q=80',
        caption: 'sunset reflections',
        order_index: 2,
        aspect_ratio: 'landscape'
      }
    ]
  },
  {
    id: 'post-5',
    caption: 'midnight journaling, botanical sketches and pressed blossoms. therapy in tangible form 🎨🌿',
    category_id: 'cat-art',
    category_name: 'Art',
    hashtags: ['#sketchbook', '#pressedflowers', '#aestheticjournal', '#creativeflow'],
    location: 'Studio Desk',
    date_taken: '2026-11-18',
    is_draft: false,
    created_at: new Date(Date.now() - 86400000 * 10).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 10).toISOString(),
    likes_count: 38,
    images: [
      {
        id: 'img-5-1',
        post_id: 'post-5',
        image_url: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1000&q=80',
        caption: 'pigments, brushes and unfinished spreads',
        order_index: 0,
        aspect_ratio: 'portrait'
      },
      {
        id: 'img-5-2',
        post_id: 'post-5',
        image_url: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=1000&q=80',
        caption: 'vintage book spine and poetry notes',
        order_index: 1,
        aspect_ratio: 'square'
      }
    ]
  },
  {
    id: 'post-6',
    caption: 'quiet rainy afternoon: sourdough toast, scented candle and vinyl playing on repeat 🕯️🥖',
    category_id: 'cat-everyday',
    category_name: 'Everyday Life',
    hashtags: ['#slowliving', '#cozycorner', '#vinyl', '#rainyday'],
    location: 'Home Studio',
    date_taken: '2026-11-15',
    is_draft: false,
    created_at: new Date(Date.now() - 86400000 * 13).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 13).toISOString(),
    likes_count: 51,
    images: [
      {
        id: 'img-6-1',
        post_id: 'post-6',
        image_url: 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=1000&q=80',
        caption: 'warm aesthetic tabletop',
        order_index: 0,
        aspect_ratio: 'portrait'
      }
    ]
  }
];

const PostContext = createContext<PostContextType | undefined>(undefined);

export const PostProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [posts, setPosts] = useState<Post[]>(() => {
    const saved = localStorage.getItem('SPAMMYERA_POSTS');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return INITIAL_POSTS;
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem('SPAMMYERA_CATEGORIES');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return DEFAULT_CATEGORIES;
  });

  const [selectedCategory, setSelectedCategory] = useState<string>('cat-all');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const { isConfigured } = getSupabaseConfig();

  const fetchPostsAndCategories = async () => {
    if (!isConfigured || !supabase) {
      setIsLoading(false);
      return;
    }

    try {
      // 1. Fetch categories
      const { data: catData, error: catError } = await supabase
        .from('categories')
        .select('*')
        .order('name');

      if (!catError && catData && catData.length > 0) {
        const fullCategories = [
          { id: 'cat-all', name: 'Everything', slug: 'everything', emoji: '✨', description: 'All dumps & photos' },
          ...catData
        ];
        setCategories(fullCategories);
        localStorage.setItem('SPAMMYERA_CATEGORIES', JSON.stringify(fullCategories));
      }

      // 2. Fetch posts with post_images
      const { data: postData, error: postError } = await supabase
        .from('posts')
        .select(`
          *,
          category:categories(id, name, slug),
          images:post_images(*)
        `)
        .order('date_taken', { ascending: false });

      if (!postError && postData) {
        const formattedPosts: Post[] = postData.map((p: any) => ({
          id: p.id,
          caption: p.caption || '',
          category_id: p.category_id,
          category_name: p.category?.name || 'Uncategorized',
          hashtags: p.hashtags || [],
          location: p.location || '',
          date_taken: p.date_taken,
          is_draft: p.is_draft,
          created_at: p.created_at,
          updated_at: p.updated_at,
          likes_count: p.likes_count || 0,
          images: (p.images || []).sort((a: any, b: any) => a.order_index - b.order_index)
        }));

        setPosts(formattedPosts);
        localStorage.setItem('SPAMMYERA_POSTS', JSON.stringify(formattedPosts));
      }
    } catch (err) {
      console.error('Failed to fetch from Supabase:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPostsAndCategories();
  }, [isConfigured]);

  // Sync to local storage whenever posts change
  const savePostsLocally = (newPosts: Post[]) => {
    setPosts(newPosts);
    localStorage.setItem('SPAMMYERA_POSTS', JSON.stringify(newPosts));
  };

  // Sync categories
  const saveCategoriesLocally = (newCategories: Category[]) => {
    setCategories(newCategories);
    localStorage.setItem('SPAMMYERA_CATEGORIES', JSON.stringify(newCategories));
  };

  // Create post (Multi-photo Instagram carousel)
  const createPost = async (
    data: CreatePostInput,
    onProgress?: (p: number) => void
  ): Promise<{ success: boolean; error?: Error }> => {
    try {
      if (onProgress) onProgress(10);

      const targetCategory = categories.find(c => c.id === data.category_id || c.slug === data.category_id);
      const categoryName = targetCategory ? targetCategory.name : 'Random Dumps';
      const postId = isConfigured ? undefined : `post-${Date.now()}`;

      // Upload all images
      const uploadedImages: PostImage[] = [];
      const totalImages = data.imageFiles.length;

      for (let i = 0; i < totalImages; i++) {
        const item = data.imageFiles[i];
        let finalUrl = item.previewUrl;

        if (item.file) {
          finalUrl = await uploadMediaFile(item.file, 'posts', (progress) => {
            if (onProgress) {
              const overall = 10 + Math.round(((i + progress / 100) / totalImages) * 70);
              onProgress(Math.min(overall, 85));
            }
          });
        }

        uploadedImages.push({
          id: `img-${Date.now()}-${i}`,
          post_id: postId || '',
          image_url: finalUrl,
          caption: item.caption || '',
          order_index: i,
          aspect_ratio: item.aspect_ratio || 'portrait'
        });
      }

      if (onProgress) onProgress(90);

      // Real Supabase insert if connected
      if (isConfigured && supabase) {
        const { data: insertedPost, error: postErr } = await supabase
          .from('posts')
          .insert({
            caption: data.caption,
            category_id: data.category_id.startsWith('cat-') ? null : data.category_id,
            hashtags: data.hashtags,
            location: data.location || '',
            date_taken: data.date_taken || new Date().toISOString().split('T')[0],
            is_draft: data.is_draft,
          })
          .select()
          .single();

        if (postErr) throw postErr;

        const imagesToInsert = uploadedImages.map(img => ({
          post_id: insertedPost.id,
          image_url: img.image_url,
          caption: img.caption,
          order_index: img.order_index,
          aspect_ratio: img.aspect_ratio
        }));

        const { error: imgErr } = await supabase
          .from('post_images')
          .insert(imagesToInsert);

        if (imgErr) throw imgErr;

        await fetchPostsAndCategories();
        if (onProgress) onProgress(100);
        return { success: true };
      }

      // Offline / Demo mode creation
      const newPost: Post = {
        id: postId || `post-${Date.now()}`,
        caption: data.caption,
        category_id: data.category_id,
        category_name: categoryName,
        images: uploadedImages,
        hashtags: data.hashtags,
        location: data.location,
        date_taken: data.date_taken || new Date().toISOString().split('T')[0],
        is_draft: data.is_draft,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        likes_count: 0
      };

      const nextPosts = [newPost, ...posts];
      savePostsLocally(nextPosts);
      if (onProgress) onProgress(100);
      return { success: true };
    } catch (err: any) {
      console.error('Error creating post:', err);
      return { success: false, error: err };
    }
  };

  const updatePost = async (id: string, updates: Partial<Post>): Promise<{ success: boolean; error?: Error }> => {
    try {
      const nextPosts = posts.map(p => (p.id === id ? { ...p, ...updates, updated_at: new Date().toISOString() } : p));
      savePostsLocally(nextPosts);

      if (isConfigured && supabase) {
        const { error } = await supabase
          .from('posts')
          .update({
            caption: updates.caption,
            category_id: updates.category_id?.startsWith('cat-') ? null : updates.category_id,
            hashtags: updates.hashtags,
            location: updates.location,
            date_taken: updates.date_taken,
            is_draft: updates.is_draft,
            updated_at: new Date().toISOString()
          })
          .eq('id', id);

        if (error) throw error;
      }

      return { success: true };
    } catch (err: any) {
      return { success: false, error: err };
    }
  };

  const deletePost = async (id: string): Promise<{ success: boolean; error?: Error }> => {
    try {
      const nextPosts = posts.filter(p => p.id !== id);
      savePostsLocally(nextPosts);

      if (isConfigured && supabase) {
        const { error } = await supabase.from('posts').delete().eq('id', id);
        if (error) throw error;
      }

      return { success: true };
    } catch (err: any) {
      return { success: false, error: err };
    }
  };

  const toggleDraft = async (id: string): Promise<{ success: boolean; error?: Error }> => {
    const post = posts.find(p => p.id === id);
    if (!post) return { success: false };
    return await updatePost(id, { is_draft: !post.is_draft });
  };

  const likePost = (id: string) => {
    const nextPosts = posts.map(p => {
      if (p.id === id) {
        return { ...p, likes_count: (p.likes_count || 0) + 1 };
      }
      return p;
    });
    savePostsLocally(nextPosts);
  };

  const createCategory = async (name: string, emoji = '✨', description = ''): Promise<{ success: boolean; error?: Error }> => {
    try {
      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const newCat: Category = {
        id: `cat-${Date.now()}`,
        name,
        slug,
        emoji,
        description
      };

      const nextCats = [...categories, newCat];
      saveCategoriesLocally(nextCats);

      if (isConfigured && supabase) {
        const { data, error } = await supabase
          .from('categories')
          .insert({ name, slug, emoji, description })
          .select()
          .single();

        if (error) throw error;
        if (data) {
          await fetchPostsAndCategories();
        }
      }

      return { success: true };
    } catch (err: any) {
      return { success: false, error: err };
    }
  };

  const deleteCategory = async (id: string): Promise<{ success: boolean; error?: Error }> => {
    try {
      const nextCats = categories.filter(c => c.id !== id);
      saveCategoriesLocally(nextCats);

      if (isConfigured && supabase && !id.startsWith('cat-')) {
        const { error } = await supabase.from('categories').delete().eq('id', id);
        if (error) throw error;
      }

      return { success: true };
    } catch (err: any) {
      return { success: false, error: err };
    }
  };

  return (
    <PostContext.Provider
      value={{
        posts,
        categories,
        isLoading,
        selectedCategory,
        setSelectedCategory,
        createPost,
        updatePost,
        deletePost,
        toggleDraft,
        likePost,
        createCategory,
        deleteCategory,
        refreshPosts: fetchPostsAndCategories
      }}
    >
      {children}
    </PostContext.Provider>
  );
};

export const usePosts = () => {
  const context = useContext(PostContext);
  if (!context) throw new Error('usePosts must be used within PostProvider');
  return context;
};
