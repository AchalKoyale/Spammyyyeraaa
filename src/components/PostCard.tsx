import React, { useState } from 'react';
import { 
  Heart, 
  Layers, 
  MapPin, 
  ChevronLeft, 
  ChevronRight, 
  Calendar,
  Sparkles
} from 'lucide-react';
import { Post } from '../types';
import { usePosts } from '../context/PostContext';

interface PostCardProps {
  post: Post;
  onOpenLightbox: (post: Post, initialIndex: number) => void;
}

export const PostCard: React.FC<PostCardProps> = ({ post, onOpenLightbox }) => {
  const { likePost } = usePosts();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [heartAnim, setHeartAnim] = useState(false);

  const images = post.images && post.images.length > 0 ? post.images : [];
  const currentImage = images[currentImageIndex];
  const hasMultiplePhotos = images.length > 1;

  const handlePrevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1));
  };

  const handleNextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0));
  };

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isLiked) {
      likePost(post.id);
      setIsLiked(true);
      setHeartAnim(true);
      setTimeout(() => setHeartAnim(false), 900);
    }
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isLiked) {
      likePost(post.id);
      setIsLiked(true);
      setHeartAnim(true);
      setTimeout(() => setHeartAnim(false), 900);
    }
  };

  // Format date nicely
  const formattedDate = new Date(post.date_taken || post.created_at).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <div 
      onClick={() => onOpenLightbox(post, currentImageIndex)}
      onDoubleClick={handleDoubleClick}
      className="editorial-card group relative mb-6 break-inside-avoid rounded-2xl overflow-hidden bg-cream-100 dark:bg-charcoal-900 border border-warm-border dark:border-warm-darkBorder shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer"
    >
      
      {/* Media Container */}
      <div className="relative w-full overflow-hidden bg-cream-200/40 dark:bg-charcoal-950">
        
        {/* Main image with smooth load */}
        {currentImage ? (
          <img
            src={currentImage.image_url}
            alt={currentImage.caption || post.caption || 'Photo'}
            loading="lazy"
            className="w-full h-auto object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full aspect-[4/5] flex items-center justify-center bg-cream-200 dark:bg-charcoal-800 text-charcoal-500 font-mono text-xs">
            No image
          </div>
        )}

        {/* Carousel Multi-Photo Badge */}
        {hasMultiplePhotos && (
          <div className="absolute top-3 right-3 z-10 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white font-mono text-[11px] font-medium flex items-center gap-1.5 shadow-sm">
            <Layers className="w-3 h-3 text-warm-accent" />
            <span>
              {currentImageIndex + 1}/{images.length}
            </span>
          </div>
        )}

        {/* Draft Badge if viewing draft */}
        {post.is_draft && (
          <div className="absolute top-3 left-3 z-10 px-2 py-0.5 rounded-full bg-amber-500/90 text-white font-mono text-[10px] uppercase font-bold tracking-wider">
            Draft
          </div>
        )}

        {/* Double-tap heart animation popup */}
        {heartAnim && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20 animate-ping">
            <Heart className="w-16 h-16 text-rose-500 fill-rose-500 drop-shadow-lg" />
          </div>
        )}

        {/* Carousel arrow controls on hover */}
        {hasMultiplePhotos && (
          <>
            <button
              onClick={handlePrevImage}
              className="absolute left-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-cream-50/80 dark:bg-charcoal-900/80 hover:bg-white dark:hover:bg-charcoal-800 text-charcoal-900 dark:text-cream-100 opacity-0 group-hover:opacity-100 transition-all duration-200 z-10 backdrop-blur-sm shadow-md"
              aria-label="Previous photo"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleNextImage}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-cream-50/80 dark:bg-charcoal-900/80 hover:bg-white dark:hover:bg-charcoal-800 text-charcoal-900 dark:text-cream-100 opacity-0 group-hover:opacity-100 transition-all duration-200 z-10 backdrop-blur-sm shadow-md"
              aria-label="Next photo"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {/* Bottom carousel pagination dots */}
            <div className="absolute bottom-3 inset-x-0 flex items-center justify-center gap-1.5 z-10 pointer-events-none">
              {images.map((_, idx) => (
                <span
                  key={idx}
                  className={`transition-all duration-300 rounded-full ${
                    idx === currentImageIndex
                      ? 'w-4 h-1.5 bg-white shadow-sm'
                      : 'w-1.5 h-1.5 bg-white/50'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Card Content & Meta */}
      <div className="p-4 sm:p-5">
        
        {/* Category & Date Header */}
        <div className="flex items-center justify-between text-[11px] font-mono text-charcoal-600 dark:text-cream-400 mb-2">
          {post.category_name && (
            <span className="uppercase tracking-wider font-semibold text-warm-accent">
              {post.category_name}
            </span>
          )}
          <span className="flex items-center gap-1 opacity-75">
            <Calendar className="w-3 h-3" />
            {formattedDate}
          </span>
        </div>

        {/* Caption */}
        {post.caption && (
          <p className="font-sans text-xs sm:text-sm text-charcoal-900 dark:text-cream-100 line-clamp-2 leading-relaxed mb-3">
            {post.caption}
          </p>
        )}

        {/* Hashtags */}
        {post.hashtags && post.hashtags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {post.hashtags.slice(0, 3).map((tag, i) => (
              <span
                key={i}
                className="text-[10px] font-mono text-charcoal-600 dark:text-cream-400 hover:text-warm-accent"
              >
                {tag.startsWith('#') ? tag : `#${tag}`}
              </span>
            ))}
            {post.hashtags.length > 3 && (
              <span className="text-[10px] font-mono opacity-50">
                +{post.hashtags.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Card Footer: Location & Like */}
        <div className="flex items-center justify-between pt-2 border-t border-warm-border/60 dark:border-warm-darkBorder/60 text-xs">
          {post.location ? (
            <div className="flex items-center gap-1 text-[11px] text-charcoal-600 dark:text-cream-400 truncate max-w-[170px]">
              <MapPin className="w-3 h-3 text-warm-accent shrink-0" />
              <span className="truncate">{post.location}</span>
            </div>
          ) : (
            <div />
          )}

          <button
            onClick={handleLike}
            className="flex items-center gap-1.5 text-xs text-charcoal-700 dark:text-cream-300 hover:text-rose-600 dark:hover:text-rose-400 transition-colors ml-auto group/heart"
          >
            <Heart
              className={`w-4 h-4 transition-transform group-hover/heart:scale-125 ${
                isLiked ? 'text-rose-500 fill-rose-500' : 'text-charcoal-500 dark:text-cream-400'
              }`}
            />
            <span className="font-mono text-[11px] font-medium">{post.likes_count || 0}</span>
          </button>
        </div>

      </div>

    </div>
  );
};
