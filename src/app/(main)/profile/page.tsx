'use client'
import React, { useState, useEffect, useRef } from 'react';
import Navbar from "@/components/ui/(SocialApp)/Navbar";
import { Share, Grid, MoreHorizontal, Loader2, X, Camera, Smile } from 'lucide-react';
import { createClient } from '../../../../utils/supabase/client';

export default function CleanProfile() {
  const supabase = createClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  
  const [profile, setProfile] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [friendsCount, setFriendsCount] = useState(0);

  // Form State
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    bio: ''
  });

  useEffect(() => {
  // Check if the URL ends with #my-posts
  if (window.location.hash === '#my-posts') {
    // We wait a tiny bit (100ms) to make sure the posts have rendered
    const timer = setTimeout(() => {
      const element = document.getElementById('my-posts');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
    
    return () => clearTimeout(timer);
  }
}, [posts]); // Re-run when posts are loaded to ensure the element exists

  useEffect(() => {
    fetchProfileData();
  }, []);

  async function fetchProfileData() {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        const { data: profileData } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        const { data: postsData } = await supabase
          .from('posts')
          .select('*')
          .eq('author_id', user.id)
          .order('created_at', { ascending: false });

        const { count, error: friendsError } = await supabase
        .from('friendships')
        .select('*', { count: 'exact', head: true })
        // This checks if you are the sender OR the receiver
        .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
        // Only count them if the friendship is actually accepted
        .eq('status', 'accepted'); 

      if (!friendsError) {
        setFriendsCount(count || 0);
      }

        setProfile(profileData);
        setPosts(postsData || []);
        // Initialize form with current data
        setFormData({
          first_name: profileData?.first_name || '',
          last_name: profileData?.last_name || '',
          bio: profileData?.bio || ''
        });
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  }

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        // Step 1: Upload image if selected
        const newAvatarUrl = await uploadImageToSupabase(user.id);

        // Step 2: Prepare the update object
        const updateObject: any = {
          first_name: formData.first_name,
          last_name: formData.last_name,
          bio: formData.bio,
        };

        if (newAvatarUrl) {
          updateObject.avatar_url = newAvatarUrl;
        }

        // Step 3: Run the database update
        const { error } = await supabase
          .from('profiles')
          .update(updateObject)
          .eq('id', user.id);

        if (!error) {
          // Update local state instantly so the user sees changes
          const updatedProfile = { ...profile, ...formData };
          if (newAvatarUrl) updatedProfile.avatar_url = newAvatarUrl;
          
          setProfile(updatedProfile);
          setIsEditModalOpen(false);
          setShowEmojiPicker(false);
          // Clean up form states
          setSelectedImage(null);
          setImagePreviewUrl(null);
        } else {
          throw error;
        }
      }
    } catch (error) {
      console.error('Update Error:', error);
      alert("Error updating profile. Please try again.");
    } finally {
      setIsUpdating(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center">
      <Loader2 className="animate-spin text-[#B620C4]" size={40} />
    </div>
  );

  // A. Handles image selection from the file input
  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // B. Logic to upload the image to Supabase Storage
  const uploadImageToSupabase = async (userId: string) => {
    // If no new file was picked, don't try to upload anything
    if (!selectedImage) return null; 

    const fileExt = selectedImage.name.split('.').pop();
    const fileName = `${userId}-${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = `avatars/${fileName}`;

    const { data, error: uploadError } = await supabase.storage
      .from('avatars') // This MUST match the bucket name you created
      .upload(filePath, selectedImage);

    if (uploadError) {
      console.error("Storage Error Details:", uploadError); // Check your console for specific errors
      throw uploadError;
    }

    const { data: urlData } = supabase.storage
      .from('avatars')
      .getPublicUrl(filePath);
    
    return urlData.publicUrl;
  };

  // C. Appends an emoji to the bio textarea
  const addEmojiToBio = (emoji: string) => {
    setFormData({ ...formData, bio: formData.bio + emoji });
  };

  const closeEditModal = () => {
  // Check if anything has actually changed
  const hasChanges = 
    formData.first_name !== (profile?.first_name || '') ||
    formData.last_name !== (profile?.last_name || '') ||
    formData.bio !== (profile?.bio || '') ||
    selectedImage !== null;

  if (hasChanges) {
    const confirmLeave = window.confirm("You have unsaved changes. Are you sure you want to discard them?");
    if (!confirmLeave) return; // Stop if the user clicks 'Cancel'
  }

  // If no changes or user confirmed, reset and close
  setIsEditModalOpen(false);
  setShowEmojiPicker(false);
  setSelectedImage(null);
  setImagePreviewUrl(null);
};

const handleCloseModal = () => {
  // Check if any field differs from the original profile state
  const isChanged = 
    formData.first_name !== (profile?.first_name || '') ||
    formData.last_name !== (profile?.last_name || '') ||
    formData.bio !== (profile?.bio || '') ||
    selectedImage !== null;

  if (isChanged) {
    // browser native pop-up
    const confirmDiscard = window.confirm(
      "You have unsaved changes. Do you want to discard them and return to your original bio?"
    );

    if (confirmDiscard) {
      // RESET: Re-fill form with original profile data to "remove" changes
      setFormData({
        first_name: profile?.first_name || '',
        last_name: profile?.last_name || '',
        bio: profile?.bio || ''
      });
      setSelectedImage(null);
      setImagePreviewUrl(null);
      setIsEditModalOpen(false);
      setShowEmojiPicker(false);
    }
    // If they click 'Cancel' in the pop-up, we do nothing (modal stays open)
  } else {
    // No changes made, just close normally
    setIsEditModalOpen(false);
    setShowEmojiPicker(false);
  }
};

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans relative">
      <Navbar />

      <main className="max-w-[935px] mx-auto pt-28 pb-10 px-4">
        {/* HEADER */}
        <section className="flex flex-col items-center mb-12 border-b border-white/5 pb-10">
          <div className="w-24 h-24 md:w-32 md:h-32 rounded-full p-1 bg-gradient-to-tr from-[#B620C4] to-purple-500 mb-6">
            <img 
              src={profile?.avatar_url || "https://wallpaperaccess.com/full/1128330.jpg"} 
              className="w-full h-full rounded-full object-cover border-4 border-[#050505]" 
              alt="Profile" 
            />
          </div>

          <h2 className="text-2xl font-bold mb-1">@{profile?.account_tag || 'user'}</h2>
          <p className="text-gray-400 text-sm mb-6">
            {profile?.first_name} {profile?.last_name}
          </p>

          <div className="flex gap-2 mb-8">
            <button 
              onClick={() => setIsEditModalOpen(true)}
              className="px-8 py-2 bg-[#B620C4] hover:bg-[#9c1ca8] rounded-lg font-bold transition-all active:scale-95"
            >
              Edit Profile
            </button>
          </div>

          <div className="flex gap-12 text-center mb-6">
            <div>
              {/* FIXED: Replaced 482 with the dynamic state */}
              <p className="text-xl font-bold">{friendsCount}</p>
              <p className="text-gray-500 text-[10px] uppercase tracking-widest font-bold">Friends</p>
            </div>
            <div>
              <p className="text-xl font-bold">{posts.length}</p>
              <p className="text-gray-500 text-[10px] uppercase tracking-widest font-bold">Posts</p>
            </div>
          </div>

          <div className="text-center max-w-sm">
            <p className="text-sm text-gray-300 leading-relaxed italic">
              "{profile?.bio || "Spread kindness everywhere! ✨"}"
            </p>
          </div>
        </section>

        {/* POSTS GRID HEADER - Added id and scroll-mt-32 */}
<div 
  id="my-posts" 
  className="flex items-center justify-center gap-2 mb-8 text-xs font-bold uppercase tracking-[0.3em] text-gray-400 scroll-mt-32"
>
  <Grid size={16} /> My Posts
</div>

        {/* POSTS GRID */}
        <div className="grid grid-cols-3 gap-1 md:gap-6">
          {posts.map((post) => (
            <div key={post.post_id} className="group relative aspect-square bg-zinc-900 rounded-sm md:rounded-xl overflow-hidden">
              <img src={post.image_url} className="w-full h-full object-cover" alt="Post" />
            </div>
          ))}
        </div>
      </main>

      {/* EDIT MODAL */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#121212] w-full max-w-md rounded-2xl border border-white/10 p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-[#B620C4]">Update Profile</h3>
              
              <button onClick={handleCloseModal} className="text-gray-400 hover:text-white transition-colors">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleUpdateProfile} className="space-y-4">

              {/* IMAGE UPLOAD SECTION */}
              <div className="flex flex-col items-center gap-2 mb-4">
                <input 
                  type="file" 
                  accept="image/*" 
                  ref={fileInputRef} 
                  className="hidden" 
                  onChange={handleImageChange} 
                />
                <div 
                  className="relative group w-24 h-24 cursor-pointer"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <img 
                    src={imagePreviewUrl || profile?.avatar_url || "https://wallpaperaccess.com/full/1128330.jpg"} 
                    className="w-full h-full rounded-full object-cover border-4 border-[#121212] group-hover:opacity-60 transition-opacity" 
                    alt="Edit Avatar" 
                  />
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Camera size={24} className="text-white" />
                  </div>
                </div>
                <span className="text-[10px] text-zinc-600 font-bold uppercase">Click image to change</span>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-500 uppercase font-bold mb-1 block">First Name</label>
                  <input 
                    className="w-full bg-zinc-900 border border-white/5 rounded-lg p-2 text-sm focus:border-[#B620C4] outline-none"
                    value={formData.first_name}
                    onChange={(e) => setFormData({...formData, first_name: e.target.value})}
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500 uppercase font-bold mb-1 block">Last Name</label>
                  <input 
                    className="w-full bg-zinc-900 border border-white/5 rounded-lg p-2 text-sm focus:border-[#B620C4] outline-none"
                    value={formData.last_name}
                    onChange={(e) => setFormData({...formData, last_name: e.target.value})}
                  />
                </div>
              </div>
              {/* BIO INPUT WITH EMOJI PICKER */}
              <div className="relative">
                <label className="text-xs text-gray-500 uppercase font-bold mb-1 block">Bio</label>
                <div className="relative bg-zinc-900 border border-white/5 rounded-lg">
                  <textarea 
                    rows={3}
                    className="w-full bg-transparent p-2 pr-10 text-sm focus:border-[#B620C4] outline-none resize-none"
                    value={formData.bio}
                    onChange={(e) => setFormData({...formData, bio: e.target.value})}
                  />
                  <button 
                    type="button"
                    onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                    className="absolute bottom-2 right-2 text-gray-500 hover:text-white transition-colors"
                  >
                    <Smile size={18} />
                  </button>
                </div>

                {/* EMOJI PICKER TOOLTIP - Now uses the fixed Flex layout */}
                {showEmojiPicker && (
                  <div className="absolute top-[105%] right-0 bg-zinc-900 border border-white/10 p-1.5 rounded-xl shadow-2xl z-20 flex items-center justify-center gap-1 min-w-max">
                    {['😊', '💜', '✨', '🎓', '🚀', '🔥'].map(emoji => (
                      <button 
                        key={emoji} 
                        type="button" 
                        onClick={() => { addEmojiToBio(emoji); setShowEmojiPicker(false); }}
                        className="w-10 h-10 flex items-center justify-center text-xl hover:bg-white/10 rounded-lg transition-colors"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button 
                type="submit"
                disabled={isUpdating}
                className="w-full py-3 bg-[#B620C4] hover:bg-[#9c1ca8] rounded-xl font-bold transition-all flex items-center justify-center gap-2"
              >
                {isUpdating ? <Loader2 className="animate-spin" size={18} /> : 'Save Changes'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}