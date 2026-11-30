import React, { useState, useRef } from 'react';
import { 
  X, 
  Upload, 
  Image as ImageIcon, 
  Trash2, 
  ArrowLeft, 
  ArrowRight, 
  MapPin, 
  Calendar, 
  Tag, 
  Sparkles, 
  Layers, 
  AlertCircle,
  Check
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { usePosts } from '../context/PostContext';

interface CreatePostModalProps {
  onClose: () => void;
}

interface SelectedPhoto {
  file?: File;
  previewUrl: string;
  caption?: string;
  aspect_ratio?: 'square' | 'portrait' | 'landscape';
}

export const CreatePostModal: React.FC<CreatePostModalProps> = ({ onClose }) => {
  const { categories, createPost } = usePosts();

  // Form states
  const [photos, setPhotos] = useState<SelectedPhoto[]>([]);
  const [caption, setCaption] = useState('');
  const [categoryId, setCategoryId] = useState(
    categories.find(c => c.slug !== 'everything')?.id || 'cat-random'
  );
  const [hashtagsInput, setHashtagsInput] = useState('');
  const [location, setLocation] = useState('');
  const [dateTaken, setDateTaken] = useState(new Date().toISOString().split('T')[0]);
  const [isDraft, setIsDraft] = useState(false);

  // Upload & Progress states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [dragActive, setDragActive] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle files selection
  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;

    setErrorMsg('');
    const newPhotos: SelectedPhoto[] = [];

    Array.from(files).forEach((file) => {
      if (!file.type.startsWith('image/')) {
        setErrorMsg('Only image files (JPG, PNG, WebP) are allowed.');
        return;
      }
      const previewUrl = URL.createObjectURL(file);
      newPhotos.push({
        file,
        previewUrl,
        aspect_ratio: 'portrait'
      });
    });

    setPhotos((prev) => [...prev, ...newPhotos]);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  // Reorder photos
  const movePhoto = (index: number, direction: 'left' | 'right') => {
    const targetIndex = direction === 'left' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= photos.length) return;

    const next = [...photos];
    const temp = next[index];
    next[index] = next[targetIndex];
    next[targetIndex] = temp;
    setPhotos(next);
  };

  // Remove individual photo
  const removePhoto = (index: number) => {
    const next = photos.filter((_, i) => i !== index);
    setPhotos(next);
  };

  // Submit Post
  const handleSubmit = async (publishAsDraft = false) => {
    if (photos.length === 0) {
      setErrorMsg('Please select at least one photo for this post.');
      return;
    }

    setIsSubmitting(true);
    setIsDraft(publishAsDraft);
    setErrorMsg('');

    // Parse hashtags
    const parsedTags = hashtagsInput
      .split(/[,\s]+/)
      .map(tag => tag.trim())
      .filter(tag => Boolean(tag))
      .map(tag => (tag.startsWith('#') ? tag : `#${tag}`));

    const { success, error } = await createPost(
      {
        caption: caption.trim(),
        category_id: categoryId,
        imageFiles: photos,
        hashtags: parsedTags,
        location: location.trim(),
        date_taken: dateTaken,
        is_draft: publishAsDraft
      },
      (progress) => setUploadProgress(progress)
    );

    if (success) {
      if (!publishAsDraft) {
        // Trigger celebratory confetti
        try {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 }
          });
        } catch (e) {}
      }
      setTimeout(() => {
        setIsSubmitting(false);
        onClose();
      }, 800);
    } else {
      setErrorMsg(error?.message || 'Failed to create post. Please try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-md overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-3xl bg-cream-50 dark:bg-charcoal-900 rounded-3xl shadow-2xl border border-warm-border dark:border-warm-darkBorder my-8 overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-warm-border dark:border-warm-darkBorder bg-cream-100/60 dark:bg-charcoal-800/50">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-warm-accent" />
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-charcoal-950 dark:text-cream-50">
              New Carousel Dump
            </h2>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-warm-accent/20 text-charcoal-800 dark:text-cream-200">
              Instagram Style
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-cream-200 dark:hover:bg-charcoal-700 text-charcoal-600 dark:text-cream-400 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Error notification */}
        {errorMsg && (
          <div className="mx-6 mt-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 text-xs font-mono flex items-center gap-2 border border-red-200 dark:border-red-800">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          
          {/* Photo Uploader & Dropzone */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-mono uppercase tracking-wider text-charcoal-700 dark:text-cream-300 flex items-center gap-1.5">
                <span>Select Photos ({photos.length})</span>
                <span className="text-charcoal-500 font-normal">Multiple photos allowed</span>
              </label>
              {photos.length > 0 && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs font-mono text-warm-accent hover:underline flex items-center gap-1"
                >
                  + Add More Photos
                </button>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => handleFiles(e.target.files)}
              className="hidden"
            />

            {photos.length === 0 ? (
              <div
                onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`p-8 sm:p-12 border-2 border-dashed rounded-3xl text-center cursor-pointer transition-all ${
                  dragActive
                    ? 'border-warm-accent bg-warm-accent/10 scale-[0.99]'
                    : 'border-warm-border dark:border-warm-darkBorder bg-cream-100/50 dark:bg-charcoal-800/40 hover:bg-cream-100 dark:hover:bg-charcoal-800'
                }`}
              >
                <div className="w-14 h-14 rounded-full bg-cream-200 dark:bg-charcoal-700 text-warm-accent flex items-center justify-center mx-auto mb-3 shadow-sm">
                  <Upload className="w-6 h-6" />
                </div>
                <h4 className="font-serif text-lg font-medium text-charcoal-900 dark:text-cream-100 mb-1">
                  Upload multiple photos from gallery or desktop
                </h4>
                <p className="text-xs text-charcoal-500 dark:text-cream-400 font-mono mb-4">
                  Drag and drop files here, or tap to browse
                </p>
                <button
                  type="button"
                  className="px-5 py-2 rounded-full bg-charcoal-900 dark:bg-cream-100 text-cream-50 dark:text-charcoal-900 text-xs font-medium shadow-sm hover:opacity-90 transition-opacity"
                >
                  Choose Images
                </button>
              </div>
            ) : (
              /* Selected Photos Reorderable Strip */
              <div className="space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {photos.map((item, idx) => (
                    <div
                      key={idx}
                      className="group relative rounded-2xl overflow-hidden border border-warm-border dark:border-warm-darkBorder bg-cream-200 dark:bg-charcoal-800 shadow-sm"
                    >
                      <img
                        src={item.previewUrl}
                        alt={`Selected ${idx}`}
                        className="w-full h-36 object-cover"
                      />

                      {/* Photo Index Badge */}
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/70 text-white font-mono text-[10px] font-semibold">
                        #{idx + 1}
                      </span>

                      {/* Remove Button */}
                      <button
                        type="button"
                        onClick={() => removePhoto(idx)}
                        className="absolute top-2 right-2 p-1.5 rounded-full bg-red-600 text-white opacity-90 hover:opacity-100 transition-opacity shadow-md"
                        title="Remove photo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>

                      {/* Reorder Controls */}
                      <div className="absolute bottom-2 inset-x-2 flex items-center justify-between">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => movePhoto(idx, 'left')}
                          className="p-1 rounded-full bg-black/70 text-white disabled:opacity-30 hover:bg-black transition-colors"
                          title="Move earlier"
                        >
                          <ArrowLeft className="w-3 h-3" />
                        </button>
                        <span className="text-[10px] font-mono text-white/90 drop-shadow">
                          Order
                        </span>
                        <button
                          type="button"
                          disabled={idx === photos.length - 1}
                          onClick={() => movePhoto(idx, 'right')}
                          className="p-1 rounded-full bg-black/70 text-white disabled:opacity-30 hover:bg-black transition-colors"
                          title="Move later"
                        >
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between text-xs font-mono text-charcoal-500">
                  <span>Tip: Use left & right arrows to rearrange photo order.</span>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-warm-accent font-medium hover:underline"
                  >
                    + Add More
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Post Caption */}
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-charcoal-700 dark:text-cream-300 mb-1.5">
              Post Caption
            </label>
            <textarea
              rows={3}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="sunday flea market hunt, matcha latte & messy bedroom corners ☕🎞️"
              className="w-full px-3.5 py-2.5 rounded-xl border border-warm-border dark:border-warm-darkBorder bg-cream-100 dark:bg-charcoal-800 text-charcoal-950 dark:text-cream-50 text-sm focus:outline-none focus:ring-2 focus:ring-warm-accent/50 leading-relaxed resize-none"
            />
          </div>

          {/* Meta Grid: Category, Location, Date */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            
            {/* Category Selector */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-charcoal-700 dark:text-cream-300 mb-1.5">
                Category
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-warm-border dark:border-warm-darkBorder bg-cream-100 dark:bg-charcoal-800 text-charcoal-950 dark:text-cream-50 text-sm focus:outline-none focus:ring-2 focus:ring-warm-accent/50"
              >
                {categories
                  .filter(c => c.slug !== 'everything')
                  .map(c => (
                    <option key={c.id} value={c.id}>
                      {c.emoji ? `${c.emoji} ` : ''}{c.name}
                    </option>
                  ))}
              </select>
            </div>

            {/* Location */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-charcoal-700 dark:text-cream-300 mb-1.5 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-warm-accent" />
                <span>Location (Optional)</span>
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Bandra, Mumbai"
                className="w-full px-3.5 py-2.5 rounded-xl border border-warm-border dark:border-warm-darkBorder bg-cream-100 dark:bg-charcoal-800 text-charcoal-950 dark:text-cream-50 text-sm focus:outline-none focus:ring-2 focus:ring-warm-accent/50"
              />
            </div>

            {/* Date Taken */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-charcoal-700 dark:text-cream-300 mb-1.5 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-warm-accent" />
                <span>Date</span>
              </label>
              <input
                type="date"
                value={dateTaken}
                onChange={(e) => setDateTaken(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-warm-border dark:border-warm-darkBorder bg-cream-100 dark:bg-charcoal-800 text-charcoal-950 dark:text-cream-50 text-sm focus:outline-none focus:ring-2 focus:ring-warm-accent/50"
              />
            </div>

          </div>

          {/* Hashtags Input */}
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-charcoal-700 dark:text-cream-300 mb-1.5 flex items-center gap-1">
              <Tag className="w-3.5 h-3.5 text-warm-accent" />
              <span>Hashtags</span>
            </label>
            <input
              type="text"
              value={hashtagsInput}
              onChange={(e) => setHashtagsInput(e.target.value)}
              placeholder="#dump, #vibes, #matcha, #autumn"
              className="w-full px-3.5 py-2.5 rounded-xl border border-warm-border dark:border-warm-darkBorder bg-cream-100 dark:bg-charcoal-800 text-charcoal-950 dark:text-cream-50 text-sm focus:outline-none focus:ring-2 focus:ring-warm-accent/50 font-mono text-xs"
            />
          </div>

          {/* Upload Progress Bar */}
          {uploadProgress > 0 && uploadProgress < 100 && (
            <div className="w-full p-4 rounded-xl bg-warm-accent/10 border border-warm-accent/20">
              <div className="flex justify-between text-xs font-mono mb-1 text-charcoal-800 dark:text-cream-100">
                <span>Saving photos to Supabase Storage...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="w-full h-2 bg-cream-200 dark:bg-charcoal-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-warm-accent transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-warm-border dark:border-warm-darkBorder bg-cream-100/40 dark:bg-charcoal-800/40">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-4 py-2 text-xs font-medium text-charcoal-600 dark:text-cream-400 hover:text-charcoal-900 transition-colors"
          >
            Cancel
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={isSubmitting || photos.length === 0}
              onClick={() => handleSubmit(true)}
              className="px-4 py-2 rounded-xl border border-warm-border dark:border-warm-darkBorder hover:bg-cream-200 dark:hover:bg-charcoal-700 text-xs font-medium text-charcoal-800 dark:text-cream-200 transition-colors disabled:opacity-50"
            >
              Save as Draft
            </button>

            <button
              type="button"
              disabled={isSubmitting || photos.length === 0}
              onClick={() => handleSubmit(false)}
              className="flex items-center gap-2 px-6 py-2 rounded-xl bg-charcoal-900 hover:bg-black dark:bg-cream-100 dark:hover:bg-white text-cream-50 dark:text-charcoal-900 text-xs font-medium shadow-md transition-all disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  <span>Publishing...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-warm-accent" />
                  <span>Publish Dump</span>
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
