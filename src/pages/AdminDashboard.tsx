import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Layers, 
  PlusCircle, 
  Edit3, 
  Trash2, 
  Eye, 
  EyeOff, 
  FolderPlus, 
  Database, 
  Sparkles, 
  ArrowLeft, 
  Check, 
  AlertCircle,
  ExternalLink,
  Camera,
  Heart,
  Calendar,
  MapPin,
  Tag
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePosts } from '../context/PostContext';
import { useProfile } from '../context/ProfileContext';
import { Navbar } from '../components/Navbar';
import { CreatePostModal } from '../components/CreatePostModal';
import { EditProfileModal } from '../components/EditProfileModal';
import { SupabaseSetupModal } from '../components/SupabaseSetupModal';
import { PhotoLightbox } from '../components/PhotoLightbox';
import { Post, Category } from '../types';

export const AdminDashboard: React.FC = () => {
  const { user, isAdmin, loginAsDemoAdmin } = useAuth();
  const { posts, categories, deletePost, toggleDraft, createCategory, deleteCategory, updatePost } = usePosts();
  const { profile } = useProfile();
  const navigate = useNavigate();

  // Navigation tab
  const [activeTab, setActiveTab] = useState<'posts' | 'categories' | 'profile' | 'database'>('posts');
  const [postFilter, setPostFilter] = useState<'all' | 'published' | 'drafts'>('all');

  // Modals state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState(false);
  const [activeLightboxPost, setActiveLightboxPost] = useState<Post | null>(null);

  // Edit Post state
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [editCaption, setEditCaption] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editCategory, setEditCategory] = useState('');

  // New Category state
  const [newCatName, setNewCatName] = useState('');
  const [newCatEmoji, setNewCatEmoji] = useState('📸');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [catSuccess, setCatSuccess] = useState('');

  // Metrics
  const totalPosts = posts.length;
  const publishedPosts = posts.filter(p => !p.is_draft);
  const draftPosts = posts.filter(p => p.is_draft);
  const totalPhotos = posts.reduce((sum, p) => sum + (p.images?.length || 1), 0);

  // Filtered posts for table
  const displayedPosts = posts.filter(p => {
    if (postFilter === 'published') return !p.is_draft;
    if (postFilter === 'drafts') return p.is_draft;
    return true;
  });

  // Handle Edit Post submit
  const handleSavePostEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPost) return;

    await updatePost(editingPost.id, {
      caption: editCaption,
      location: editLocation,
      category_id: editCategory
    });
    setEditingPost(null);
  };

  // Handle Create Category
  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    const res = await createCategory(newCatName.trim(), newCatEmoji.trim() || '✨', newCatDesc.trim());
    if (res.success) {
      setNewCatName('');
      setNewCatDesc('');
      setCatSuccess('Category created successfully!');
      setTimeout(() => setCatSuccess(''), 3000);
    }
  };

  // If not authenticated as Admin, show login gate with Demo switch
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-cream-50 dark:bg-charcoal-950 flex flex-col justify-center items-center px-4">
        <div className="w-full max-w-md p-8 rounded-3xl bg-cream-100 dark:bg-charcoal-900 border border-warm-border dark:border-warm-darkBorder shadow-xl text-center">
          <div className="w-16 h-16 rounded-full bg-warm-accent/20 text-warm-accent flex items-center justify-center mx-auto mb-4">
            <Camera className="w-8 h-8" />
          </div>
          <h2 className="font-serif text-2xl font-bold text-charcoal-950 dark:text-cream-50 mb-2">
            Owner Dashboard Access
          </h2>
          <p className="text-xs text-charcoal-600 dark:text-cream-400 mb-6 font-sans leading-relaxed">
            This dashboard is private to Achal Koyale. Please log in with your authorized owner email to manage dumps, photos and profile.
          </p>

          <div className="space-y-3">
            <Link
              to="/login"
              className="block w-full py-2.5 rounded-xl bg-charcoal-900 dark:bg-cream-100 text-cream-50 dark:text-charcoal-900 font-medium text-xs hover:opacity-90 transition-opacity"
            >
              Sign In to Account
            </Link>

            <button
              onClick={() => {
                loginAsDemoAdmin();
              }}
              className="w-full py-2.5 rounded-xl border border-warm-accent text-warm-accent font-medium text-xs hover:bg-warm-accent hover:text-white dark:hover:text-charcoal-950 transition-colors"
            >
              Enter as Owner (Local Demo Access)
            </button>

            <Link
              to="/"
              className="inline-block text-xs font-mono text-charcoal-500 hover:underline pt-2"
            >
              &larr; Back to Public Gallery
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-cream-50 dark:bg-charcoal-950 text-charcoal-900 dark:text-cream-50 transition-colors">
      
      {/* Navbar */}
      <Navbar
        onOpenCreatePost={() => setIsCreateOpen(true)}
        onOpenEditProfile={() => setIsEditProfileOpen(true)}
      />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        
        {/* Top Header Banner */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-8 border-b border-warm-border dark:border-warm-darkBorder">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-warm-accent/20 text-warm-accent uppercase font-bold tracking-wider">
                Owner Portal
              </span>
              <span className="text-xs font-mono text-charcoal-500 dark:text-cream-400">
                Welcome back, {profile.display_name}
              </span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-charcoal-950 dark:text-cream-50">
              Admin & Photo Studio
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/"
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-warm-border dark:border-warm-darkBorder hover:bg-cream-200 dark:hover:bg-charcoal-800 text-xs font-medium text-charcoal-800 dark:text-cream-200 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>View Live Website</span>
            </Link>

            <button
              onClick={() => setIsEditProfileOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-warm-accent text-warm-accent hover:bg-warm-accent hover:text-white dark:hover:text-charcoal-900 text-xs font-medium transition-colors"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Profile & Avatar</span>
            </button>

            <button
              onClick={() => setIsCreateOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-charcoal-900 dark:bg-cream-100 text-cream-50 dark:text-charcoal-900 text-xs font-medium hover:opacity-90 shadow-sm transition-opacity"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>New Carousel Dump</span>
            </button>
          </div>
        </div>

        {/* Studio Statistics Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 my-8">
          
          <div className="p-5 rounded-2xl bg-cream-100 dark:bg-charcoal-900 border border-warm-border dark:border-warm-darkBorder shadow-sm">
            <span className="text-xs font-mono uppercase text-charcoal-500 dark:text-cream-400 block mb-1">
              Total Dumps
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-serif text-3xl font-semibold text-charcoal-950 dark:text-cream-50">
                {totalPosts}
              </span>
              <span className="text-xs font-mono text-emerald-600">
                {publishedPosts.length} live
              </span>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-cream-100 dark:bg-charcoal-900 border border-warm-border dark:border-warm-darkBorder shadow-sm">
            <span className="text-xs font-mono uppercase text-charcoal-500 dark:text-cream-400 block mb-1">
              Drafts Waiting
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-serif text-3xl font-semibold text-charcoal-950 dark:text-cream-50">
                {draftPosts.length}
              </span>
              <span className="text-xs font-mono text-amber-600">
                unpublished
              </span>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-cream-100 dark:bg-charcoal-900 border border-warm-border dark:border-warm-darkBorder shadow-sm">
            <span className="text-xs font-mono uppercase text-charcoal-500 dark:text-cream-400 block mb-1">
              Total Photographs
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-serif text-3xl font-semibold text-charcoal-950 dark:text-cream-50">
                {totalPhotos}
              </span>
              <Layers className="w-4 h-4 text-warm-accent" />
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-cream-100 dark:bg-charcoal-900 border border-warm-border dark:border-warm-darkBorder shadow-sm">
            <span className="text-xs font-mono uppercase text-charcoal-500 dark:text-cream-400 block mb-1">
              Categories
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-serif text-3xl font-semibold text-charcoal-950 dark:text-cream-50">
                {categories.length}
              </span>
              <span className="text-xs font-mono text-charcoal-500">
                collections
              </span>
            </div>
          </div>

        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 border-b border-warm-border dark:border-warm-darkBorder mb-6 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('posts')}
            className={`pb-3 px-4 font-mono text-xs uppercase tracking-wider font-semibold border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'posts'
                ? 'border-charcoal-900 dark:border-cream-100 text-charcoal-950 dark:text-cream-50'
                : 'border-transparent text-charcoal-500 dark:text-cream-400 hover:text-charcoal-900'
            }`}
          >
            Manage Dumps ({posts.length})
          </button>

          <button
            onClick={() => setActiveTab('categories')}
            className={`pb-3 px-4 font-mono text-xs uppercase tracking-wider font-semibold border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'categories'
                ? 'border-charcoal-900 dark:border-cream-100 text-charcoal-950 dark:text-cream-50'
                : 'border-transparent text-charcoal-500 dark:text-cream-400 hover:text-charcoal-900'
            }`}
          >
            Categories & Tags
          </button>

          <button
            onClick={() => setIsEditProfileOpen(true)}
            className="pb-3 px-4 font-mono text-xs uppercase tracking-wider font-semibold border-b-2 border-transparent text-charcoal-500 dark:text-cream-400 hover:text-warm-accent whitespace-nowrap flex items-center gap-1.5"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Profile & Picture Settings</span>
          </button>

          <button
            onClick={() => setIsSupabaseModalOpen(true)}
            className="pb-3 px-4 font-mono text-xs uppercase tracking-wider font-semibold border-b-2 border-transparent text-charcoal-500 dark:text-cream-400 hover:text-warm-accent whitespace-nowrap flex items-center gap-1.5 ml-auto"
          >
            <Database className="w-3.5 h-3.5" />
            <span>Supabase Connection</span>
          </button>
        </div>

        {/* TAB 1: MANAGE POSTS */}
        {activeTab === 'posts' && (
          <div className="space-y-6">
            
            {/* Filter Pills */}
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPostFilter('all')}
                  className={`px-3 py-1.5 rounded-full text-xs font-mono transition-colors ${
                    postFilter === 'all'
                      ? 'bg-charcoal-900 dark:bg-cream-100 text-cream-50 dark:text-charcoal-900 font-semibold'
                      : 'bg-cream-100 dark:bg-charcoal-900 text-charcoal-600 dark:text-cream-400'
                  }`}
                >
                  All ({posts.length})
                </button>
                <button
                  onClick={() => setPostFilter('published')}
                  className={`px-3 py-1.5 rounded-full text-xs font-mono transition-colors ${
                    postFilter === 'published'
                      ? 'bg-charcoal-900 dark:bg-cream-100 text-cream-50 dark:text-charcoal-900 font-semibold'
                      : 'bg-cream-100 dark:bg-charcoal-900 text-charcoal-600 dark:text-cream-400'
                  }`}
                >
                  Published ({publishedPosts.length})
                </button>
                <button
                  onClick={() => setPostFilter('drafts')}
                  className={`px-3 py-1.5 rounded-full text-xs font-mono transition-colors ${
                    postFilter === 'drafts'
                      ? 'bg-charcoal-900 dark:bg-cream-100 text-cream-50 dark:text-charcoal-900 font-semibold'
                      : 'bg-cream-100 dark:bg-charcoal-900 text-charcoal-600 dark:text-cream-400'
                  }`}
                >
                  Drafts ({draftPosts.length})
                </button>
              </div>

              <span className="text-xs font-mono text-charcoal-500">
                Sorted by latest date
              </span>
            </div>

            {/* Posts Grid / Table */}
            {displayedPosts.length === 0 ? (
              <div className="p-12 text-center rounded-3xl bg-cream-100/50 dark:bg-charcoal-900/50 border border-warm-border dark:border-warm-darkBorder">
                <p className="text-xs font-mono text-charcoal-500">No posts in this view.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {displayedPosts.map(post => {
                  const firstImg = post.images?.[0]?.image_url;
                  const imgCount = post.images?.length || 1;

                  return (
                    <div
                      key={post.id}
                      className="p-4 rounded-2xl bg-cream-100 dark:bg-charcoal-900 border border-warm-border dark:border-warm-darkBorder shadow-sm flex gap-4 transition-all hover:border-warm-accent/50"
                    >
                      {/* Thumbnail with carousel indicator */}
                      <div 
                        onClick={() => setActiveLightboxPost(post)}
                        className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden bg-cream-200 dark:bg-charcoal-800 shrink-0 cursor-pointer group"
                      >
                        {firstImg && (
                          <img
                            src={firstImg}
                            alt="thumbnail"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                        )}
                        {imgCount > 1 && (
                          <span className="absolute top-1 right-1 px-1.5 py-0.5 rounded bg-black/70 text-white font-mono text-[9px] flex items-center gap-1">
                            <Layers className="w-2.5 h-2.5" />
                            {imgCount}
                          </span>
                        )}
                      </div>

                      {/* Content & Actions */}
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-[10px] font-mono uppercase tracking-wider text-warm-accent font-semibold truncate">
                              {post.category_name || 'Uncategorized'}
                            </span>
                            <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                              post.is_draft 
                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' 
                                : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            }`}>
                              {post.is_draft ? 'Draft' : 'Live'}
                            </span>
                          </div>

                          <p className="text-xs font-sans text-charcoal-900 dark:text-cream-100 line-clamp-2 leading-relaxed mb-1">
                            {post.caption || '(No caption)'}
                          </p>

                          <div className="flex items-center gap-3 text-[10px] font-mono text-charcoal-500 dark:text-cream-400">
                            <span>{post.date_taken}</span>
                            {post.location && <span>• {post.location}</span>}
                            <span>• {post.likes_count || 0} likes</span>
                          </div>
                        </div>

                        {/* Control Buttons */}
                        <div className="flex items-center gap-2 pt-2 border-t border-warm-border/60 dark:border-warm-darkBorder/60 mt-2">
                          <button
                            onClick={() => toggleDraft(post.id)}
                            className="p-1.5 rounded-lg border border-warm-border dark:border-warm-darkBorder hover:bg-cream-200 dark:hover:bg-charcoal-800 text-charcoal-700 dark:text-cream-300 text-xs font-mono flex items-center gap-1"
                            title={post.is_draft ? 'Publish now' : 'Unpublish to draft'}
                          >
                            {post.is_draft ? <Eye className="w-3.5 h-3.5 text-emerald-600" /> : <EyeOff className="w-3.5 h-3.5" />}
                            <span className="text-[10px]">{post.is_draft ? 'Publish' : 'Unpublish'}</span>
                          </button>

                          <button
                            onClick={() => {
                              setEditingPost(post);
                              setEditCaption(post.caption);
                              setEditLocation(post.location || '');
                              setEditCategory(post.category_id || '');
                            }}
                            className="p-1.5 rounded-lg border border-warm-border dark:border-warm-darkBorder hover:bg-cream-200 dark:hover:bg-charcoal-800 text-charcoal-700 dark:text-cream-300 text-xs font-mono flex items-center gap-1"
                            title="Edit caption and details"
                          >
                            <Edit3 className="w-3.5 h-3.5 text-warm-accent" />
                            <span className="text-[10px]">Edit</span>
                          </button>

                          <button
                            onClick={() => {
                              if (window.confirm('Are you sure you want to delete this dump permanently?')) {
                                deletePost(post.id);
                              }
                            }}
                            className="p-1.5 rounded-lg border border-red-200 dark:border-red-900/60 hover:bg-red-50 dark:hover:bg-red-950/30 text-red-600 dark:text-red-400 text-xs font-mono ml-auto"
                            title="Delete dump"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

          </div>
        )}

        {/* TAB 2: CATEGORIES MANAGEMENT */}
        {activeTab === 'categories' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Create New Category Card */}
            <div className="lg:col-span-1 p-6 rounded-3xl bg-cream-100 dark:bg-charcoal-900 border border-warm-border dark:border-warm-darkBorder shadow-sm h-fit">
              <div className="flex items-center gap-2 mb-4">
                <FolderPlus className="w-4 h-4 text-warm-accent" />
                <h3 className="font-serif text-lg font-semibold text-charcoal-950 dark:text-cream-50">
                  Add New Category
                </h3>
              </div>

              {catSuccess && (
                <div className="p-3 mb-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-xs font-mono">
                  {catSuccess}
                </div>
              )}

              <form onSubmit={handleAddCategory} className="space-y-4">
                <div>
                  <label className="block text-xs font-mono uppercase text-charcoal-700 dark:text-cream-300 mb-1">
                    Category Name
                  </label>
                  <input
                    type="text"
                    required
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder="e.g. Film Photography"
                    className="w-full px-3 py-2 rounded-xl border border-warm-border dark:border-warm-darkBorder bg-cream-50 dark:bg-charcoal-800 text-xs text-charcoal-900 dark:text-cream-50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-charcoal-700 dark:text-cream-300 mb-1">
                    Emoji / Icon
                  </label>
                  <input
                    type="text"
                    value={newCatEmoji}
                    onChange={(e) => setNewCatEmoji(e.target.value)}
                    placeholder="📸"
                    className="w-full px-3 py-2 rounded-xl border border-warm-border dark:border-warm-darkBorder bg-cream-50 dark:bg-charcoal-800 text-xs text-charcoal-900 dark:text-cream-50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-charcoal-700 dark:text-cream-300 mb-1">
                    Description (Optional)
                  </label>
                  <input
                    type="text"
                    value={newCatDesc}
                    onChange={(e) => setNewCatDesc(e.target.value)}
                    placeholder="Short description"
                    className="w-full px-3 py-2 rounded-xl border border-warm-border dark:border-warm-darkBorder bg-cream-50 dark:bg-charcoal-800 text-xs text-charcoal-900 dark:text-cream-50"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-charcoal-900 dark:bg-cream-100 text-cream-50 dark:text-charcoal-900 text-xs font-medium hover:opacity-90 transition-opacity"
                >
                  Create Category
                </button>
              </form>
            </div>

            {/* Categories List */}
            <div className="lg:col-span-2 space-y-3">
              <h3 className="font-mono text-xs uppercase tracking-wider font-semibold text-charcoal-700 dark:text-cream-300 mb-2">
                Existing Categories ({categories.length})
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {categories.map((cat) => {
                  const postCount = posts.filter(p => p.category_id === cat.id || p.category_id === cat.slug).length;
                  const isPreset = cat.id === 'cat-all';

                  return (
                    <div
                      key={cat.id}
                      className="p-4 rounded-2xl bg-cream-100 dark:bg-charcoal-900 border border-warm-border dark:border-warm-darkBorder flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{cat.emoji || '✨'}</span>
                        <div>
                          <h4 className="font-medium text-xs sm:text-sm text-charcoal-950 dark:text-cream-50">
                            {cat.name}
                          </h4>
                          <span className="text-[10px] font-mono text-charcoal-500">
                            {postCount} dumps linked
                          </span>
                        </div>
                      </div>

                      {!isPreset && (
                        <button
                          onClick={() => {
                            if (window.confirm(`Delete category "${cat.name}"?`)) {
                              deleteCategory(cat.id);
                            }
                          }}
                          className="p-1.5 rounded-lg text-charcoal-400 hover:text-red-500 transition-colors"
                          title="Delete category"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}

      </main>

      {/* Edit Post Modal */}
      {editingPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="w-full max-w-lg bg-cream-50 dark:bg-charcoal-900 rounded-3xl p-6 border border-warm-border dark:border-warm-darkBorder shadow-2xl">
            <h3 className="font-serif text-xl font-semibold mb-4 text-charcoal-950 dark:text-cream-50">
              Edit Dump Details
            </h3>
            <form onSubmit={handleSavePostEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-mono uppercase mb-1">Caption</label>
                <textarea
                  rows={3}
                  value={editCaption}
                  onChange={(e) => setEditCaption(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-warm-border dark:border-warm-darkBorder bg-cream-100 dark:bg-charcoal-800 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase mb-1">Location</label>
                <input
                  type="text"
                  value={editLocation}
                  onChange={(e) => setEditLocation(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-warm-border dark:border-warm-darkBorder bg-cream-100 dark:bg-charcoal-800 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase mb-1">Category</label>
                <select
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-warm-border dark:border-warm-darkBorder bg-cream-100 dark:bg-charcoal-800 text-xs"
                >
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingPost(null)}
                  className="px-4 py-2 rounded-xl border border-warm-border text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-charcoal-900 dark:bg-cream-100 text-cream-50 dark:text-charcoal-900 text-xs font-medium"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Global Modals */}
      {isCreateOpen && <CreatePostModal onClose={() => setIsCreateOpen(false)} />}
      {isEditProfileOpen && <EditProfileModal onClose={() => setIsEditProfileOpen(false)} />}
      {isSupabaseModalOpen && <SupabaseSetupModal onClose={() => setIsSupabaseModalOpen(false)} />}
      {activeLightboxPost && (
        <PhotoLightbox
          post={activeLightboxPost}
          onClose={() => setActiveLightboxPost(null)}
        />
      )}

    </div>
  );
};
