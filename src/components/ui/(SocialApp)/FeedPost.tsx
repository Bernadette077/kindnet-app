import { useState, useEffect } from 'react';
import { createClient } from '../../../../utils/supabase/client';
import ReportModal from '@/components/ui/(SocialApp)/ReportModal';
import { Heart, MessageCircle, Bookmark, Share2, MoreHorizontal, Image as ImageIcon, X, Sparkles, Loader2, Shield } from 'lucide-react';
import { formatDistanceToNowStrict } from 'date-fns';
import { useToast } from '../../../components/ui/(SocialApp)/ToastContext';
import SparkModal from './SparkModal';
import ShieldModal from './ShieldModal';

interface PostCardProps {
  post_id: string;
  author: string;
  username: string;
  timestamp: string;
  caption: string;
  pfp?: string;     
  image?: string;
  likes: number;
  comments: number;
  onOpenComments: () => void;
  onDelete: () => void;
}

interface ShieldProfile {
  profiles: {
    account_tag: string;
  } | null;
}

export default function FeedPost({
  post_id,
  author,
  username,
  timestamp,
  pfp,
  caption,
  image,
  likes,
  comments,
  onOpenComments,
  onDelete
}: PostCardProps) {
  const supabase = createClient();
  const [localLikes, setLocalLikes] = useState(likes);
  const [isLiked, setIsLiked] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  const [isEditing, setIsEditing] = useState(false);
  const [editedCaption, setEditedCaption] = useState(caption);
  const [isSaving, setIsSaving] = useState(false);
  const [newImageFile, setNewImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(image || null);

  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);
  const [authorId, setAuthorId] = useState<string | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportModal, setReportModal] = useState<{isOpen: boolean, commentId: string | null}>({isOpen: false, commentId: null});
  const triggerToast = useToast();
  const [isSparkModalOpen, setIsSparkModalOpen] = useState(false);
  const [isSparked, setIsSparked] = useState(false); // Check status on load
  const [userKP, setUserKP] = useState<number>(0); // New state for KP balance
  const [sparkerName, setSparkerName] = useState<string | null>(null);  
  const [sparkNote, setSparkNote] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState("");
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [previewLikers, setPreviewLikers] = useState<any[]>([]);
  const [isLikesModalOpen, setIsLikesModalOpen] = useState(false);
  const [fullLikersList, setFullLikersList] = useState<any[]>([]);
  const [isLoadingLikers, setIsLoadingLikers] = useState(false);
  const [isShieldModalOpen, setIsShieldModalOpen] = useState(false);
  const [isShieldActive, setIsShieldActive] = useState(false);
  const [protectorName, setProtectorName] = useState<string | null>(null);
  const [isCommentsEnabled, setIsCommentsEnabled] = useState(true);

 // 1. Format the time (e.g., "5m", "2h")
  const timeAgo = formatDistanceToNowStrict(new Date(timestamp), { addSuffix: false })
    .replace(' seconds', 's')
    .replace(' minutes', 'm')
    .replace(' hours', 'h')
    .replace(' days', 'd')
    .replace(' weeks', 'w')
    .replace(' months', 'mo')
    .replace(' years', 'y');

     // 2. Add this inside your PostCard component
    useEffect(() => {
      const checkPrivacyAndFetchData = async () => {
        console.log("DEBUG: Checking post_id:", post_id);
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) return;
        
        const viewer = session.user; // Use the user object from the local session
        setCurrentUserId(viewer.id);

        // Fetch user KP balance from your 'kindness' table
        const { data: kindnessData } = await supabase
          .from('kindness')
          .select('total_kp')
          .eq('id', viewer.id)
          .maybeSingle();

        if (kindnessData) setUserKP(kindnessData.total_kp || 0);

        // A. PRIVACY CHECK: Fetch author_id and check friendship
        const { data: postData } = await supabase
          .from('posts')
          .select('author_id, comments_enabled')
          .eq('post_id', post_id)
          .single();

        if (postData) {
          const ownerId = postData.author_id;
          setAuthorId(ownerId);

          setIsCommentsEnabled(postData.comments_enabled);

          if (viewer.id === ownerId) {
            setIsAuthorized(true); // Owner can always see their own post
          } else {
            const { data: friendship } = await supabase
              .from('friendships')
              .select('status')
              .or(`and(sender_id.eq.${viewer.id},receiver_id.eq.${ownerId}),and(sender_id.eq.${ownerId},receiver_id.eq.${viewer.id})`)
              .eq('status', 'accepted')
              .maybeSingle();

            setIsAuthorized(!!friendship); // true if accepted, false otherwise
          }
        }

        // B. LIKE DATA: Only fetch if we are likely authorized or still checking
        // TOTAL likes count
        const { data: recentLikes, count } = await supabase
          .from('likes')
          .select('user_id, profiles:user_id(account_tag, avatar_url)', { count: 'exact' })
          .eq('post_id', post_id)
          .limit(3);
        
        setLocalLikes(count || 0);
        setPreviewLikers(recentLikes || []);

        // Check if current viewer liked it
        const { data: likeRecord } = await supabase
          .from('likes')
          .select('id')
          .eq('post_id', post_id)
          .eq('user_id', viewer.id)
          .maybeSingle();
        
        if (likeRecord) setIsLiked(true);
      };

      checkPrivacyAndFetchData();
    }, [post_id]);

    // 1. Updated useEffect to check spark status
    useEffect(() => {
      const checkSparkStatus = async () => {
        // STEP 1: Ask for an array of active sparks, max 1, sorted newest first
        const { data: sparkDataArray, error: sparkError } = await supabase
          .from('sparks')
          .select('id, user_id, expires_at, spark_note')
          .eq('post_id', post_id)
          .gt('expires_at', new Date().toISOString())
          .order('created_at', { ascending: false }) 
          .limit(1); // ✨ REMOVED .maybeSingle() to prevent the empty object crash!
          
        if (sparkError) {
          console.error("Error fetching spark:", sparkError.message || sparkError);
          return; 
        }

        // STEP 2: Check if our array has at least one spark inside it
        if (sparkDataArray && sparkDataArray.length > 0) {
          const activeSpark = sparkDataArray[0]; // Grab the newest spark from the array
          
          setIsSparked(true); 
          setSparkNote(activeSpark.spark_note || ""); // ✨ Save the note to state! 
          setExpiresAt(activeSpark.expires_at);
          
          // Now safely fetch the name of the person who sparked it
          const { data: profileData } = await supabase
            .from('profiles')
            .select('account_tag')
            .eq('id', activeSpark.user_id)
            .maybeSingle(); // This is safe here because id is a strict Primary Key
            
          if (profileData && profileData.account_tag) {
            setSparkerName(profileData.account_tag);
          } else {
            setSparkerName("a Curator"); 
          }
        } else {
         // Reset states if no active spark found
          setIsSparked(false);
          setSparkNote("");
          setSparkerName(null);
          setExpiresAt(null);
        }
      };

      checkSparkStatus();
    }, [post_id, supabase]);// Only dependency needed

       useEffect(() => {
      if (!isSparked || !expiresAt) return; // 'expiresAt' comes from your spark data

      const timer = setInterval(() => {
        const now = new Date().getTime();
        const expiry = new Date(expiresAt).getTime();
        const diff = expiry - now;

        if (diff <= 0) {
          clearInterval(timer);
          setTimeLeft("Expired");
          setIsSparked(false); // UI will auto-hide
        } else {
          const hours = Math.floor(diff / (1000 * 60 * 60));
          const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
          setTimeLeft(`${hours}h ${mins}m left`);
        }
      }, 1000); // Updates every second

      return () => clearInterval(timer);
    }, [isSparked, expiresAt]);

     useEffect(() => {
    const checkShieldStatus = async () => {
      const { data } = await supabase
        .from('digital_shields')
        .select('protector_id, profiles(account_tag)')
        .eq('post_id', post_id)
        .maybeSingle();

      if (data) {
        setIsShieldActive(true);
        setProtectorName((data.profiles as any)?.account_tag || "Someone");
      }
    };
    checkShieldStatus();
  }, [post_id, isShieldModalOpen]);

    // 2. Updated handleSpark function with real logic
    const SPARK_COST = 0;

    const handleSpark = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          triggerToast("Please log in to Spark posts!", "error");
          return;
        }

        // 1. Fetch user tag
        const { data: myProfile } = await supabase
          .from('profiles')
          .select('account_tag')
          .eq('id', user.id)
          .maybeSingle();

        const myAccountTag = myProfile?.account_tag || 'a Curator';

        // 2. Deduct KP
        const { error: rpcError } = await supabase.rpc('deduct_user_kp', {
          u_id: user.id,
          amount: SPARK_COST
        });
        if (rpcError) throw new Error(rpcError.message || "Insufficient KP balance.");

        // 3. Insert into Sparks
        const { error: sparkError } = await supabase.from('sparks').insert({
          post_id: post_id,
          user_id: user.id,
          expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          points_spent: SPARK_COST 
        });
        if (sparkError) throw sparkError;

        // 4. Update Mission Progress
        const { error: missionError } = await supabase.rpc('increment_mission_progress', { 
        u_id: user.id, 
        m_key: 'super_spark' 
      });

      if (missionError) {
        console.error("Mission update failed:", missionError);
      }

        // 5. SUCCESS: Update UI ONCE
        setIsSparked(true);
        setSparkerName(myAccountTag);
        setIsSparkModalOpen(false);
        triggerToast("✨ Post Sparked! Mission progress updated.", "success");

      } catch (err: any) {
        console.error("Sparking failed:", err);
        triggerToast(err.message || "Failed to Spark post.", "error");
        setIsSparkModalOpen(false);
      }
    };

    // 4. Add to your menu (inside the "Visitor View" block)
    {!isSparked && authorId !== currentUserId && (
      <button 
        className="w-full text-left px-4 py-2 text-xs text-yellow-400 hover:bg-yellow-500/10 transition-colors"
        onClick={() => { setIsSparkModalOpen(true); setShowMenu(false); }}
      >
        Spark Post
      </button>
    )}

    {!isShieldActive && authorId !== currentUserId && (
      <button 
        className="w-full text-left px-4 py-2 text-xs text-blue-400 hover:bg-blue-500/10 transition-colors"
        onClick={() => { setIsShieldModalOpen(true); setShowMenu(false); }}
      >
        Activate Digital Shield
      </button>
    )}

    //SHIELD LOGIC

    const SHIELD_COST = 5;

    const handleActivateShield = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          triggerToast("Please log in to protect posts!", "error");
          return;
        }

        // 1. Deduct KP balance
        const { error: rpcError } = await supabase.rpc('deduct_user_kp', {
          u_id: user.id,
          amount: SHIELD_COST
        });
        if (rpcError) throw new Error(rpcError.message || "Insufficient KP balance.");

        // 2. Insert the shield record
        const { error: shieldError } = await supabase.from('digital_shields').insert({
          post_id: post_id,
          protector_id: user.id
        });
        if (shieldError) throw shieldError;

        // 3. Update UI state
        setIsShieldActive(true);
        // Fetch user tag for the UI banner
        const { data: profile } = await supabase.from('profiles').select('account_tag').eq('id', user.id).single();
        setProtectorName(profile?.account_tag || "You");
        
        setIsShieldModalOpen(false);
        triggerToast("🛡️ Digital Shield activated! Post protected.", "success");

      } catch (err: any) {
        console.error("Shielding failed:", err);
        triggerToast(err.message || "Failed to activate shield.", "error");
        setIsShieldModalOpen(false);
      }
    };

    const handleLike = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return alert("Please log in!");

    if (isLiked) {
      // --- 1. UNLIKE LOGIC ---
      const { error } = await supabase
        .from('likes')
        .delete()
        .eq('post_id', post_id)
        .eq('user_id', user.id);

      if (!error) {
        setLocalLikes(prev => Math.max(0, prev - 1));
        setIsLiked(false);

        if (authorId !== user.id) {
          await supabase.rpc('increment_mission_progress', { 
              u_id: user.id, 
              m_key: 'daily_likes', 
              t_goal: -1, // Use -1 to subtract progress
              target_post_id: post_id 
          });
        }

        await supabase
          .from('notifications')
          .delete()
          .eq('user_id', authorId)
          .eq('sender_id', user.id)
          .eq('target_id', post_id)
          .eq('type', 'like');
      }
    } else {
      // --- 2. LIKE LOGIC ---
      const { error } = await supabase
        .from('likes')
        .insert({ post_id, user_id: user.id });

      if (!error) {
        setLocalLikes(prev => prev + 1);
        setIsLiked(true);

        // --- 3. MISSION PROGRESS (New Smart Logic) ---
        if (authorId !== user.id) {
          const today = new Date().toISOString().split('T')[0];
          
          // A. Get old progress
          const { data: oldData } = await supabase
            .from('mission_progress')
            .select('current_progress')
            .eq('user_id', user.id)
            .eq('mission_key', 'daily_likes')
            .eq('day_date', today)
            .single();
          const oldProgress = oldData?.current_progress || 0;

          // B. Increment
          const { error: rpcError } = await supabase.rpc('increment_mission_progress', { 
            u_id: user.id, 
            m_key: 'daily_likes', 
            t_goal: 3,
            target_post_id: post_id 
          });

          // C. Get new progress and Toast
          if (!rpcError) {
            const { data: newData } = await supabase
              .from('mission_progress')
              .select('current_progress')
              .eq('user_id', user.id)
              .eq('mission_key', 'daily_likes')
              .eq('day_date', today)
              .single();
            
            const newProgress = newData?.current_progress || oldProgress;
            if (newProgress > oldProgress) {
              triggerToast(newProgress >= 3 
                ? "Mission Completed! 3 Likes done." 
                : `3 Likes: Progress ${newProgress}/3`, "mission");
            }
          }
        }

        // --- 4. NOTIFICATION LOGIC ---
        if (authorId && authorId !== user.id) {
        // 1. DELETE any previous notification for this specific like
        await supabase
          .from('notifications')
          .delete()
          .eq('user_id', authorId)
          .eq('sender_id', user.id)
          .eq('target_id', post_id)
          .eq('type', 'like');

        // 2. INSERT the new, fresh notification
        await supabase.from('notifications').insert({
          user_id: authorId,
          sender_id: user.id,
          type: 'like',
          message: 'liked your post.',
          target_id: post_id,
          metadata: { thumb: imagePreview }
        });
      }

        // --- 5. SPARK LIKE LOGIC (Kept as is) ---
        // 5. COMBINED SPARK LIKE LOGIC
        const { data: spark } = await supabase
          .from('sparks')
          .select('id, user_id')
          .eq('post_id', post_id)
          .gt('expires_at', 'now()')
          .maybeSingle();

        if (spark) {
          const currentAuthorId = authorId;
          const isSelfLike = (user.id === currentAuthorId || user.id === spark.user_id);

          if (!isSelfLike && currentAuthorId) {
            
            // CHECK: Has this user ALREADY been rewarded for this specific Spark?
            const { count: previousRewardCount } = await supabase
              .from('spark_log')
              .select('id', { count: 'exact', head: true })
              .eq('spark_id', spark.id)
              .eq('recipient_id', user.id)
              .eq('reward_type', 'spark_like_reward');

            // ONLY give points if the count is 0
            if ((previousRewardCount || 0) === 0) {
              const { data: rpcResult, error: rpcError } = await supabase.rpc('reward_spark_like', {
                p_user_id: user.id,
                p_spark_id: spark.id,
                p_post_id: post_id
              });

              if (rpcError) {
                console.error("RPC Error:", rpcError);
              } else if (rpcResult && rpcResult.length > 0) {
                const { success, message } = rpcResult[0];

                if (success) {
                  // Reward granted!
                  setUserKP(prev => prev + 2);
                  triggerToast("✨ You earned 2KP for liking this Spark post!", "success");
                } else if (message === 'Already claimed') {
                  // This is the "else" message for when they hit the limit
                  triggerToast("You've already claimed the reward for this Spark! 🌟", "warning");
                }
              }

            // B. REWARD THE AUTHOR (Existing Milestone Logic)
            const { count: authorBonusCount } = await supabase
              .from('spark_log')
              .select('id', { count: 'exact', head: true })
              .eq('spark_id', spark.id)
              .eq('reward_type', 'liker_check');

            if ((authorBonusCount || 0) < 5) {
              await supabase.from('spark_log').insert({
                spark_id: spark.id, 
                target_id: post_id, 
                recipient_id: user.id,
                reward_type: 'liker_check', 
                amount_granted: 0
              });
              
              const { data: authorProfile } = await supabase
                .from('profiles')
                .select('account_tag')
                .eq('id', currentAuthorId)
                .maybeSingle();
                
              // triggerToast(`✨ Your like helped @${authorProfile?.account_tag || "the author"} earn a kindness point!`, "success");
            // } else {
            //   triggerToast("Daily KP cap reached for this post! 🌟", "warning"); 
            }
          }
        }
      }
    }
  }
  };

  const handleSaveEdit = async () => {
    // 1. Compare values
    const hasCaptionChanged = editedCaption.trim() !== caption.trim();
    const hasImageChanged = newImageFile !== null;

    console.log("Edit Check:", { hasCaptionChanged, hasImageChanged });

    if (!hasCaptionChanged && !hasImageChanged) {
      triggerToast("No changes detected to be saved.", "warning");
      setIsEditing(false);
      return;
    }
    
    setIsSaving(true);
    let finalImageUrl = image;

    try {
      if (newImageFile) {
        const fileExt = newImageFile.name.split('.').pop();
        const fileName = `${Date.now()}.${fileExt}`;
        const filePath = `post-images/${fileName}`;
        const { error: uploadError } = await supabase.storage.from('posts').upload(filePath, newImageFile);
        if (uploadError) throw uploadError;
        
        const { data: urlData } = supabase.storage.from('posts').getPublicUrl(filePath);
        finalImageUrl = urlData.publicUrl;
      }

      const { error } = await supabase
        .from('posts')
        .update({ 
            caption: editedCaption,
            image_url: finalImageUrl 
        })
        .eq('post_id', post_id);

      if (error) throw error;

      // Update local state
      setImagePreview(finalImageUrl || null);
      setEditedCaption(editedCaption);
      setIsEditing(false);
      setNewImageFile(null);

      // Success Toast
      triggerToast("Post updated successfully!", "success");
      
    } catch (err) {
      console.error("Save Error:", err);
      triggerToast("Failed to update post. Please try again.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  // If privacy check is still loading, show a skeleton
  if (isAuthorized === null) {
    return <div className="mb-6 h-64 animate-pulse bg-zinc-900/50 rounded-2xl border border-gray-800" />;
  }

  // If they are not friends, return null so the post is hidden completely
  if (isAuthorized === false) {
    return null;
  }
  
  const handleReportSubmit = async (reason: string, details: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase.from('reports').insert({
      comment_id: post_id, // Ensure this maps to the reported target
      reporter_id: user.id,
      report_reason: reason,
      report_details: details
    });

    if (error) {
      alert("Error submitting report");
    } else {
      alert("Report sent! We've hidden this content from your view.");
      // Add logic here to hide this post/comment from local state
    }
  };

  const handleOpenLikesModal = async () => {
    setIsLikesModalOpen(true);
    setIsLoadingLikers(true);
    
    // Fetch all users who liked this specific post
    const { data } = await supabase
      .from('likes')
      .select('profiles:user_id(id, account_tag, first_name, last_name, avatar_url)')
      .eq('post_id', post_id);
      
    // Extract the profile objects from the response
    if (data) {
      const likers = data.map((item: any) => item.profiles).filter(Boolean);
      setFullLikersList(likers);
    }
    setIsLoadingLikers(false);
  };

  return (
    <div className={`backdrop-blur-md rounded-2xl overflow-hidden transition-all duration-500 relative mb-6 border ${
      isSparked 
        ? 'bg-[#1a0a1c]/90 border-[#B620C4] shadow-[0_0_20px_rgba(182,32,196,0.15)]' 
        : isShieldActive 
          ? 'bg-[#0a131a]/90 border-[#3b82f6] shadow-[0_0_20px_rgba(59,130,246,0.2)]'
          : 'bg-[#1a1a1a]/80 border-gray-600 shadow-xl hover:border-gray-700'
    }`}>
      
      {isSparked && (
        <div className="bg-gradient-to-r from-[#B620C4]/20 to-transparent px-4 py-2 border-b border-[#B620C4]/20 flex items-center gap-2">
          <Sparkles size={14} className="text-[#B620C4]" />
          <span className="text-[11px] font-bold text-[#B620C4] uppercase tracking-wider">
            Sparked by @{sparkerName}
            {timeLeft && <span className="ml-2 opacity-70">• {timeLeft}</span>}
          </span>
        </div>
      )}

      {/* SHIELD BANNER (Priority 2) */}
      {isShieldActive && (
        <div className="bg-gradient-to-r from-[#3b82f6]/20 to-transparent px-4 py-2 border-b border-[#3b82f6]/20 flex items-center gap-2">
          <Shield size={14} className="text-[#3b82f6]" />
          <span className="text-[11px] font-bold text-[#3b82f6] uppercase tracking-wider">
            Shield Active • Protected by @{protectorName}
          </span>
        </div>
      )}
      

      {/* ✨ INTEGRATED CURATOR NOTE ✨ */}
            {/* {isSparked && sparkNote && (
              <div className="p-3 bg-[#B620C4]/5 border border-[#B620C4]/20 rounded-xl">
                <div className="flex items-center gap-2 mb-1">
                  <Sparkles size={12} className="text-[#B620C4]" />
                  <span className="text-[10px] font-bold text-[#B620C4] uppercase tracking-wider">
                    Curator's Note
                  </span>
                </div>
                <p className="text-xs text-gray-300 italic">
                  "{sparkNote}"
                </p>
              </div>
            )} */}

      {/* HEADER SECTION */}
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#B620C4] border border-[#B620C4]/30 overflow-hidden">
            {/* UPDATED: Uses the pfp prop with a fallback */}
            <img 
              src={pfp || "https://wallpaperaccess.com/full/1128330.jpg"} 
              alt={author} 
              className="w-full h-full object-cover" 
            />
          </div>
          <div className="flex flex-col">
            <h4 className="font-bold text-sm text-white leading-tight">{author}</h4>
           <div className="flex items-center gap-2 mt-0.5">
              <span className="text-gray-400 text-xs font-medium">{username}</span>
              <span className="text-gray-400 text-[10px]">•</span>
              <span className="text-gray-400 text-[10px]">{timeAgo} ago</span>
            </div>
          </div>
        </div>

        <div className="relative">
          <MoreHorizontal 
            className="text-gray-500 hover:text-white cursor-pointer transition-colors" 
            size={20} 
            onClick={() => setShowMenu(!showMenu)} 
          />
          {showMenu && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
              <div className="absolute right-0 mt-2 w-36 bg-[#1a1a1a] border border-gray-800 rounded-xl shadow-2xl z-20 py-1 overflow-hidden">
                
                {authorId === currentUserId ? (
                  <>
                    <button className="w-full text-left px-4 py-2 text-xs text-gray-300 hover:bg-zinc-800 hover:text-white transition-colors" onClick={() => { setIsEditing(true); setShowMenu(false); }}>Edit Post</button>
                    <button className="w-full text-left px-4 py-2 text-xs text-red-500 hover:bg-red-500/10 transition-colors" onClick={() => { onDelete(); setShowMenu(false); }}>Delete Post</button>
                  </>
                ) : (
                  <>
                    {/* THIS IS THE SPARK BUTTON */}
                    {!isSparked && (
                      <button 
                        className="w-full text-left px-4 py-2 text-xs text-white-400 hover:bg-zinc-500/20 transition-colors"
                        onClick={() => { setIsSparkModalOpen(true); setShowMenu(false); }}
                      >
                        Spark Post
                      </button>
                    )}

                    {/* NEW: THIS IS THE SHIELD BUTTON (Only for Visitors) */}
                    <button 
                      className="w-full text-left px-4 py-2 text-xs text-white hover:bg-zinc-500/10 transition-colors"
                      onClick={() => { setIsShieldModalOpen(true); setShowMenu(false); }}
                    >
                      Digital Shield
                    </button>

                    {/* FLAG BUTTON */}
                    {/* <button 
                      className="w-full text-left px-4 py-2 text-xs text-red-500 hover:bg-red-500/10 transition-colors"
                      onClick={() => { setIsReportModalOpen(true); setShowMenu(false); }}
                    >
                      Flag Post
                    </button> */}
                  </>
                )}

                <div className="border-t border-gray-800 my-1"></div>
                <button className="w-full text-left px-4 py-2 text-xs text-gray-500 hover:text-white" onClick={() => setShowMenu(false)}>Back</button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* CONTENT AREA */}
      <div className="pb-4"> {/* Removed horizontal padding here to allow image to go full-width */}
        {isEditing ? (
          <div className="space-y-3 px-4"> {/* Added padding back only for the edit form */}
            <textarea
              className="w-full bg-black/40 border border-gray-700 rounded-lg p-3 text-sm text-white focus:border-[#B620C4] outline-none min-h-[100px] resize-none"
              placeholder="Edit your caption..."
              value={editedCaption}
              onChange={(e) => setEditedCaption(e.target.value)}
            />
            
            <div className="relative group">
              {imagePreview && (
                <img src={imagePreview} className="w-full h-48 object-cover rounded-xl border border-gray-800 mb-2 opacity-60" />
              )}
              <label className="cursor-pointer bg-white/5 hover:bg-white/10 text-white text-xs px-4 py-3 rounded-xl flex items-center justify-center gap-2 border border-dashed border-gray-700 transition-all">
                <ImageIcon size={18} className="text-[#B620C4]" />
                <span className="font-medium">{imagePreview ? "Replace Photo" : "Add Photo"}</span>
                <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                  if (e.target.files?.[0]) {
                    setNewImageFile(e.target.files[0]);
                    setImagePreview(URL.createObjectURL(e.target.files[0]));
                  }
                }} />
              </label>
            </div>

            <div className="flex gap-3 justify-end pt-2">
              <button 
                onClick={() => { setIsEditing(false); setImagePreview(image || null); setEditedCaption(caption); }} 
                className="px-4 py-2 text-xs font-bold text-gray-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleSaveEdit} 
                disabled={isSaving}
                className="bg-[#B620C4] hover:bg-[#a01cb0] text-white px-5 py-2 rounded-xl text-xs font-bold disabled:opacity-50 transition-all shadow-lg shadow-[#B620C4]/20"
              >
                {isSaving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* 1. CAPTION AT THE TOP (Restored) */}
            {caption && (
            <div className="px-4 pb-3">
              <p className="text-sm text-gray-200 leading-relaxed font-medium">
                {editedCaption}
              </p>
            </div>
          )}
          
            {/* 1. The Image: Using bg-black ensures no weird gaps if the image is tall */}
            {imagePreview && (
              <div className="relative border-y border-white/5 bg-black">
                <img src={imagePreview} className="w-full h-auto max-h-[580px] object-contain block mx-auto" alt="Post content" />
              </div>
            )}

            {/* {isSparked && sparkNote && (
              <div className="p-3 bg-[#B620C4]/5 ">
                <div className="flex items-center gap-2 mb-1">
                  <Sparkles size={12} className="text-[#B620C4]" />
                  <span className="text-[10px] font-bold text-[#B620C4] uppercase tracking-wider">
                    Curator's Note
                  </span>
                </div>
                <p className="text-xs text-gray-300 italic">
                  "{sparkNote}"
                </p>
              </div>
            )} */}

            {/* INTERACTION SECTION */}
            {!isEditing && (
              <div className="px-4 pt-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-6"> {/* Increased gap for layout */}
                    
                    {/* Like Button + Count */}
                    <div className="flex items-center gap-2 group cursor-pointer" onClick={handleLike}>
                      <Heart 
                        size={26} 
                        className={`transition-all duration-200 active:scale-125 ${isLiked ? 'text-red-500 fill-red-500' : 'text-gray-300 group-hover:text-gray-500'}`} 
                      />
                      {localLikes > 0 && (
                        <span className="text-sm font-bold text-white tabular-nums">
                          {localLikes}
                        </span>
                      )}
                    </div>

                    {/* Comment Button + Count */}
                    <div className="flex items-center gap-2 group cursor-pointer" onClick={onOpenComments}>
                      <MessageCircle 
                        size={26} 
                        className="text-gray-300 group-hover:text-gray-500 transition-colors" 
                      />
                      {comments > 0 && (
                        <span className="text-sm font-bold text-white tabular-nums">
                          {comments}
                        </span>
                      )}
                    </div>

                  </div>
                </div>

                {/* Likes and Caption Area */}
                <div className="space-y-1 mt-1">
                  {/* State 1: No likes at all */}
                  {localLikes === 0 && (
                    <p className="text-[13px] font-bold text-white">Be the first to like this</p>
                  )}

                  {/* State 2: Has likes AND avatars */}
                  {localLikes > 0 && previewLikers && previewLikers.length > 0 && (
                    <div className="flex items-center gap-2 cursor-pointer group" onClick={handleOpenLikesModal}>
                      <div className="flex -space-x-1.5">
                        {previewLikers.slice(0, 3).map((liker: any, i: number) => (
                          <img 
                            key={i} 
                            src={liker.profiles?.avatar_url || `https://i.pravatar.cc/150?u=${liker.profiles?.account_tag}`} 
                            className="w-[18px] h-[18px] rounded-full object-cover border border-[#121212] z-10" 
                            style={{ zIndex: 10 - i }}
                            alt="liker"
                          />
                        ))}
                      </div>
                      <p className="text-[13px] text-white">
                        Liked by <span className="font-bold">{previewLikers[0]?.profiles?.account_tag || 'someone'}</span>
                        {localLikes > 1 && (
                          <> and <span className="font-bold">{localLikes - 1} {localLikes - 1 === 1 ? 'other' : 'others'}</span></>
                        )}
                      </p>
                    </div>
                  )}

                  {/* View all comments link */}
                  {comments > 0 && (
                    <p className="text-sm text-gray-500 cursor-pointer hover:text-gray-400 transition-colors pt-1" onClick={onOpenComments}>
                      View all {comments} comments
                    </p>
                  )}
                </div>
              </div>
            )}
          </>
        )}   
      </div>
        {/* ADD THIS AT THE BOTTOM OF THE RETURN BLOCK */}
        <SparkModal 
          isOpen={isSparkModalOpen} 
          onClose={() => setIsSparkModalOpen(false)} 
          onConfirm={handleSpark}
          cost={SPARK_COST}
          currentBalance={userKP}
        />

        <ShieldModal 
          isOpen={isShieldModalOpen} 
          onClose={() => setIsShieldModalOpen(false)} 
          onConfirm={handleActivateShield} // Use the new function
          cost={SHIELD_COST}              // Pass the 5 KP cost
          currentBalance={userKP}         // Pass your existing userKP state
        />
        {/* <ReportModal 
          isOpen={isReportModalOpen} 
          onClose={() => setIsReportModalOpen(false)} 
          onSubmit={handleReportSubmit} 
        /> */}

        {/* LIKES MODAL */}
      {isLikesModalOpen && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" 
          onClick={() => setIsLikesModalOpen(false)}
        >
          <div 
            className="bg-[#1a1a1a] w-full max-w-sm rounded-2xl border border-white/10 flex flex-col max-h-[70vh] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200" 
            onClick={e => e.stopPropagation()} // Prevent clicking inside from closing modal
          >
            {/* Modal Header */}
            <div className="flex justify-between items-center p-4 border-b border-white/5">
              <div className="w-6" /> {/* Spacer for centering */}
              <h3 className="text-base font-bold text-white">Likes</h3>
              <button onClick={() => setIsLikesModalOpen(false)} className="text-gray-500 hover:text-white transition-colors">
                <X size={24} />
              </button>
            </div>
            
            {/* Modal List */}
            <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
              {isLoadingLikers ? (
                <div className="flex justify-center p-8">
                  <Loader2 className="animate-spin text-[#B620C4]" />
                </div>
              ) : fullLikersList.length === 0 ? (
                <p className="text-center text-gray-500 text-sm py-8">No likes yet.</p>
              ) : (
                fullLikersList.map((liker: any, i: number) => (
                  <div 
                    key={i} 
                    className="flex items-center justify-between p-3 hover:bg-white/5 rounded-xl cursor-pointer transition-colors"
                  >
                    <div 
                      className="flex items-center gap-3"
                      onClick={() => {
                        window.location.href = `/profile/${liker.id}`; // Hard redirect for simplicity
                      }}
                    >
                      <img 
                        src={liker.avatar_url || `https://i.pravatar.cc/150?u=${liker.account_tag}`} 
                        className="w-11 h-11 rounded-full object-cover border border-gray-800" 
                        alt={liker.account_tag}
                      />
                      <div>
                        <p className="text-sm font-bold text-white">@{liker.account_tag}</p>
                        <p className="text-xs text-gray-500">{liker.first_name} {liker.last_name}</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// 2. Add this inside your PostCard component
  //   useEffect(() => {
  //     const checkPrivacyAndFetchData = async () => {
  //       console.log("DEBUG: Checking post_id:", post_id);
  //       const { data: { session } } = await supabase.auth.getSession();
  //       if (!session) return;

  //       const viewer = session.user; // Use the user object from the local session
  //       setCurrentUserId(viewer.id);

  //       // Fetch user KP balance from your 'kindness' table
  //       const { data: kindnessData } = await supabase
  //         .from('kindness')
  //         .select('total_kp')
  //         .eq('id', viewer.id)
  //         .maybeSingle();
          
  //       if (kindnessData) setUserKP(kindnessData.total_kp || 0);

  //       // A. PRIVACY CHECK: Fetch author_id and check friendship
  //       const { data: postData } = await supabase
  //         .from('posts')
  //         .select('author_id')
  //         .eq('post_id', post_id)
  //         .single();

  //       if (postData) {
  //         const ownerId = postData.author_id;
  //         setAuthorId(ownerId);

  //         if (viewer.id === ownerId) {
  //           setIsAuthorized(true); // Owner can always see their own post
  //         } else {
  //           const { data: friendship } = await supabase
  //             .from('friendships')
  //             .select('status')
  //             .or(`and(sender_id.eq.${viewer.id},receiver_id.eq.${ownerId}),and(sender_id.eq.${ownerId},receiver_id.eq.${viewer.id})`)
  //             .eq('status', 'accepted')
  //             .maybeSingle();

  //           setIsAuthorized(!!friendship); // true if accepted, false otherwise
  //         }
  //       }

  //       // B. LIKE DATA: Only fetch if we are likely authorized or still checking
  //       // TOTAL likes count
  //       const { data: recentLikes, count } = await supabase
  //         .from('likes')
  //         .select('user_id, profiles:user_id(account_tag, avatar_url)', { count: 'exact' })
  //         .eq('post_id', post_id)
  //         .limit(3);
        
  //       setLocalLikes(count || 0);
  //       setPreviewLikers(recentLikes || []);

  //       // Check if current viewer liked it
  //       const { data: likeRecord } = await supabase
  //         .from('likes')
  //         .select('id')
  //         .eq('post_id', post_id)
  //         .eq('user_id', viewer.id)
  //         .maybeSingle();
        
  //       if (likeRecord) setIsLiked(true);
  //     };

  //     checkPrivacyAndFetchData();
  //   }, [post_id]);

  //   // 1. Updated useEffect to check spark status
  //   useEffect(() => {
  //     const checkSparkStatus = async () => {
  //       // STEP 1: Ask for an array of active sparks, max 1, sorted newest first
  //       const { data: sparkDataArray, error: sparkError } = await supabase
  //         .from('sparks')
  //         .select('id, user_id, expires_at, spark_note')
  //         .eq('post_id', post_id)
  //         .gt('expires_at', new Date().toISOString())
  //         .order('created_at', { ascending: false }) 
  //         .limit(1); // ✨ REMOVED .maybeSingle() to prevent the empty object crash!
          
  //       if (sparkError) {
  //         console.error("Error fetching spark:", sparkError.message || sparkError);
  //         return; 
  //       }

  //       // STEP 2: Check if our array has at least one spark inside it
  //       if (sparkDataArray && sparkDataArray.length > 0) {
  //         const activeSpark = sparkDataArray[0]; // Grab the newest spark from the array
          
  //         setIsSparked(true); 
  //         setSparkNote(activeSpark.spark_note || ""); // ✨ Save the note to state! 
  //         setExpiresAt(activeSpark.expires_at);
          
  //         // Now safely fetch the name of the person who sparked it
  //         const { data: profileData } = await supabase
  //           .from('profiles')
  //           .select('account_tag')
  //           .eq('id', activeSpark.user_id)
  //           .maybeSingle(); // This is safe here because id is a strict Primary Key
            
  //         if (profileData && profileData.account_tag) {
  //           setSparkerName(profileData.account_tag);
  //         } else {
  //           setSparkerName("a Curator"); 
  //         }
  //       } else {
  //        // Reset states if no active spark found
  //         setIsSparked(false);
  //         setSparkNote("");
  //         setSparkerName(null);
  //         setExpiresAt(null);
  //       }
  //     };

  //     checkSparkStatus();
  //   }, [post_id, supabase]);

  //   useEffect(() => {
  //     if (!isSparked || !expiresAt) return; // 'expiresAt' comes from your spark data

  //     const timer = setInterval(() => {
  //       const now = new Date().getTime();
  //       const expiry = new Date(expiresAt).getTime();
  //       const diff = expiry - now;

  //       if (diff <= 0) {
  //         clearInterval(timer);
  //         setTimeLeft("Expired");
  //         setIsSparked(false); // UI will auto-hide
  //       } else {
  //         const hours = Math.floor(diff / (1000 * 60 * 60));
  //         const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  //         setTimeLeft(`${hours}h ${mins}m left`);
  //       }
  //     }, 1000); // Updates every second

  //     return () => clearInterval(timer);
  //   }, [isSparked, expiresAt]);

  //    useEffect(() => {
  //   const checkShieldStatus = async () => {
  //     const { data } = await supabase
  //       .from('digital_shields')
  //       .select('protector_id, profiles(account_tag)')
  //       .eq('post_id', post_id)
  //       .maybeSingle();

  //     if (data) {
  //       setIsShieldActive(true);
  //       setProtectorName((data.profiles as any)?.account_tag || "Someone");
  //     }
  //   };
  //   checkShieldStatus();
  // }, [post_id, isShieldModalOpen]);