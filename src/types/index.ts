export interface Profile {
  id: string;
  display_name: string;
  username: string;
  avatar_url: string;
  bio: string;
  tagline: string;
  website_title: string;
  instagram_url: string;
  pinterest_url?: string;
  tiktok_url?: string;
  spotify_url?: string;
  location?: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  emoji?: string;
  description?: string;
  created_at?: string;
}

export interface PostImage {
  id: string;
  post_id: string;
  image_url: string;
  caption?: string;
  order_index: number;
  width?: number;
  height?: number;
  aspect_ratio?: 'square' | 'portrait' | 'landscape';
}

export interface Post {
  id: string;
  caption: string;
  category_id: string;
  category_name?: string;
  images: PostImage[];
  hashtags: string[];
  location?: string;
  date_taken: string;
  is_draft: boolean;
  created_at: string;
  updated_at: string;
  likes_count: number;
}

export type ViewFilter = 'all' | 'published' | 'drafts';
