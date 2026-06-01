'use client'
import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
import Navbar from "@/components/ui/(SocialApp)/Navbar";
import { Share, Grid, MoreHorizontal, Loader2, X, Camera, Smile, UserPlus } from 'lucide-react';
import { createClient } from '../../../../../utils/supabase/client';

export default function CleanProfile() {
  const { id } = useParams(); // 2. Get the ID from the URL
  const supabase = createClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [loading, setLoading] = useState(true);
  const [isOwner, setIsOwner] = useState(false); // 3. Track if this is the user's own profile
  const [isUpdating, setIsUpdating] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  
  const [profile, setProfile] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [friendsCount, setFriendsCount] = useState(0);
  const [requestStatus, setRequestStatus] = useState<'none' | 'pending' | 'friends'>('none');
  const [isActionLoading, setIsActionLoading] = useState(false);

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    bio: ''
  });

  useEffect(() => {
    fetchProfileData();
  }, [id]); // 4. Refetch if the ID in the URL changes

  // 2. NEW REALTIME EFFECT (Corrected)
  useEffect(() => {
    let activeChannel: any = null;

    const setupRealtime = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Fast Refresh Safety: Remove leftover channels for this specific profile
      supabase.getChannels().forEach((ch) => {
        if (ch.topic === `realtime:friendship_changes_${id}`) {
          supabase.removeChannel(ch);
        }
      });

      activeChannel = supabase
        .channel(`friendship_changes_${id}`)
        .on(
            'postgres_changes',
            {
                event: '*', 
                schema: 'public',
                table: 'friendships'
            },
            (payload: any) => { 
                const { new: newData, old: oldData } = payload;

                const isRelated = 
                  newData?.sender_id === id || 
                  oldData?.sender_id === id ||
                  newData?.receiver_id === id || 
                  oldData?.receiver_id === id;

                if (isRelated) {
                  fetchProfileDataWithoutLoader(); 
                }
            }
        )
        .subscribe();
    };

    setupRealtime();

    // THIS IS THE FIX: The cleanup return MUST be outside the async function
    return () => {
      if (activeChannel) {
        supabase.removeChannel(activeChannel);
      }
    };
  }, [id]);

  async function fetchProfileData() {
  try {
    setLoading(true);
    const { data: { user: authUser } } = await supabase.auth.getUser();

    // 1. Check if the person viewing is the owner
    const ownerStatus = authUser?.id === id;
    setIsOwner(ownerStatus);

    // 2. Check friendships status if viewing someone else's profile
    if (authUser && !ownerStatus) {
        const { data: friendshipData, error } = await supabase
            .from('friendships')
            .select('status, sender_id')
            .or(`and(sender_id.eq.${authUser.id},receiver_id.eq.${id}),and(sender_id.eq.${id},receiver_id.eq.${authUser.id})`)
            .maybeSingle(); // Use maybeSingle() to avoid errors if no row exists

        if (friendshipData) {
            if (friendshipData.status === 'accepted') {
            setRequestStatus('friends');
            } else if (friendshipData.status === 'pending') {
            // Logic: If the current user is the sender, show "Request Sent"
            // If the current user is the receiver, you might want a different label like "Respond"
            setRequestStatus('pending');
            }
        } else {
            // This is the crucial part: if no record exists (deleted), reset to 'none'
            setRequestStatus('none');
        }
    }

    // 3. Fetch the profile (Your existing code)
    const { data: profileData } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', id)
      .single();

    // 4. Fetch posts (Your existing code)
    const { data: postsData } = await supabase
      .from('posts')
      .select('*')
      .eq('author_id', id)
      .order('created_at', { ascending: false });

    // NEW: Fetch the friend count for the profile being viewed
    const { count: currentFriendCount, error: countError } = await supabase
      .from('friendships')
      .select('*', { count: 'exact', head: true })
      .or(`sender_id.eq.${id},receiver_id.eq.${id}`)
      .eq('status', 'accepted');

    if (!countError) {
      setFriendsCount(currentFriendCount || 0); // Update state
    }

    setProfile(profileData);
    setPosts(postsData || []);
    
    setFormData({
      first_name: profileData?.first_name || '',
      last_name: profileData?.last_name || '',
      bio: profileData?.bio || ''
    });
  } catch (error) {
    console.error('Error:', error);
  } finally {
    setLoading(false);
  }
}

// 4. NEW LIGHTWEIGHT FETCH (Add this here)
  // This updates the button state silently in the background
  async function fetchProfileDataWithoutLoader() {
  const { data: { user: authUser } } = await supabase.auth.getUser();
  if (!authUser || authUser.id === id) return;

  const { data: friendshipData, error } = await supabase
    .from('friendships') // Ensure this is plural 'friendships'
    .select('status, sender_id')
    .or(`and(sender_id.eq.${authUser.id},receiver_id.eq.${id}),and(sender_id.eq.${id},receiver_id.eq.${authUser.id})`)
    .maybeSingle();

  if (error) {
    console.error("Background fetch error:", error.message);
    return;
  }

  if (friendshipData) {
    if (friendshipData.status === 'accepted') {
      setRequestStatus('friends');
    } else {
      setRequestStatus('pending');
    }
  } else {
    // THIS IS THE KEY: If the row is deleted, reset the button
    setRequestStatus('none');
  }
}

const handleAddFriend = async () => {
  try {
    setIsActionLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      alert("Please log in to add friends");
      return;
    }

    const { error } = await supabase
      .from('friendships') // Using your table name
      .insert([
        { 
          sender_id: user.id, 
          receiver_id: id, // 'id' comes from useParams() at the top of your file
          status: 'pending' 
        }
      ]);

    if (!error) {
      setRequestStatus('pending');
    } else {
      console.error("Supabase Error:", error.message);
    }
  } catch (err) {
    console.error("Unexpected Error:", err);
  } finally {
    setIsActionLoading(false);
  }
};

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
    const isChanged = 
      formData.first_name !== (profile?.first_name || '') ||
      formData.last_name !== (profile?.last_name || '') ||
      formData.bio !== (profile?.bio || '') ||
      selectedImage !== null;

    if (isChanged) {
      const confirmDiscard = window.confirm("Discard unsaved changes?");
      if (confirmDiscard) {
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
    } else {
      setIsEditModalOpen(false);
      setShowEmojiPicker(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center">
      <Loader2 className="animate-spin text-[#B620C4]" size={40} />
    </div>
  );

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

          {/* 5. DYNAMIC BUTTON LOGIC */}
          <div className="flex gap-2 mb-8">
            {isOwner ? (
                <button 
                onClick={() => setIsEditModalOpen(true)}
                className="px-8 py-2 bg-[#B620C4] hover:bg-[#9c1ca8] rounded-lg font-bold transition-all active:scale-95"
                >
                Edit Profile
                </button>
            ) : (
                <button 
                onClick={handleAddFriend}
                // Disable if already friends or if a request you sent is pending
                disabled={requestStatus === 'friends' || requestStatus === 'pending' || isActionLoading}
                className={`px-8 py-2 rounded-lg font-bold transition-all active:scale-95 flex items-center gap-2 ${
                    requestStatus === 'none' 
                    ? "bg-white text-black hover:bg-gray-200" 
                    : "bg-zinc-800 text-gray-400 cursor-not-allowed"
                }`}
                >
                {isActionLoading ? (
                    <Loader2 className="animate-spin" size={18} />
                ) : requestStatus === 'friends' ? (
                    "Friends"
                ) : requestStatus === 'pending' ? (
                    "Request Sent"
                ) : (
                    <><UserPlus size={18} /> Add Friend</>
                )}
                </button>
            )}
        </div>

          <div className="flex gap-12 text-center mb-6">
            <div>
              {/* REPLACED "482" with dynamic state */}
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

        {/* POSTS GRID */}
        <div className="flex items-center justify-center gap-2 mb-8 text-xs font-bold uppercase tracking-[0.3em] text-gray-400">
          <Grid size={16} /> {isOwner ? "My Posts" : "Posts"}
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
      {isEditModalOpen && isOwner && (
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