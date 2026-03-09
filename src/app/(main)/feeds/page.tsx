'use client'
import React, { useState, useEffect } from 'react';
import Navbar from "@/components/ui/(SocialApp)/Navbar";
import CommentDrawer from "@/components/ui/(SocialApp)/CommentDrawer";
import CreatePostModal from "@/components/ui/(SocialApp)/CreatePostModel";
import { useRouter } from 'next/navigation';
import PostCard from "@/components/ui/(SocialApp)/PostCard";
import { createPost } from './actions'; 
import { createClient } from '../../../../utils/supabase/client'; 

import { 
  Heart, MoreHorizontal, MessageCircle, Bookmark, Image as ImageIcon, Smile
} from 'lucide-react';

export default function DashboardPage() {
  // const pfp = "https://wallpaperaccess.com/full/1128330.jpg";
  const supabase = createClient();
  const router = useRouter(); // 2. INITIALIZE THIS

  // --- STATE MANAGEMENT ---
  const [user, setUser] = useState<any>(null); // New state for session
  const [posts, setPosts] = useState<any[]>([]); // New state for real feed

  const [postText, setPostText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const [isCommentsOpen, setIsCommentsOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState<any>(null); 
  const [selectedAuthor, setSelectedAuthor] = useState('');

  // 1. Define the missing states
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const handleOpenComments = (author: string, post: any) => {
    setSelectedPost(post)
    setSelectedAuthor(author);
    setIsCommentsOpen(true);
  };

  // 1. IDENTIFY SESSION & FETCH DATA
  useEffect(() => {
    const checkInitialSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push('/login');
      } else {
        // Fetch profile if session exists on initial load
        fetchProfile(session.user.id);
      }
    };
    
    checkInitialSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session) {
        setUser(session.user);
        fetchProfile(session.user.id); // Fetch profile data here
      } else {
        setUser(null);
        setProfile(null);
        router.push('/login');
      }
      fetchPosts();
    });
    
  // 2. Real-time listener for new posts (keep your existing logic here)
  const channel = supabase
      .channel('schema-db-changes')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'posts' }, () => {
        fetchPosts();
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('first_name, last_name, account_tag, avatar_url, bio')
        .eq('id', userId)
        .single();

      if (error) throw error;
      setProfile(data);
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setLoading(false);
    }
  };

    // --- ADD THIS FUNCTION HERE ---
    const fetchPosts = async () => {
    const { data, error } = await supabase
      .from('posts')
      .select(`
        *,
        profiles:author_id (
          first_name,
          last_name,
          account_tag,
          avatar_url
        )
      `) // Added avatar_url here
      .order('created_at', { ascending: false });

    if (error) {
      console.error("Supabase Error:", error.message);
    } else {
      setPosts(data);
    }
  };

  // --- REFINED UPLOAD & POST LOGIC ---
  const handlePostSubmit = async () => {
    if (!postText.trim() && !selectedImage) return;
    setIsSubmitting(true);

    try {
      let imageUrl = null;

      if (selectedImage) {
        const fileExt = selectedImage.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
        const filePath = `post-images/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('posts')
          .upload(filePath, selectedImage);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from('posts')
          .getPublicUrl(filePath);
        
        imageUrl = urlData.publicUrl;
      }

      // Pass the user's name or email so the DB can save it
      const authorName = user?.user_metadata?.full_name || user?.email || "User";
      const result = await createPost(postText, imageUrl, authorName);
      
      if (result?.error) {
        alert(result.error);
      } else {
        setPostText('');
        setSelectedImage(null);
        setPreviewUrl(null);
        setIsPostModalOpen(false);
        setShowEmojiPicker(false);
        fetchPosts(); // Refresh feed manually just in case
      }
    } catch (error) {
      console.error("Critical Post Error:", error);
      alert("Could not create post.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const addEmoji = (emoji: string) => {
    setPostText(prev => prev + emoji);
  };

  // Helper for dynamic user info
  const userDisplayName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || "User";
  const userPfp = user?.user_metadata?.avatar_url || "https://wallpaperaccess.com/full/1128330.jpg";

  return (
    // <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-[#B620C4]/50 relative overflow-x-hidden">
    <div className="min-h-screen bg-[#050505] text-white font-sans relative overflow-x-hidden">
      
      {/* --- MODAL COMPONENT --- */}
      <CreatePostModal 
        isOpen={isPostModalOpen}
        onClose={() => setIsPostModalOpen(false)}
        postText={postText}
        setPostText={setPostText}
        previewUrl={previewUrl}
        setPreviewUrl={setPreviewUrl}
        setSelectedImage={setSelectedImage}
        handlePostSubmit={handlePostSubmit}
        isSubmitting={isSubmitting}
        pfp={userPfp}
        addEmoji={addEmoji}
        showEmojiPicker={showEmojiPicker}
        setShowEmojiPicker={setShowEmojiPicker}
      />

      {/* --- AMBIENT BACKGROUND ORBS --- */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-40%] left-[-10%] w-[600px] h-[600px] bg-[#B620C4] opacity-[0.2] blur-[120px] rounded-full" />
        <div className="absolute bottom-[-40%] right-[-10%] w-[500px] h-[500px] bg-purple-900 opacity-[0.3] blur-[100px] rounded-full" />
      </div>

      <div className="relative z-10">
        <Navbar/>

        <div className="max-w-[1400px] mx-auto pt-24 pb-10 px-4 flex flex-row justify-center gap-8">
          
          {/* LEFT COLUMN: USER PROFILE */}
          <aside className="hidden lg:block w-[280px] shrink-0">
            <div className="sticky top-24 bg-[#121212]/80 backdrop-blur-md rounded-2xl border border-gray-800 p-6 text-center">
              
              {/* DYNAMIC PROFILE PICTURE */}
              <div className="relative inline-block mb-4">
                <img 
                  src={profile?.avatar_url || "https://wallpaperaccess.com/full/1128330.jpg"} 
                  className="w-20 h-20 rounded-full mx-auto object-cover border-2 border-[#B620C4] p-1 mb-4" 
                  alt="Profile" 
                />
              </div>

              {/* DYNAMIC USERNAME & DISPLAY NAME */}
              <h3 className="font-bold text-lg">
                {profile?.first_name || profile?.last_name 
                  ? `${profile.first_name || ''} ${profile.last_name || ''}`.trim() 
                  : userDisplayName}
              </h3>
              <p className="text-gray-400 text-sm mb-4">
                @{profile?.account_tag || user?.email?.split('@')[0] || 'user'}
              </p>

              {/* DYNAMIC STATS */}
              <div className="flex justify-around px-2 mb-6 border-t border-white/5 py-4">
                <div className="text-center">
                  <p className="font-bold text-white">482</p>
                  <p className="text-gray-500 text-[10px] uppercase font-bold tracking-widest">Friends</p>
                </div>
                <div className="text-center">
                  <p className="font-bold text-white">{posts.length}</p>
                  <p className="text-gray-500 text-[10px] uppercase font-bold tracking-widest">Posts</p>
                </div>
              </div>

              {/* DYNAMIC BIO */}
              <p className="text-gray-400 text-sm mb-6 px-2 italic font-medium">
                "{profile?.bio || "Building KindNet to make the internet a friendlier place. 🚀"}"
              </p>

              <button 
                onClick={() => router.push('/profile')} 
                className="w-full py-2.5 bg-[#B620C4] hover:bg-[#8e1a99] text-white rounded-xl font-bold transition-all active:scale-95 shadow-lg shadow-[#B620C4]/20"
              >
                Profile
              </button>
            </div>
          </aside>

          {/* MIDDLE COLUMN: FEED */}
          <main className="w-full max-w-[500px] space-y-6">
            
            <div 
              className="bg-[#121212]/80 backdrop-blur-md rounded-2xl border border-gray-800 p-4 cursor-pointer hover:bg-[#1a1a1a] transition-all group"
              onClick={() => setIsPostModalOpen(true)}
            >
              <div className="flex gap-4">
                <img 
                  src={profile?.avatar_url || "https://wallpaperaccess.com/full/1128330.jpg"} 
                  className="w-10 h-10 rounded-full object-cover border border-white/10" 
                  alt="My Profile" 
                />
                <div className="flex-1 bg-black/40 border border-white/5 rounded-full px-4 py-2 flex items-center">
                <span className="text-sm text-gray-500">What's on your mind, {profile?.first_name || userDisplayName}?</span>
              </div>
              </div>
              <div className="flex justify-between mt-4 pt-3 border-t border-white/5">
                <div className="flex gap-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-gray-500 group-hover:text-white transition-colors">
                    <ImageIcon size={16} className="text-[#B620C4]" /> Photo
                  </div>
                  <div className="flex items-center gap-2 text-xs font-bold text-gray-500 group-hover:text-white transition-colors">
                    <Smile size={16} className="text-yellow-500" /> Emoji
                  </div>
                </div>
              </div>
            </div>

            {/* DYNAMIC FEED */}
            {posts.map((post, index) => {
              const firstName = post.profiles?.first_name || "";
              const lastName = post.profiles?.last_name || "";
              const fullName = (firstName || lastName) ? `${firstName} ${lastName}` : "Anonymous";
              const username = post.profiles?.account_tag ? `@${post.profiles.account_tag}` : "";
              
              // NEW: Get the author's avatar
              const authorAvatar = post.profiles?.avatar_url || "https://wallpaperaccess.com/full/1128330.jpg";

              return (
                <PostCard 
                  key={post.post_id || index}
                  post_id={post.post_id}
                  author={fullName} 
                  username={username}
                  pfp={authorAvatar} // Ensure your PostCard component accepts a 'pfp' prop
                  timestamp={new Date(post.created_at).toLocaleDateString()}
                  caption={post.caption} 
                  image={post.image_url}
                  likes={post.likes_count || 0}
                  comments={post.comments_count || 0}
                  onOpenComments={() => handleOpenComments(fullName, post)}
                />
              );
            })}
          </main>

          {/* RIGHT COLUMN: SIDEBAR */}
          <aside className="hidden xl:block w-[300px] shrink-0">
            <div className="sticky top-24 space-y-6">
              <div className="bg-[#121212]/80 backdrop-blur-md rounded-2xl border border-gray-800 p-5">
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4 text-gray-400">Friend Request</h4>
                <div className="flex items-center gap-3">
                  <img src="https://i.pravatar.cc/150?u=egbon" className="w-10 h-10 rounded-full object-cover border border-gray-800" alt="" />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-xs text-white truncate">Egbon Emmanuel</h4>
                    <p className="text-gray-500 text-[10px] truncate">@egbontech</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-[#121212]/80 backdrop-blur-md rounded-2xl border border-gray-800 p-5">
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4 text-gray-400">Suggestions</h4>
                <div className="space-y-4">
                    <SuggestionItem name="John Doe" handle="@john" />
                    <SuggestionItem name="Bernard Yeap" handle="@BERNARD_YPC" />
                </div>
              </div>
            </div>
          </aside>
        </div>

        <CommentDrawer 
          isOpen={isCommentsOpen} 
          onClose={() => setIsCommentsOpen(false)} 
          post_id={selectedPost?.post_id}
          postAuthor={selectedAuthor} 
        />
      </div>
    </div>
  );
}

function SuggestionItem({ name, handle }: any) {
  return (
    <div className="flex items-center justify-between group cursor-pointer">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-gray-800 border border-gray-800 overflow-hidden group-hover:border-[#B620C4]/50 transition-colors">
           <img src={`https://i.pravatar.cc/150?u=${name}`} alt="" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-bold text-white truncate">{name}</p>
          <p className="text-[10px] text-gray-500 truncate uppercase tracking-tighter">{handle}</p>
        </div>
      </div>
      <button className="text-[10px] font-bold text-[#B620C4] hover:text-white transition-colors uppercase">Add</button>
    </div>
  );
}