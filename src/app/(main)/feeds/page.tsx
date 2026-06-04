'use client'
import React, { useState, useEffect } from 'react';
import Navbar from "@/components/ui/(SocialApp)/Navbar";
import Comment from "@/components/ui/(SocialApp)/Comment";
import CreatePostModal from "@/components/ui/(SocialApp)/CreatePost";
import { useRouter } from 'next/navigation';
import PostCard from "@/components/ui/(SocialApp)/FeedPost";
import { createPost } from './actions'; 
import { createClient } from '../../../../utils/supabase/client'; 
import { formatDistanceToNowStrict } from 'date-fns';
import { useToast } from '../../../components/ui/(SocialApp)/ToastContext';
import { analyzeComment } from '@/components/ui/(SocialApp)/utils/toxicity';

import { 
  Heart, MoreHorizontal, MessageCircle, Bookmark, Image as ImageIcon, Smile, AlertCircle, Sparkles
} from 'lucide-react';

export default function DashboardPage() {
  // const pfp = "https://wallpaperaccess.com/full/1128330.jpg";
  const supabase = createClient();
  const router = useRouter(); // 2. INITIALIZE THIS
   const triggerToast = useToast();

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

  const [incomingRequests, setIncomingRequests] = useState<any[]>([]);
  const [friendsCount, setFriendsCount] = useState(0);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [myPostCount, setMyPostCount] = useState(0);
  const [deletePostId, setDeletePostId] = useState<string | null>(null);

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
        fetchFriendRequests(session.user.id);
        fetchSuggestions(session.user.id);
      }
    };
    
    checkInitialSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session) {
        setUser(session.user);
        fetchProfile(session.user.id); // Fetch profile data here
        fetchFriendRequests(session.user.id);
        fetchFriendsCount(session.user.id);
        fetchSuggestions(session.user.id);
        fetchMyPostCount(session.user.id);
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
  
  // --- COUNT USER NUMBER OF POST ---
  const fetchMyPostCount = async (userId: string) => {
    const { count, error } = await supabase
      .from('posts')
      .select('*', { count: 'exact', head: true })
      .eq('author_id', userId); // Filters only for YOUR posts

    if (!error) setMyPostCount(count || 0);
  };

  // ---FUNCTION FOR SUGGESTED CONTACTS (NOT FRIEND)--- 
  const fetchSuggestions = async (userId: string) => {
      try {
        // 1. Get everyone you are already connected to (friends or pending)
        const { data: friendships } = await supabase
          .from('friendships')
          .select('sender_id, receiver_id')
          .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`);

        const connectedIds = friendships?.map(f => 
          f.sender_id === userId ? f.receiver_id : f.sender_id
        ) || [];

        connectedIds.push(userId); // Don't suggest yourself

        // 2. Fetch people NOT in that list
        const { data: recommended, error } = await supabase
          .from('profiles')
          .select('id, first_name, last_name, account_tag, avatar_url')
          .not('id', 'in', `(${connectedIds.join(',')})`)
          .limit(5);

        if (!error) setSuggestions(recommended || []);
      } catch (err) {
        console.error("Suggestions Error:", err);
      }
    };

    const handleSendRequest = async (targetId: string) => {
    try {
      const { error } = await supabase
        .from('friendships')
        .insert({
          sender_id: user.id,
          receiver_id: targetId,
          status: 'pending'
        });

      if (error) throw error;
      
      // Remove from local list so they disappear after clicking "Add"
      setSuggestions(prev => prev.filter(s => s.id !== targetId));
    } catch (err) {
      console.error("Error sending request:", err);
    }
  };

  // NEW: Fetch real friend count logic
  const fetchFriendsCount = async (userId: string) => {
    const { count, error } = await supabase
      .from('friendships')
      .select('*', { count: 'exact', head: true })
      .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
      .eq('status', 'accepted');

    if (!error) setFriendsCount(count || 0);
  };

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
  // 1. Ensure we have the current user ID
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  try {
    // 2. Get list of accepted friends
    const { data: friendships } = await supabase
      .from('friendships')
      .select('sender_id, receiver_id')
      .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
      .eq('status', 'accepted');

    // 3. Extract friend IDs into a simple array
    const friendIds = friendships?.map(f => 
      f.sender_id === user.id ? f.receiver_id : f.sender_id
    ) || [];
    
    // 4. Create a list of "Allowed IDs" (Friends + Myself)
    const allowedIds = [...friendIds, user.id];

    // 5. Fetch ONLY posts from these people
    const { data, error } = await supabase
      .from('posts')
      .select(`
        *,
        profiles:author_id (
          first_name,
          last_name,
          account_tag,
          avatar_url
        ),
        comments:comments(count)
      `)
      .in('author_id', allowedIds) // This filters the database results!
      .order('created_at', { ascending: false });

    if (error) throw error;

    const formattedPosts = data.map(post => ({
      ...post,
      comments_count: post.comments?.[0]?.count || 0
    }));

    setPosts(formattedPosts);
    
  } catch (error: any) {
    console.error("Supabase Fetch Error:", error.message);
  } finally {
    setLoading(false);
  }
};

  // --- HANDLE DELETE POST ----
  const handleDeletePost = async () => {
    if (!deletePostId) return;
    const { error } = await supabase.from('posts').delete().eq('post_id', deletePostId);
    if (error) {
      triggerToast("Error deleting post.", "error");
    } else {
      setPosts(prev => prev.filter(p => p.post_id !== deletePostId));
      setDeletePostId(null);
      triggerToast("Post deleted.", "success");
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

  const fetchFriendRequests = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('friendships')
      .select(`
        id,
        status,
        sender_id,
        profiles:sender_id (
          first_name,
          last_name,
          account_tag,
          avatar_url
        )
      `)
      .eq('receiver_id', userId)
      .eq('status', 'pending');

    if (error) throw error;
    setIncomingRequests(data || []);
  } catch (error) {
    console.error("Error fetching friend requests:", error);
  }
};

const handleAcceptFriend = async (requestId: string) => {
  try {
    const { error } = await supabase
      .from('friendships')
      .update({ status: 'accepted' })
      .eq('id', requestId);

    if (error) throw error;
    
    // Remove from local UI state immediately
    setIncomingRequests(prev => prev.filter(req => req.id !== requestId));
  } catch (error) {
    console.error("Error accepting friend:", error);
  }
};

const handleDeclineFriend = async (requestId: string) => {
  try {
    const { error } = await supabase
      .from('friendships')
      .delete() // This removes the row entirely
      .eq('id', requestId);

    if (error) throw error;
    
    // Immediately remove it from the local UI state so the user sees it disappear
    setIncomingRequests(prev => prev.filter(req => req.id !== requestId));
  } catch (error) {
    console.error("Error declining friend request:", error);
  }
};

const formatTimestamp = (dateString: any) => {
  // 1. If it's totally missing, don't even try to parse
  if (!dateString) return 'Just now';

  try {
    // 2. Clean the string (sometimes Supabase strings have extra spaces)
    const cleanDateString = String(dateString).trim();
    const date = new Date(cleanDateString);

    // 3. The specific fix for the RangeError
    if (isNaN(date.getTime())) {
      return 'Just now'; 
    }

    // 4. Format to '22h', '1m', etc.
    const distance = formatDistanceToNowStrict(date);
    
    return distance
      .replace(' seconds', 's').replace(' second', 's')
      .replace(' minutes', 'm').replace(' minute', 'm')
      .replace(' hours', 'h').replace(' hour', 'h')
      .replace(' days', 'd').replace(' day', 'd')
      .replace(' weeks', 'wk').replace(' week', 'wk')
      .replace(' months', 'mo').replace(' month', 'mo')
      .replace(' years', 'y').replace(' year', 'y');

  } catch (err) {
    return 'Just now';
  }
};

  // Helper for dynamic user info
  const userDisplayName = profile?.first_name 
  ? `${profile.first_name} ${profile.last_name || ''}` 
  : (user?.user_metadata?.full_name || user?.email?.split('@')[0] || "User");

const userPfp = profile?.avatar_url || user?.user_metadata?.avatar_url || "https://wallpaperaccess.com/full/1128330.jpg";

  return (
    // <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-[#B620C4]/50 relative overflow-x-hidden">
    <div className="min-h-screen bg-[#000000] text-white font-sans relative overflow-x-hidden">
      {/* //#0F1020 */}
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
        firstName={profile?.first_name || "Kind"} // <--- ADD THIS
        lastName={profile?.last_name || "User"}   // <--- ADD THIS
        addEmoji={addEmoji}
        showEmojiPicker={showEmojiPicker}
        setShowEmojiPicker={setShowEmojiPicker}
      />

      {/* --- AMBIENT BACKGROUND ORBS --- */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-40%] left-[-10%] w-[700px] h-[700px] bg-[#B620C4] opacity-[0.5] blur-[120px] rounded-full" />
        <div className="absolute bottom-[-40%] right-[-10%] w-[1000px] h-[500px] bg-purple-900 opacity-[0.5] blur-[100px] rounded-full" />
      </div>

      <div className="relative z-10">
        <Navbar/>

        <div className="max-w-[1400px] mx-auto pt-24 pb-10 px-4 flex flex-row justify-center gap-8">
          
          {/* LEFT COLUMN: USER PROFILE */}
        <aside className="hidden lg:block w-[280px] shrink-0">
          <div className="sticky top-24 bg-[#1a1a1a] backdrop-blur-md rounded-2xl border border-gray-600 p-6 text-center shadow-2xl space-y-4">
            
            <div className="text-center">
              {/* SECTION TITLE - Matches your other pages */}
              <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-white mb-4">
                User Profile
              </h4>

              {/* PULSING PROFILE SECTION */}
              <div className="relative w-20 h-20 mx-auto mb-4">
                {/* Outer Glow Effect */}
                <div className="absolute inset-0 rounded-full bg-[#B620C4] opacity-20 blur-md animate-pulse" />
                
                {/* Profile Image */}
                <img 
                  src={profile?.avatar_url || "https://wallpaperaccess.com/full/1128330.jpg"} 
                  className="relative w-full h-full rounded-full object-cover border-2 border-[#B620C4] p-1 bg-[#121212]" 
                  alt="Profile" 
                />
                
                {/* Level Badge Overlay */}
                <div className="absolute -bottom-1 -right-1 bg-[#B620C4] p-1 rounded-full border-2 border-[#121212] z-10">
                  <Sparkles size={12} className="text-white" />
                </div>
              </div>

              {/* USER IDENTITY */}
              <h3 className="font-bold text-lg leading-tight text-white">
                {profile?.first_name || profile?.last_name 
                  ? `${profile.first_name || ''} ${profile.last_name || ''}`.trim() 
                  : userDisplayName}
              </h3>
              <p className="text-gray-400 text-[11px] mt-1 font-medium tracking-wide">
                @{profile?.account_tag || 'user'}
              </p>
            </div>

            {/* DYNAMIC STATS */}
            <div className="flex justify-around py-4 border-y border-white/5 mt-4">
              <div className="text-center">
                <p className="font-bold text-white text-sm">{friendsCount}</p>
                <p className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">Friends</p>
              </div>

              {/* CLICKABLE POSTS STAT */}
              <div 
              className="text-center cursor-pointer hover:opacity-70 transition-all"
              onClick={() => router.push('/profile#my-posts')}
            >
              <p className="font-bold text-white text-sm">{myPostCount}</p>
              <p className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">My Posts</p>
            </div>
            </div>
            {/* DYNAMIC BIO / CAPTION - Styled as a nice quote */}
            <div className="px-2">
              <p className="text-gray-400 text-[12px] italic leading-relaxed">
                "{profile?.bio || "Spread Kindness everywhere! ✨"}"
              </p>
            </div>

            {/* PROFILE BUTTON - High contrast to stand out on the Feed */}
            <button 
              onClick={() => router.push('/profile')} 
              className="w-full py-2.5 bg-[#B620C4] hover:bg-[#8e1a99] text-white rounded-xl font-black text-[11px] uppercase tracking-widest transition-all active:scale-95 shadow-lg shadow-[#B620C4]/20"
            >
              View Profile
            </button>
          </div>
        </aside>

          {/* MIDDLE COLUMN: FEED */}
          <main className="w-full max-w-[650px] space-y-6">

            {/* --- PAGE TITLE --- */}
           <div className="flex justify-between items-end mb-2">
                <div>
                    <h1 className="text-2xl font-black">My Feed</h1>
                    <p className="text-gray-400 text-sm">Sharing kindness through stories</p>
                </div>
            </div>
            <div 
              className="bg-[#1A1A1A] backdrop-blur-md rounded-2xl border border-gray-600 p-4 cursor-pointer hover:bg-[#1e1e1e] transition-all group"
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
            <div className="space-y-6">
              {loading ? (
                /* 1. Show skeleton while fetching */
                <div className="w-full h-64 animate-pulse bg-zinc-900/50 rounded-2xl border border-gray-800" />
              ) : posts.length > 0 ? (
                /* 2. Show posts from the filtered 'posts' array */
                posts.map((post, index) => {
                  const firstName = post.profiles?.first_name || "";
                  const lastName = post.profiles?.last_name || "";
                  const fullName = (firstName || lastName) ? `${firstName} ${lastName}` : "Anonymous";
                  const username = post.profiles?.account_tag ? `@${post.profiles.account_tag}` : "";
                  const authorAvatar = post.profiles?.avatar_url || "https://wallpaperaccess.com/full/1128330.jpg";

                  return (
                    <PostCard 
                      key={post.post_id || index}
                      post_id={post.post_id}
                      author={fullName} 
                      username={username}
                      pfp={authorAvatar}
                      timestamp={post.created_at}
                      caption={post.caption} 
                      image={post.image_url}
                      likes={post.likes_count || 0}
                      comments={post.comments_count || 0}
                      onDelete={() => setDeletePostId(post.post_id)}
                      onOpenComments={() => handleOpenComments(fullName, post)}
                    />
                  );
                })
              ) : (
                /* 3. This will now show because posts.length is finally 0! */
                <div className="w-full py-16 px-6 flex flex-col items-center justify-center border-2 border-dashed border-gray-800 rounded-[2rem] bg-[#121212]/40 backdrop-blur-sm group hover:border-[#B620C4]/30 transition-all duration-500">
                  <div className="w-16 h-16 mb-6 rounded-2xl bg-[#204ec4]/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Sparkles className="text-[#ffffff] opacity-50" size={32} />
                  </div>
                  <h3 className="text-white font-black text-lg tracking-tight mb-2">No kindness stories yet</h3>
                  <p className="text-gray-500 text-xs text-center max-w-[280px] leading-relaxed font-medium">
                    Your feed is looking a bit quiet. Start the trend by sharing a moment of kindness!
                  </p>
                  <button 
                    onClick={() => setIsPostModalOpen(true)}
                    className="mt-8 px-6 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest text-white transition-all active:scale-95"
                  >
                    Create First Post
                  </button>
                </div>
              )}
            </div>
          </main>

          {/* RIGHT COLUMN: SIDEBAR */}
          <aside className="hidden xl:block w-[300px] shrink-0">
            <div className="sticky top-24 space-y-6">

             {/* DYNAMIC FRIEND REQUESTS SECTION */}
              <div className="bg-[#1a1a1a] backdrop-blur-md rounded-2xl border border-gray-700 p-5">
                <h4 className="text-xs font-bold text-gray-300 uppercase tracking-widest mb-4">
                  Friend Requests ({incomingRequests.length})
                </h4>
                
                {incomingRequests.length > 0 ? (
                  <div className="space-y-4">
                    {incomingRequests.map((request) => (
                      <div key={request.id} className="flex flex-col gap-3 border-b border-white/5 pb-3 last:border-0">
                        <div className="flex items-center gap-3">
                          <img 
                            src={request.profiles?.avatar_url || "https://i.pravatar.cc/150"} 
                            className="w-10 h-10 rounded-full object-cover border border-gray-800" 
                            alt="" 
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-xs text-white truncate">
                              {request.profiles?.first_name} {request.profiles?.last_name}
                            </h4>
                            <p className="text-gray-500 text-[10px] truncate">@{request.profiles?.account_tag}</p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button 
                            onClick={() => handleAcceptFriend(request.id)}
                            className="flex-1 py-1.5 bg-[#B620C4] text-[10px] font-bold rounded-lg hover:bg-[#8e1a99] transition-colors"
                          >
                            Confirm
                          </button>
                          <button 
                            onClick={() => handleDeclineFriend(request.id)} // <--- ADD THIS CALL
                            className="flex-1 py-1.5 bg-zinc-800 text-[10px] font-bold rounded-lg hover:bg-zinc-700 transition-colors"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-400 text-[10px] italic">No pending requests</p>
                )}
              </div>
              
              {/* --- FRIEND SUGGESTION --- */}
              <div className="bg-[#1a1a1a] backdrop-blur-md rounded-2xl border border-gray-600 p-5">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-xs font-bold text-gray-300 uppercase border-[#333333] tracking-widest">Suggestions</h4>
                  <button 
                    onClick={() => router.push('/friend')} // Link to your friends page
                    className="text-[10px] font-bold text-[#B620C4] hover:underline uppercase"
                  >
                    See All
                  </button>
                </div>

                <div className="space-y-4">
                  {suggestions.length > 0 ? (
                    suggestions.map((sug) => (
                      <SuggestionItem 
                        key={sug.id}
                        name={`${sug.first_name} ${sug.last_name}`} 
                        handle={`@${sug.account_tag}`}
                        pfp={sug.avatar_url}
                        onAdd={() => handleSendRequest(sug.id)}
                        onClick={() => router.push(`/profile/${sug.id}`)}
                      />
                    ))
                  ) : (
                    <p className="text-gray-600 text-[10px] italic">No new suggestions</p>
                  )}
                </div>
              </div>
            </div>
          </aside>
        </div>

        <Comment
          isOpen={isCommentsOpen} 
          onClose={() => setIsCommentsOpen(false)} 
          post_id={selectedPost?.post_id}
          postAuthor={selectedAuthor} 
        />
      </div>

      {deletePostId && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setDeletePostId(null)} />
          <div className="relative bg-[#1a1a1a] border border-white/10 p-6 rounded-2xl w-full max-w-[320px] text-center shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="w-12 h-12 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="text-red-500" size={24} />
            </div>
            <h3 className="text-white font-bold text-lg mb-2">Delete Post?</h3>
            <p className="text-zinc-400 text-sm mb-6 leading-relaxed">
              This action is permanent and cannot be undone.
            </p>
            <div className="flex flex-col gap-2">
              <button onClick={handleDeletePost} className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl transition-colors text-sm">
                Yes, Delete
              </button>
              <button onClick={() => setDeletePostId(null)} className="text-zinc-500 hover:text-white font-bold py-2 transition-colors text-sm">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SuggestionItem({ name, handle, pfp, onClick, onAdd }: any) {
  return (
    <div className="flex items-center justify-between group">
      <div className="flex items-center gap-3 cursor-pointer" onClick={onClick}>
        <div className="w-9 h-9 rounded-full bg-gray-800 border border-gray-800 overflow-hidden group-hover:border-[#B620C4]/50 transition-colors">
           <img src={pfp || `https://i.pravatar.cc/150?u=${name}`} alt="" className="w-full h-full object-cover" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-bold text-white truncate">{name}</p>
          <p className="text-[10px] text-gray-500 truncate front-bold tracking-widest">{handle}</p>
        </div>
      </div>
      <button 
        onClick={onAdd}
        className="text-[10px] font-bold text-[#B620C4] hover:text-white transition-colors uppercase"
      >
        Add
      </button>
    </div>
  );
}