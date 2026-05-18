'use client'
import React, { useState, useEffect, useRef } from 'react';
import Navbar from "@/components/ui/(SocialApp)/Navbar";
import CommentDrawer from "@/components/ui/(SocialApp)/Comment"; 
import { Share, Grid, MoreHorizontal, Loader2, X, Camera, Smile, AlertCircle} from 'lucide-react';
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
  const initialDataRef = useRef<any>(null);

  // --- SELECTED POST DRAWER STATE ---
  const [activeDrawerPost, setActiveDrawerPost] = useState<any | null>(null);

  // --- TOAST NOTIFICATION STATE ---
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Helper function to trigger toast
  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // --- INLINE FIELD ERRORS STATE ---
  const [errors, setErrors] = useState<{ first_name?: string; last_name?: string; account_tag?: string }>({});

  // --- CONFIRMATION CLOSE OVERLAY STATE ---
  const [showConfirmClose, setShowConfirmClose] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    account_tag: '',
    bio: ''
  });

  useEffect(() => {
    if (window.location.hash === '#my-posts') {
      const timer = setTimeout(() => {
        const element = document.getElementById('my-posts');
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
      
      return () => clearTimeout(timer);
    }
  }, [posts]);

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
          .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
          .eq('status', 'accepted'); 

        if (!friendsError) {
          setFriendsCount(count || 0);
        }

        setProfile(profileData);
        setPosts(postsData || []);

        const freshData = {
          first_name: profileData?.first_name || '',
          last_name: profileData?.last_name || '',
          account_tag: profileData?.account_tag || '',
          bio: profileData?.bio || ''
        };

        setFormData(freshData);
        initialDataRef.current = freshData;
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  }

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({}); 
    
    const cleanTag = formData.account_tag.trim().toLowerCase();
    let localErrors: typeof errors = {};

    // 1️⃣ VALIDATION: Empty field checks
    if (!formData.first_name.trim()) {
      localErrors.first_name = "First name cannot be empty";
    }
    if (!formData.last_name.trim()) {
      localErrors.last_name = "Last name cannot be empty";
    }
    if (!cleanTag) {
      localErrors.account_tag = "Username handle cannot be empty";
    }

    // 2️⃣ VALIDATION: Character formatting rules
    const nameRegex = /^[a-zA-Z\s\/.]+$/;

    if (formData.first_name.trim() && !nameRegex.test(formData.first_name)) {
      localErrors.first_name = "Only letters, spaces, '/' and '.' allowed";
    }

    if (formData.last_name.trim() && !nameRegex.test(formData.last_name)) {
      localErrors.last_name = "Only letters, spaces, '/' and '.' allowed";
    }

    // 3️⃣ VALIDATION: Case-insensitive async username lookups
    if (cleanTag && cleanTag !== profile?.account_tag) {
      try {
        const { data: existingUser, error: checkError } = await supabase
          .from('profiles')
          .select('account_tag')
          .ilike('account_tag', cleanTag)
          .maybeSingle();

        if (checkError) throw checkError;

        if (existingUser) {
          localErrors.account_tag = `Username handle @${cleanTag} has been taken, Please try another`;
        }
      } catch (err) {
        console.error("Username checking failed", err);
      }
    }

    if (Object.keys(localErrors).length > 0) {
      setErrors(localErrors);
      showToast("Please correct the errors before saving!", "error");
      return;
    }

    // 4️⃣ VALIDATION: State change tracker checks
    const hasChanges = 
      formData.first_name !== (profile?.first_name || '') ||
      formData.last_name !== (profile?.last_name || '') ||
      cleanTag !== (profile?.account_tag || '') ||
      selectedImage !== null ||
      formData.bio !== (profile?.bio || '');

    if (!hasChanges) {
      setIsEditModalOpen(false);
      setShowEmojiPicker(false);
      showToast("No changes detected to save!", "error");
      return;
    }

    setIsUpdating(true);
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("No user session found");

      const newAvatarUrl = await uploadImageToSupabase(user.id);

      const updateObject: any = {
        first_name: formData.first_name,
        last_name: formData.last_name,
        account_tag: cleanTag,
        bio: formData.bio,
      };

      if (newAvatarUrl) {
        updateObject.avatar_url = newAvatarUrl;
      }

      const { error } = await supabase
        .from('profiles')
        .update(updateObject)
        .eq('id', user.id);

      if (!error) {
        const updatedProfile = { ...profile, ...formData, account_tag: cleanTag };
        if (newAvatarUrl) updatedProfile.avatar_url = newAvatarUrl;
        
        setProfile(updatedProfile);
        setIsEditModalOpen(false);
        setShowEmojiPicker(false);
        setSelectedImage(null);
        setImagePreviewUrl(null);

        showToast("Profile information updated successfully! ✨", "success");
      } else {
        throw error;
      }
    } catch (error: any) {
      console.error('Update Error:', error);
      showToast(error.message || "Error updating profile. Please try again.", "error");
    } finally {
      setIsUpdating(false);
    }
  };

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

  const uploadImageToSupabase = async (userId: string) => {
    if (!selectedImage) return null; 

    const fileExt = selectedImage.name.split('.').pop();
    const fileName = `${userId}-${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = `avatars/${fileName}`;

    const { data, error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(filePath, selectedImage);

    if (uploadError) {
      console.error("Storage Error Details:", uploadError);
      throw uploadError;
    }

    const { data: urlData } = supabase.storage
      .from('avatars')
      .getPublicUrl(filePath);
    
    return urlData.publicUrl;
  };

  const addEmojiToBio = (emoji: string) => {
    setFormData({ ...formData, bio: formData.bio + emoji });
  };

  const handleCloseModal = () => {
    const cleanTag = formData.account_tag.trim().toLowerCase();
    
    // Using fallback strings (|| '') prevents null vs '' type mismatches from triggering changes
    const isChanged = 
      formData.first_name !== (profile?.first_name || '') ||
      formData.last_name !== (profile?.last_name || '') ||
      cleanTag !== (profile?.account_tag || '') ||
      selectedImage !== null ||
      formData.bio !== (profile?.bio || '');

    if (isChanged) {
      setShowConfirmClose(true);
    } else {
      setIsEditModalOpen(false);
      setShowEmojiPicker(false);
      setErrors({});
    }
  };

  const handleForceDiscard = () => {
    setFormData({
      first_name: profile?.first_name || '',
      last_name: profile?.last_name || '',
      account_tag: profile?.account_tag || '',
      bio: profile?.bio || ''
    });
    setSelectedImage(null);
    setImagePreviewUrl(null);
    setShowConfirmClose(false);
    setIsEditModalOpen(false);
    setShowEmojiPicker(false);
    setErrors({});
    showToast("Unsaved modifications were discarded.", "error");
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans relative">
      <Navbar />

      <main className="max-w-[935px] mx-auto pt-28 pb-10 px-4">
        {/* HEADER SECTION */}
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
              onClick={() => { setIsEditModalOpen(true); setErrors({}); }}
              className="px-8 py-2 bg-[#B620C4] hover:bg-[#9c1ca8] rounded-lg font-bold transition-all active:scale-95"
            >
              Edit Profile
            </button>
          </div>

          <div className="flex gap-12 text-center mb-6">
            <div>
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

        {/* POSTS GRID HEADER */}
        <div 
          id="my-posts" 
          className="flex items-center justify-center gap-2 mb-8 text-xs font-bold uppercase tracking-[0.3em] text-gray-400 scroll-mt-32"
        >
          <Grid size={16} /> My Posts
        </div>

        {/* POSTS GRID */}
        <div className="grid grid-cols-3 gap-1 md:gap-6">
          {posts.map((post) => (
            <div 
              key={post.post_id} 
              onClick={() => setActiveDrawerPost(post)} 
              className="group relative aspect-square bg-zinc-900 rounded-sm md:rounded-xl overflow-hidden cursor-pointer active:scale-[0.99] transition-all duration-200"
            >
              <img 
                src={post.image_url} 
                className="w-full h-full object-cover group-hover:opacity-75 transition-opacity duration-300" 
                alt="Post Card Thumbnail" 
              />
              <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center" />
            </div>
          ))}
        </div>
      </main>

      {/* EDIT MODAL */}
      {isEditModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center pt-20  bg-black/80 backdrop-blur-sm">
          <div className="absolute inset-0" onClick={handleCloseModal} />
          <div className="relative bg-[#121212] w-full max-w-md rounded-2xl border border-white/10 p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-White">Update Profile</h3>
              
              <button 
                onClick={handleCloseModal} 
                className="w-9 h-9 rounded-full flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/5 transition-all active:scale-94"
              >
                <X size={20} />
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

              {/* USERNAME */}
              <div>
                <label className="text-xs text-gray-500 uppercase font-bold mb-1 block">Username Handle</label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-zinc-500 text-sm">@</span>
                  <input 
                    className={`w-full bg-zinc-900 border rounded-lg p-2 pl-7 text-sm outline-none transition-all placeholder-zinc-600 ${
                      errors.account_tag 
                        ? 'border-red-500/60 focus:border-red-500 focus:ring-1 focus:ring-red-500/30' 
                        : 'border-white/5 focus:border-[#B620C4]'
                    }`}
                    // ✅ FIXED: Completely generic placeholder text for private layout
                    placeholder="Enter your username handle"
                    value={formData.account_tag}
                    onChange={(e) => {
                      setFormData({...formData, account_tag: e.target.value.toLowerCase().replace(/\s+/g, '')});
                      if(errors.account_tag) setErrors({...errors, account_tag: undefined});
                    }}
                  />
                </div>
                {errors.account_tag && (
                  <p className="text-[11px] text-red-500 font-medium mt-1 pl-1" aria-live="polite">
                    <span className="sr-only">Form Field Error notice: </span>
                    {errors.account_tag}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* FIRST NAME */}
                <div>
                  <label className="text-xs text-gray-500 uppercase font-bold mb-1 block">First Name</label>
                  <input 
                    className={`w-full bg-zinc-900 border rounded-lg p-2 text-sm outline-none transition-all placeholder-zinc-600 ${
                      errors.first_name 
                        ? 'border-red-500/60 focus:border-red-500 focus:ring-1 focus:ring-red-500/30' 
                        : 'border-white/5 focus:border-[#B620C4]'
                    }`}
                    // ✅ FIXED: Completely generic placeholder text for private layout
                    placeholder="Enter your first name"
                    value={formData.first_name}
                    onChange={(e) => {
                      setFormData({...formData, first_name: e.target.value});
                      if(errors.first_name) setErrors({...errors, first_name: undefined});
                    }}
                  />
                  {errors.first_name && (
                    <p className="text-[11px] text-red-500 font-medium mt-1 pl-1" aria-live="assertive">
                      <span className="sr-only">Form Field Error notice: </span>
                      {errors.first_name}
                    </p>
                  )}
                </div>

                {/* LAST NAME */}
                <div>
                  <label className="text-xs text-gray-500 uppercase font-bold mb-1 block">Last Name</label>
                  <input 
                    className={`w-full bg-zinc-900 border rounded-lg p-2 text-sm outline-none transition-all placeholder-zinc-600 ${
                      errors.last_name 
                        ? 'border-red-500/60 focus:border-red-500 focus:ring-1 focus:ring-red-500/30' 
                        : 'border-white/5 focus:border-[#B620C4]'
                    }`}
                    // ✅ FIXED: Completely generic placeholder text for private layout
                    placeholder="Enter your last name"
                    value={formData.last_name}
                    onChange={(e) => {
                      setFormData({...formData, last_name: e.target.value});
                      if(errors.last_name) setErrors({...errors, last_name: undefined});
                    }}
                  />
                  {errors.last_name && (
                    <p className="text-[11px] text-red-500 font-medium mt-1 pl-1" aria-live="assertive">
                      <span className="sr-only">Form Field Error notice: </span>
                      {errors.last_name}
                    </p>
                  )}
                </div>
              </div>

              {/* BIO INPUT WITH PLACEHOLDER */}
              <div className="relative">
                <label className="text-xs text-gray-500 uppercase font-bold mb-1 block">Bio</label>
                <div className="relative bg-zinc-900 border border-white/5 rounded-lg transition-all focus-within:border-[#B620C4] focus-within:ring-1 focus-within:ring-[#B620C4]/30">
                  <textarea 
                    rows={3}
                    className="w-full bg-transparent p-2 pr-10 text-sm outline-none resize-none placeholder-zinc-600"
                    placeholder="Enter your bio..."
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
                <p className="text-[10px] text-zinc-500 font-medium mt-1 pl-1">
                  Default bio message will be displayed if field is left empty.
                </p>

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

            {/* CUSTOM CONFIRM DISCARD MODAL POPUP */}
            {showConfirmClose && (
              <div className="absolute inset-0 z-[60] bg-transparent rounded-2xl flex items-center justify-center p-4">
                <div className="bg-[#090909] w-full max-w-sm rounded-2xl border border-white/15 p-6 shadow-2xl flex flex-col items-center text-center animate-in scale-in duration-200">
                  <div className="w-12 h-12 bg-red-500/10 border border-red-500/20 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <AlertCircle size={24} />
                  </div>
                  
                  <h4 className="text-base font-bold text-white mb-2">Discard unsaved changes?</h4>
                  <p className="text-xs text-zinc-400 max-w-[280px] mb-6 leading-relaxed">
                    You modified your profile setup details. Exiting now will lose all pending adjustments.
                  </p>

                  <div className="flex flex-col w-full gap-2">
                    <button
                      type="button"
                      onClick={() => setShowConfirmClose(false)}
                      className="w-full py-2.5 bg-zinc-800 hover:bg-zinc-700 border border-white/10 text-white text-xs font-bold rounded-xl transition-all active:scale-[0.98]"
                    >
                      Continue Editing
                    </button>
                    
                    <button
                      type="button"
                      onClick={handleForceDiscard}
                      className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl transition-all active:scale-[0.98]"
                    >
                      Discard Changes
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CUSTOM FEED DRAWER OVERLAY MOUNT */}
      {activeDrawerPost && (
        <CommentDrawer 
          isOpen={!!activeDrawerPost}
          onClose={() => setActiveDrawerPost(null)}
          post_id={activeDrawerPost.post_id}
          postAuthor={profile?.account_tag || 'user'}
          postImage={activeDrawerPost.image_url}
          postCaption={activeDrawerPost.caption}
          postDate={activeDrawerPost.created_at}
        />
      )}

      {/* Dynamic Toast System Popup Banner */}
      {toast && (
        <div className={`fixed top-24 right-6 z-[100] max-w-[450px] w-[calc(100%-3rem)] sm:w-auto flex items-center gap-4 px-6 py-4 rounded-2xl shadow-[0_25px_60px_rgba(0,0,0,0.8)] border backdrop-blur-md transition-all duration-300 transform scale-100 hover:scale-[1.02] ${
          toast.type === 'error' 
            ? 'bg-red-950/20 border-red-500/40 text-red-200 shadow-red-500/5' 
            : 'bg-emerald-950/20 border-emerald-500/40 text-emerald-200 shadow-emerald-500/5'
        }`}>
          <div className="relative flex h-3 w-3 items-center justify-center shrink-0">
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
              toast.type === 'error' ? 'bg-red-400' : 'bg-emerald-400'
            }`}></span>
            <span className={`relative inline-flex rounded-full h-2 w-2 ${
              toast.type === 'error' ? 'bg-red-500' : 'bg-emerald-500'
            }`}></span>
          </div>

          <span className="w-full text-sm font-semibold tracking-wide leading-relaxed break-words">
            {toast.message}
          </span>
        </div>
      )}
    </div>
  );
}