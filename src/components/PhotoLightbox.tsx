import React, { useEffect, useState } from 'react';
import { 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Share2, 
  Heart, 
  MapPin, 
  Calendar, 
  Layers, 
  Check, 
  Sparkles 
} from 'lucide-react';
import { Post } from '../types';
import { usePosts } from '../context/PostContext';
import { useProfile } from '../context/ProfileContext';

interface PhotoLightboxProps {
  post: Post;
  initialIndex?: number;
  onClose: () => void;
  onNavigatePost?: (direction: 'next' | 'prev') => void;
}

export const PhotoLightbox: React.FC<PhotoLightboxProps> = ({
  post,
  initialIndex = 0,
  onClose,
  onNavigatePost
}) => {
  const { likePost } = usePosts();
  const { profile } = useProfile();
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [copied, setCopied] = useState(false);
  const [isLiked, setIsLiked] = useState(false);

  const images = post.images && post.images.length > 0 ? post.images : [];
  const currentImage = images[currentIndex];
  const hasMultiple = images.length > 1;

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') {
        if (currentIndex < images.length - 1) {
          setCurrentIndex(prev => prev + 1);
        } else if (onNavigatePost) {
          onNavigatePost('next');
        }
      }
      if (e.key === 'ArrowLeft') {
        if (currentIndex > 0) {
          setCurrentIndex(prev => prev - 1);
        } else if (onNavigatePost) {
          onNavigatePost('prev');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, images.length, onClose, onNavigatePost]);

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    } else if (onNavigatePost) {
      onNavigatePost('prev');
    }
  };

  const handleNext = () => {
    if (currentIndex < images.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else if (onNavigatePost) {
      onNavigatePost('next');
    }
  };

  const handleShare = () => {
    const shareUrl = `${window.location.origin}?post=${post.id}`;
    if (navigator.share) {
      navigator.share({
        title: `${profile.display_name}'s photo on SPAMMYERA`,
        text: post.caption,
        url: shareUrl
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const formattedDate = new Date(post.date_taken || post.created_at).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-xl animate-fade-in">
      
      {/* Top action bar */}
      <div className="absolute top-0 inset-x-0 h-16 sm:h-20 px-4 sm:px-8 flex items-center justify-between z-20 bg-gradient-to-b from-black/80 to-transparent">
        
        {/* Creator Identity */}
        <div className="flex items-center gap-3">
          <img
            src={profile.avatar_url}
            alt={profile.display_name}
            className="w-8 h-8 sm:w-10 sm:h-10 rounded-full object-cover border border-white/20"
          />
          <div>
            <h4 className="text-white text-xs sm:text-sm font-medium tracking-wide">
              {profile.display_name}
            </h4>
            <span className="text-white/60 text-[11px] font-mono">
              @{profile.username}
            </span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={handleShare}
            className="p-2 sm:px-3 sm:py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-mono flex items-center gap-1.5 transition-colors"
            title="Share direct photo link"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
            <span className="hidden sm:inline">{copied ? 'Link Copied!' : 'Share'}</span>
          </button>

          <button
            onClick={onClose}
            className="p-2 sm:p-2.5 rounded-full bg-white/10 hover:bg-white/25 text-white transition-colors"
            aria-label="Close image viewer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

      </div>

      {/* Main Container */}
      <div className="relative w-full h-full flex flex-col lg:flex-row items-center justify-between pt-16 sm:pt-20 pb-4 px-2 sm:px-6">
        
        {/* Left Side: Photo Display with Prev/Next buttons */}
        <div className="relative flex-1 w-full h-[60vh] lg:h-full flex items-center justify-center p-2 sm:p-6 overflow-hidden">
          
          {currentImage ? (
            <img
              src={currentImage.image_url}
              alt={currentImage.caption || post.caption || 'Expanded photo'}
              className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl transition-all duration-300"
            />
          ) : (
            <div className="text-white/50 font-mono text-sm">No photo available</div>
          )}

          {/* Prev Photo Arrow */}
          <button
            onClick={handlePrev}
            className="absolute left-2 sm:left-4 p-3 rounded-full bg-black/60 hover:bg-black/90 text-white backdrop-blur-md transition-all shadow-lg hover:scale-105"
            aria-label="Previous"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          {/* Next Photo Arrow */}
          <button
            onClick={handleNext}
            className="absolute right-2 sm:right-4 p-3 rounded-full bg-black/60 hover:bg-black/90 text-white backdrop-blur-md transition-all shadow-lg hover:scale-105"
            aria-label="Next"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          {/* Carousel indicator badge */}
          {hasMultiple && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-white font-mono text-xs flex items-center gap-1.5 shadow-md">
              <Layers className="w-3.5 h-3.5 text-warm-accent" />
              <span>{currentIndex + 1} of {images.length}</span>
            </div>
          )}
        </div>

        {/* Right Side: Editorial Metadata Sidebar */}
        <div className="w-full lg:w-[380px] xl:w-[420px] bg-charcoal-900/90 lg:bg-charcoal-900 border-t lg:border-t-0 lg:border-l border-white/10 rounded-2xl lg:rounded-none p-5 sm:p-7 flex flex-col justify-between max-h-[38vh] lg:max-h-full overflow-y-auto">
          
          <div>
            {/* Category & Date */}
            <div className="flex items-center justify-between text-xs font-mono text-cream-300/80 mb-3 pb-3 border-b border-white/10">
              <span className="uppercase tracking-widest text-warm-accent font-semibold">
                {post.category_name || 'Collection'}
              </span>
              <span className="flex items-center gap-1.5 opacity-80">
                <Calendar className="w-3.5 h-3.5" />
                {formattedDate}
              </span>
            </div>

            {/* Caption */}
            {post.caption && (
              <p className="font-serif text-lg sm:text-xl text-cream-50 leading-relaxed mb-4 italic">
                "{post.caption}"
              </p>
            )}

            {/* Specific Photo Caption if provided */}
            {currentImage?.caption && (
              <div className="p-3 rounded-xl bg-white/5 border border-white/10 mb-4 text-xs font-mono text-cream-200">
                <span className="text-warm-accent uppercase text-[10px] block mb-1">Slide Note</span>
                {currentImage.caption}
              </div>
            )}

            {/* Location Tag */}
            {post.location && (
              <div className="flex items-center gap-1.5 text-xs text-cream-300 font-mono mb-4">
                <MapPin className="w-3.5 h-3.5 text-warm-accent shrink-0" />
                <span>{post.location}</span>
              </div>
            )}

            {/* Hashtags */}
            {post.hashtags && post.hashtags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {post.hashtags.map((tag, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 rounded-full bg-white/5 text-[11px] font-mono text-cream-300 border border-white/10"
                  >
                    {tag.startsWith('#') ? tag : `#${tag}`}
                  </span>
                ))}
              </div>
            )}

            {/* Multi-photo Thumbnail Strip */}
            {hasMultiple && (
              <div className="mb-6">
                <span className="text-[11px] font-mono uppercase tracking-wider text-cream-400 block mb-2">
                  Carousel Photos ({images.length})
                </span>
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
                  {images.map((img, idx) => (
                    <button
                      key={img.id || idx}
                      onClick={() => setCurrentIndex(idx)}
                      className={`relative w-14 h-14 rounded-lg overflow-hidden shrink-0 border-2 transition-all ${
                        idx === currentIndex
                          ? 'border-warm-accent scale-105'
                          : 'border-white/20 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={img.image_url}
                        alt="thumb"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Bottom Likes & Appreciation Bar */}
          <div className="pt-4 border-t border-white/10 flex items-center justify-between">
            <button
              onClick={() => {
                likePost(post.id);
                setIsLiked(true);
              }}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-rose-500/20 text-cream-50 hover:text-rose-400 border border-white/15 transition-all text-xs font-mono"
            >
              <Heart
                className={`w-4 h-4 ${
                  isLiked ? 'text-rose-500 fill-rose-500' : 'text-cream-300'
                }`}
              />
              <span>{post.likes_count || 0} Likes</span>
            </button>

            <span className="text-[11px] font-mono text-cream-400">
              SPAMMYERA Gallery
            </span>
          </div>

        </div>

      </div>

    </div>
  );
};
