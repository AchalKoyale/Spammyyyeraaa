import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Retrieve credentials from environment or saved user settings
export const getSupabaseConfig = () => {
  const envUrl = import.meta.env.VITE_SUPABASE_URL || 'https://jgzbchsezuaxyzyswhos.supabase.co';
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_-oAR1ZxFhSDtIDioS_cCCg_yhgcTfT7';
  const localUrl = localStorage.getItem('SPAMMYERA_SUPABASE_URL') || '';
  const localKey = localStorage.getItem('SPAMMYERA_SUPABASE_KEY') || '';

  const url = localUrl || envUrl;
  const anonKey = localKey || envKey;

  const isConfigured = 
    Boolean(url) && 
    Boolean(anonKey) && 
    url.startsWith('https://') && 
    !url.includes('your-project-id');

  return { url, anonKey, isConfigured };
};

const config = getSupabaseConfig();

export const supabase: SupabaseClient | null = config.isConfigured
  ? createClient(config.url, config.anonKey)
  : null;

export const setCustomSupabaseConfig = (url: string, key: string) => {
  localStorage.setItem('SPAMMYERA_SUPABASE_URL', url.trim());
  localStorage.setItem('SPAMMYERA_SUPABASE_KEY', key.trim());
  window.location.reload();
};

export const clearCustomSupabaseConfig = () => {
  localStorage.removeItem('SPAMMYERA_SUPABASE_URL');
  localStorage.removeItem('SPAMMYERA_SUPABASE_KEY');
  window.location.reload();
};

/**
 * Upload an image file to Supabase Storage bucket 'spammyera-media'.
 * Falls back to local base64/objectURL if Supabase is not configured.
 */
export const uploadMediaFile = async (
  file: File, 
  folder: 'avatars' | 'posts' = 'posts',
  onProgress?: (progress: number) => void
): Promise<string> => {
  if (onProgress) onProgress(15);

  const { isConfigured } = getSupabaseConfig();

  // If real Supabase is configured and connected
  if (isConfigured && supabase) {
    try {
      const fileExt = file.name.split('.').pop() || 'jpg';
      const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${fileExt}`;

      if (onProgress) onProgress(45);

      const { data, error } = await supabase.storage
        .from('spammyera-media')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: true
        });

      if (error) {
        console.warn('Supabase storage upload error:', error);
        throw error;
      }

      if (onProgress) onProgress(85);

      const { data: publicData } = supabase.storage
        .from('spammyera-media')
        .getPublicUrl(data.path);

      if (onProgress) onProgress(100);
      return publicData.publicUrl;
    } catch (err) {
      console.error('Failed to upload to Supabase, falling back to local base64 preview', err);
      // Fallback to base64 so user doesn't get blocked
      return await fileToBase64(file);
    }
  }

  // Fallback: Local Base64 encoding (persists in localStorage)
  if (onProgress) onProgress(50);
  const base64 = await fileToBase64(file);
  if (onProgress) onProgress(100);
  return base64;
};

// Helper: Convert File to Base64 String
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
};
