import React, { useState, useRef } from 'react';
import { 
  X, 
  Upload, 
  Trash2, 
  Check, 
  Sparkles, 
  ZoomIn, 
  ZoomOut, 
  RotateCw,
  Camera,
  AlertCircle
} from 'lucide-react';
import { InstagramIcon } from './InstagramIcon';
import { useProfile } from '../context/ProfileContext';

interface EditProfileModalProps {
  onClose: () => void;
}

export const EditProfileModal: React.FC<EditProfileModalProps> = ({ onClose }) => {
  const { profile, updateProfile, updateAvatar, removeAvatar } = useProfile();
  
  // Form states
  const [displayName, setDisplayName] = useState(profile.display_name || 'Achal Koyale');
  const [username, setUsername] = useState(profile.username || 'achalkoyale');
  const [bio, setBio] = useState(profile.bio || '');
  const [tagline, setTagline] = useState(profile.tagline || 'Welcome to my little corner of the internet.');
  const [websiteTitle, setWebsiteTitle] = useState(profile.website_title || 'SPAMMYERA');
  const [instagramUrl, setInstagramUrl] = useState(profile.instagram_url || '');
  const [pinterestUrl, setPinterestUrl] = useState(profile.pinterest_url || '');
  const [location, setLocation] = useState(profile.location || '');

  // Photo management & Cropping state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>(profile.avatar_url);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [rotation, setRotation] = useState<number>(0);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate type
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setErrorMsg('Please select a JPG, PNG, or WebP image.');
      return;
    }

    // Validate size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg('Image size exceeds 10MB. Please select a smaller photo.');
      return;
    }

    setErrorMsg('');
    setSelectedFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    setZoomLevel(1);
    setRotation(0);
  };

  const handleRemovePhoto = async () => {
    if (window.confirm('Are you sure you want to remove your profile picture?')) {
      setSelectedFile(null);
      await removeAvatar();
      setPreviewUrl('https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80');
      setSuccessMsg('Profile picture reset to default!');
      setTimeout(() => setSuccessMsg(''), 3000);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      let finalAvatarUrl = profile.avatar_url;

      // If a new photo was chosen, upload to Supabase Storage
      if (selectedFile) {
        setUploadProgress(10);
        const { url, error: uploadErr } = await updateAvatar(selectedFile, (p) => {
          setUploadProgress(p);
        });

        if (uploadErr) {
          console.warn('Avatar upload warning:', uploadErr);
        }
        if (url) {
          finalAvatarUrl = url;
        }
      }

      // Update remaining profile details
      const { error: profileErr } = await updateProfile({
        display_name: displayName.trim(),
        username: username.trim().replace(/^@/, ''),
        bio: bio.trim(),
        tagline: tagline.trim(),
        website_title: websiteTitle.trim(),
        instagram_url: instagramUrl.trim(),
        pinterest_url: pinterestUrl.trim(),
        location: location.trim(),
        avatar_url: finalAvatarUrl
      });

      if (profileErr) {
        throw profileErr;
      }

      setSuccessMsg('Profile updated and synchronized successfully!');
      setTimeout(() => {
        setIsSaving(false);
        onClose();
      }, 1200);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to save profile changes.');
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-2xl bg-cream-50 dark:bg-charcoal-900 rounded-3xl shadow-2xl border border-warm-border dark:border-warm-darkBorder my-8 overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-warm-border dark:border-warm-darkBorder bg-cream-100/60 dark:bg-charcoal-800/50">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-warm-accent" />
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-charcoal-950 dark:text-cream-50">
              Edit Owner Profile
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-cream-200 dark:hover:bg-charcoal-700 text-charcoal-600 dark:text-cream-400 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Notifications */}
        {errorMsg && (
          <div className="mx-6 mt-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 text-xs font-mono flex items-center gap-2 border border-red-200 dark:border-red-800">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mx-6 mt-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs font-mono flex items-center gap-2 border border-emerald-200 dark:border-emerald-800">
            <Check className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSave} className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          
          {/* Profile Picture Management Section */}
          <div className="p-5 rounded-2xl bg-cream-100/70 dark:bg-charcoal-800/40 border border-warm-border dark:border-warm-darkBorder">
            <span className="text-xs font-mono uppercase tracking-wider text-charcoal-600 dark:text-cream-400 block mb-3">
              Profile Picture & Crop Preview
            </span>

            <div className="flex flex-col sm:flex-row items-center gap-6">
              
              {/* Circle & Square Live Previews */}
              <div className="flex items-center gap-4 shrink-0">
                {/* Circle Preview */}
                <div className="relative group text-center">
                  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-2 border-warm-accent shadow-md bg-cream-200 dark:bg-charcoal-800 flex items-center justify-center">
                    <img
                      src={previewUrl}
                      alt="Circle preview"
                      style={{
                        transform: `scale(${zoomLevel}) rotate(${rotation}deg)`,
                        transition: 'transform 0.1s ease-out'
                      }}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="text-[10px] font-mono text-charcoal-500 dark:text-cream-400 block mt-1">
                    Circle (Hero)
                  </span>
                </div>

                {/* Square Preview */}
                <div className="text-center">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border border-warm-border dark:border-warm-darkBorder shadow-sm bg-cream-200 dark:bg-charcoal-800">
                    <img
                      src={previewUrl}
                      alt="Square preview"
                      style={{
                        transform: `scale(${zoomLevel}) rotate(${rotation}deg)`,
                        transition: 'transform 0.1s ease-out'
                      }}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="text-[10px] font-mono text-charcoal-500 dark:text-cream-400 block mt-1">
                    Square
                  </span>
                </div>
              </div>

              {/* Upload Controls & Zoom/Rotation */}
              <div className="flex-1 w-full space-y-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-charcoal-900 dark:bg-cream-100 text-cream-50 dark:text-charcoal-900 text-xs font-medium hover:opacity-90 transition-opacity shadow-sm"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload New Photo</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 text-xs font-medium transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove Photo</span>
                  </button>
                </div>

                <p className="text-[11px] font-mono text-charcoal-500 dark:text-cream-400">
                  Supports JPG, PNG, and WebP from phone gallery or laptop.
                </p>

                {/* Cropping zoom & rotate controls */}
                <div className="flex items-center gap-3 pt-2">
                  <span className="text-xs font-mono text-charcoal-600 dark:text-cream-400">Zoom:</span>
                  <input
                    type="range"
                    min="1"
                    max="2.5"
                    step="0.05"
                    value={zoomLevel}
                    onChange={(e) => setZoomLevel(parseFloat(e.target.value))}
                    className="w-28 sm:w-36 accent-warm-accent"
                  />
                  <button
                    type="button"
                    onClick={() => setRotation(r => (r + 90) % 360)}
                    className="p-1 rounded-lg border border-warm-border dark:border-warm-darkBorder hover:bg-cream-200 dark:hover:bg-charcoal-700 text-charcoal-600 dark:text-cream-400"
                    title="Rotate 90 degrees"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Upload Progress Bar */}
                {uploadProgress > 0 && uploadProgress < 100 && (
                  <div className="w-full mt-2">
                    <div className="flex justify-between text-[10px] font-mono mb-1">
                      <span>Uploading to Supabase Storage...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-cream-200 dark:bg-charcoal-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-warm-accent transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

            </div>
          </div>

          {/* Editable Text Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Display Name */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-charcoal-700 dark:text-cream-300 mb-1.5">
                Display Name
              </label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Achal Koyale"
                className="w-full px-3.5 py-2.5 rounded-xl border border-warm-border dark:border-warm-darkBorder bg-cream-100 dark:bg-charcoal-800 text-charcoal-950 dark:text-cream-50 text-sm focus:outline-none focus:ring-2 focus:ring-warm-accent/50"
              />
            </div>

            {/* Username */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-charcoal-700 dark:text-cream-300 mb-1.5">
                Username
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal-500 font-mono text-sm">@</span>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="achalkoyale"
                  className="w-full pl-8 pr-3.5 py-2.5 rounded-xl border border-warm-border dark:border-warm-darkBorder bg-cream-100 dark:bg-charcoal-800 text-charcoal-950 dark:text-cream-50 text-sm focus:outline-none focus:ring-2 focus:ring-warm-accent/50 font-mono"
                />
              </div>
            </div>

            {/* Website Title */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-charcoal-700 dark:text-cream-300 mb-1.5">
                Website Branding Title
              </label>
              <input
                type="text"
                value={websiteTitle}
                onChange={(e) => setWebsiteTitle(e.target.value)}
                placeholder="SPAMMYERA"
                className="w-full px-3.5 py-2.5 rounded-xl border border-warm-border dark:border-warm-darkBorder bg-cream-100 dark:bg-charcoal-800 text-charcoal-950 dark:text-cream-50 text-sm focus:outline-none focus:ring-2 focus:ring-warm-accent/50"
              />
            </div>

            {/* Tagline */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-charcoal-700 dark:text-cream-300 mb-1.5">
                Short Tagline / Intro
              </label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="Welcome to my little corner of the internet."
                className="w-full px-3.5 py-2.5 rounded-xl border border-warm-border dark:border-warm-darkBorder bg-cream-100 dark:bg-charcoal-800 text-charcoal-950 dark:text-cream-50 text-sm focus:outline-none focus:ring-2 focus:ring-warm-accent/50"
              />
            </div>

          </div>

          {/* Bio Textarea */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-xs font-mono uppercase tracking-wider text-charcoal-700 dark:text-cream-300">
                Personal Bio ("a little corner of my chaos")
              </label>
              <span className="text-[11px] font-mono text-charcoal-500">
                {bio.length}/280
              </span>
            </div>
            <textarea
              rows={3}
              maxLength={280}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="a little corner of my chaos ✨ capturing fleeting moments, vintage fits & uncurated life."
              className="w-full px-3.5 py-2.5 rounded-xl border border-warm-border dark:border-warm-darkBorder bg-cream-100 dark:bg-charcoal-800 text-charcoal-950 dark:text-cream-50 text-sm focus:outline-none focus:ring-2 focus:ring-warm-accent/50 leading-relaxed resize-none"
            />
          </div>

          {/* Social Links & Location */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-charcoal-700 dark:text-cream-300 mb-1.5">
                Instagram URL
              </label>
              <input
                type="url"
                value={instagramUrl}
                onChange={(e) => setInstagramUrl(e.target.value)}
                placeholder="https://instagram.com/achalkoyale"
                className="w-full px-3.5 py-2.5 rounded-xl border border-warm-border dark:border-warm-darkBorder bg-cream-100 dark:bg-charcoal-800 text-charcoal-950 dark:text-cream-50 text-sm focus:outline-none focus:ring-2 focus:ring-warm-accent/50"
              />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-charcoal-700 dark:text-cream-300 mb-1.5">
                Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Mumbai, India"
                className="w-full px-3.5 py-2.5 rounded-xl border border-warm-border dark:border-warm-darkBorder bg-cream-100 dark:bg-charcoal-800 text-charcoal-950 dark:text-cream-50 text-sm focus:outline-none focus:ring-2 focus:ring-warm-accent/50"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-warm-border dark:border-warm-darkBorder">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="px-5 py-2.5 rounded-xl border border-warm-border dark:border-warm-darkBorder hover:bg-cream-200 dark:hover:bg-charcoal-800 text-xs font-medium text-charcoal-800 dark:text-cream-200 transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-charcoal-900 hover:bg-black dark:bg-cream-100 dark:hover:bg-white text-cream-50 dark:text-charcoal-900 text-xs font-medium shadow-md transition-all disabled:opacity-50"
            >
              {isSaving ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  <span>Saving Changes...</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
