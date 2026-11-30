import React from 'react';
import { Sparkles, Camera } from 'lucide-react';
import { Post } from '../types';
import { PostCard } from './PostCard';

interface MasonryGridProps {
  posts: Post[];
  onOpenLightbox: (post: Post, initialIndex: number) => void;
  onOpenCreatePost?: () => void;
}

export const MasonryGrid: React.FC<MasonryGridProps> = ({ posts, onOpenLightbox, onOpenCreatePost }) => {
  if (posts.length === 0) {
    return (
      <div className="py-20 text-center max-w-md mx-auto px-4">
        <div className="w-16 h-16 rounded-full bg-cream-200 dark:bg-charcoal-800 flex items-center justify-center mx-auto mb-4 text-warm-accent">
          <Camera className="w-8 h-8 opacity-70" />
        </div>
        <h3 className="font-serif text-2xl font-medium text-charcoal-900 dark:text-cream-100 mb-2">
          No dumps in this collection yet
        </h3>
        <p className="text-xs text-charcoal-600 dark:text-cream-400 font-sans mb-6">
          Check back soon or choose another aesthetic category from the filter above.
        </p>
        {onOpenCreatePost && (
          <button
            onClick={onOpenCreatePost}
            className="px-5 py-2.5 rounded-full bg-charcoal-900 dark:bg-cream-100 text-cream-50 dark:text-charcoal-900 font-medium text-xs hover:opacity-90 transition-opacity"
          >
            Upload First Dump
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      
      {/* Editorial Masonry Columns (CSS Column count for pure Pinterest masonry look) */}
      <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-6 [column-fill:_balance]">
        {posts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            onOpenLightbox={onOpenLightbox}
          />
        ))}
      </div>

    </div>
  );
};
