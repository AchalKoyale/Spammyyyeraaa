import React, { createContext, useContext, useEffect, useState } from 'react';
import { Profile } from '../types';
import { supabase, getSupabaseConfig, uploadMediaFile } from '../lib/supabase';

interface ProfileContextType {
  profile: Profile;
  isLoading: boolean;
  updateProfile: (updates: Partial<Profile>) => Promise<{ error: Error | null }>;
  updateAvatar: (file: File, onProgress?: (p: number) => void) => Promise<{ url: string | null; error: Error | null }>;
  removeAvatar: () => Promise<{ error: Error | null }>;
  refreshProfile: () => Promise<void>;
}

const DEFAULT_PROFILE: Profile = {
  id: 'owner-profile',
  display_name: 'Achal Koyale',
  username: 'achalkoyale',
  avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
  bio: 'a little corner of my chaos ✨ capturing fleeting moments, vintage fits & uncurated life.',
  tagline: 'Welcome to my little corner of the internet.',
  website_title: 'SPAMMYERA',
  instagram_url: 'https://instagram.com/achalkoyale',
  pinterest_url: 'https://pinterest.com/achalkoyale',
  tiktok_url: '',
  spotify_url: '',
  location: 'Mumbai, India',
  updated_at: new Date().toISOString()
};

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

export const ProfileProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<Profile>(() => {
    const saved = localStorage.getItem('SPAMMYERA_PROFILE');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return DEFAULT_PROFILE;
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const { isConfigured } = getSupabaseConfig();

  const fetchProfile = async () => {
    if (!isConfigured || !supabase) {
      setIsLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .limit(1)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.warn('Error fetching profile from Supabase:', error);
      } else if (data) {
        setProfile(data);
        localStorage.setItem('SPAMMYERA_PROFILE', JSON.stringify(data));
      }
    } catch (err) {
      console.error('Failed to fetch profile:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [isConfigured]);

  const updateProfile = async (updates: Partial<Profile>): Promise<{ error: Error | null }> => {
    const updatedProfile: Profile = {
      ...profile,
      ...updates,
      updated_at: new Date().toISOString()
    };

    // Update in-memory & localStorage instantly for zero lag
    setProfile(updatedProfile);
    localStorage.setItem('SPAMMYERA_PROFILE', JSON.stringify(updatedProfile));

    if (isConfigured && supabase) {
      try {
        const { id: _ignoredId, ...profilePayload } = updatedProfile;
        const payload = profile.id === 'owner-profile' ? profilePayload : { id: profile.id, ...profilePayload };
        const { error } = await supabase
          .from('profiles')
          .upsert(payload);

        if (error) throw error;
      } catch (err: any) {
        console.error('Failed to update profile in Supabase:', err);
        return { error: err };
      }
    }

    return { error: null };
  };

  const updateAvatar = async (
    file: File, 
    onProgress?: (p: number) => void
  ): Promise<{ url: string | null; error: Error | null }> => {
    try {
      const publicUrl = await uploadMediaFile(file, 'avatars', onProgress);
      await updateProfile({ avatar_url: publicUrl });
      return { url: publicUrl, error: null };
    } catch (err: any) {
      return { url: null, error: err };
    }
  };

  const removeAvatar = async (): Promise<{ error: Error | null }> => {
    const defaultPlaceholder = 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80';
    return await updateProfile({ avatar_url: defaultPlaceholder });
  };

  return (
    <ProfileContext.Provider
      value={{
        profile,
        isLoading,
        updateProfile,
        updateAvatar,
        removeAvatar,
        refreshProfile: fetchProfile
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
};

export const useProfile = () => {
  const context = useContext(ProfileContext);
  if (!context) throw new Error('useProfile must be used within ProfileProvider');
  return context;
};
