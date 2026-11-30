import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { ProfileHero } from '../components/ProfileHero';
import { CategoryFilter } from '../components/CategoryFilter';
import { MasonryGrid } from '../components/MasonryGrid';
import { PhotoLightbox } from '../components/PhotoLightbox';
import { EditProfileModal } from '../components/EditProfileModal';
import { CreatePostModal } from '../components/CreatePostModal';
import { Footer } from '../components/Footer';
import { usePosts } from '../context/PostContext';
import { Post } from '../types';

export const HomePage: React.FC = () => {
  const { posts, selectedCategory } = usePosts();
  const [searchParams] = useSearchParams();

  // Modals state
  const [activeLightboxPost, setActiveLightboxPost] = useState<Post | null>(null);
  const [initialImageIndex, setInitialImageIndex] = useState(0);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);

  // Check if a direct post link was opened via query param (?post=xyz)
  useEffect(() => {
    const postQuery = searchParams.get('post');
    if (postQuery) {
      const match = posts.find(p => p.id === postQuery);
      if (match) {
        setActiveLightboxPost(match);
      }
    }
  }, [searchParams, posts]);

  // Filter published posts based on selected category
  const filteredPosts = posts.filter(post => {
    // Only published posts for public visitors
    if (post.is_draft) return false;

    if (selectedCategory === 'cat-all' || selectedCategory === 'everything') {
      return true;
    }
    return post.category_id === selectedCategory || post.category_name?.toLowerCase() === selectedCategory.toLowerCase();
  });

  const handleOpenLightbox = (post: Post, initialIndex: number) => {
    setActiveLightboxPost(post);
    setInitialImageIndex(initialIndex);
  };

  const handleNavigateLightboxPost = (direction: 'next' | 'prev') => {
    if (!activeLightboxPost) return;
    const currentIndex = filteredPosts.findIndex(p => p.id === activeLightboxPost.id);
    if (currentIndex === -1) return;

    if (direction === 'next') {
      const nextIndex = currentIndex < filteredPosts.length - 1 ? currentIndex + 1 : 0;
      setActiveLightboxPost(filteredPosts[nextIndex]);
      setInitialImageIndex(0);
    } else {
      const prevIndex = currentIndex > 0 ? currentIndex - 1 : filteredPosts.length - 1;
      setActiveLightboxPost(filteredPosts[prevIndex]);
      setInitialImageIndex(0);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-cream-50 dark:bg-charcoal-950 text-charcoal-900 dark:text-cream-50 transition-colors">
      
      {/* Sticky Navigation */}
      <Navbar
        onOpenCreatePost={() => setIsCreatePostOpen(true)}
        onOpenEditProfile={() => setIsEditProfileOpen(true)}
      />

      {/* Hero Section */}
      <ProfileHero
        onOpenEditProfile={() => setIsEditProfileOpen(true)}
        onOpenCreatePost={() => setIsCreatePostOpen(true)}
      />

      {/* Category Filter Bar */}
      <CategoryFilter />

      {/* Pinterest-style Masonry Gallery */}
      <main className="flex-1">
        <MasonryGrid
          posts={filteredPosts}
          onOpenLightbox={handleOpenLightbox}
          onOpenCreatePost={() => setIsCreatePostOpen(true)}
        />
      </main>

      {/* Footer */}
      <Footer />

      {/* Lightbox Modal */}
      {activeLightboxPost && (
        <PhotoLightbox
          post={activeLightboxPost}
          initialIndex={initialImageIndex}
          onClose={() => setActiveLightboxPost(null)}
          onNavigatePost={handleNavigateLightboxPost}
        />
      )}

      {/* Edit Profile Modal */}
      {isEditProfileOpen && (
        <EditProfileModal onClose={() => setIsEditProfileOpen(false)} />
      )}

      {/* Create Multi-Photo Post Modal */}
      {isCreatePostOpen && (
        <CreatePostModal onClose={() => setIsCreatePostOpen(false)} />
      )}

    </div>
  );
};
