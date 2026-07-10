'use client'
import React, { useState, useEffect, useRef } from 'react';
import ToxicityScore from './ToxicityScore';
import { X, Smile, Loader2, MoreHorizontal, ChevronDown, ChevronUp, AlertTriangle, AlertCircle, Lock } from 'lucide-react';
import { createClient } from '../../../../utils/supabase/client';
import { formatDistanceToNowStrict } from 'date-fns';
import { analyzeComment } from './utils/toxicity';
import ReportModal from '@/components/ui/(SocialApp)/ReportModal';
import { useToast } from '@/components/ui/(SocialApp)/ToastContext';

interface Comment {
  comment_id: string;
  post_id: string;
  author_id: string;
  content: string;
  created_at: string;
  parent_id: string | null;
  is_edited?: boolean;
  reactions: Record<string, string[]>;
  // --- ADD THESE FIELDS ---
  toxicity_score?: number | null;
  toxicity_category?: string | null;
  profiles: {
    account_tag: string;
    first_name?: string;
    last_name?: string;
    avatar_url?: string | null;
  };
  is_hidden?: boolean; // Add this line!
  status?: string;
  isShieldHidden?: boolean;
  shield_interventions?: { intervention_id: string }[];
  isReportedByMe?: boolean;
}

interface CommentDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  post_id: string;
  postAuthor: string;
  postImage?: string;
  postCaption?: string;
  postDate?: string; // Passed from PostCard
}

export default function CommentDrawer({ 
  isOpen, onClose, post_id, postAuthor, 
  postImage: initialImage, 
  postCaption: initialCaption,
  postDate
}: CommentDrawerProps) {
  const supabase = createClient();
  
  const [commentText, setCommentText] = useState('');
  const [isMounted, setIsMounted] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPostLoading, setIsPostLoading] = useState(true);
  const [showToxicity, setShowToxicity] = useState(false);
  const [toxicityData, setToxicityData] = useState({ score: 0, category: 'None', content: '' });
  const [replyingTo, setReplyingTo] = useState<{id: string, user: string} | null>(null);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [expandedThreads, setExpandedThreads] = useState<Record<string, boolean>>({});
  const [showToast, setShowToast] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [showCommentEmojis, setShowCommentEmojis] = useState(false);
  const commentEmojis = ["❤️", "✨", "🙌", "🔥", "🌊", "☀️", "😊", "😂", "👍", "👀"];
  const emojiTimerRef = useRef<NodeJS.Timeout | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [currentUserTag, setCurrentUserTag] = useState<string | null>(null);
  // 2. Add these states inside your CommentDrawer component
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportedCommentId, setReportedCommentId] = useState<string | null>(null);
  const [flaggingContent, setFlaggingContent] = useState('');
  const triggerToast = useToast();
  const [userReports, setUserReports] = useState<string[]>([]);
  const [pendingComment, setPendingComment] = useState<{content: string, result: any} | null>(null);
  
  useEffect(() => {
    const fetchUserReports = async () => {
      if (!currentUserId) return;

      const { data } = await supabase
        .from('reports')
        .select('comment_id')
        .eq('reporter_id', currentUserId);
      
      // Only update state if the component is still mounted
      if (isMounted && data) {
        setUserReports(data.map(r => r.comment_id));
      }
    };
    fetchUserReports();
  }, [currentUserId]);

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setCurrentUserId(user.id);
        
        // Fetch your clean username handle from your profiles table
        const { data: profile } = await supabase
          .from('profiles')
          .select('account_tag')
          .eq('id', user.id)
          .single();
          
        if (profile?.account_tag) {
          setCurrentUserTag(profile.account_tag);
        }
      }
    };
    fetchUser();
  }, [supabase]);
  
  // --- UPDATED STATE WITH TYPES ---
  const [postData, setPostData] = useState<{
    image: string;
    caption: string;
    created_at: string;
    avatar_url: string | null; // Tells TS this can be a string or null
    author_id: string | null;
    comments_enabled: boolean;
  }>({ 
    image: initialImage || '', 
    caption: initialCaption || '',
    created_at: postDate || '',
    avatar_url: null, // Added comma before this line
    author_id: null,
    comments_enabled: true
  });

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) {
      setEditingCommentId(null);
      setActiveMenuId(null);
      setReplyingTo(null);
      setEditText('');
    }
  }, [isOpen]);

  const formatTimeShort = (dateString: string) => {
    if (!dateString) return "";
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
      if (diffInSeconds < 60) return "Just Now";
      const distance = formatDistanceToNowStrict(date, { addSuffix: false });
      return distance
        .replace(' hours', 'h').replace(' hour', 'h')
        .replace(' minutes', 'min').replace(' minute', 'min')
        .replace(' seconds', 'sec').replace(' second', 's')
        .replace(' days', 'd').replace(' day', 'd')
        .replace(' weeks', 'wk').replace(' week', 'w')
        .replace(' months', 'mon').replace(' month', 'mo');
    } catch (e) { return ""; }
  };

  const fetchComments = async (isSilent = false) => {
    if (!isSilent) setIsLoading(true);
    try {
      const { data: comments, error } = await supabase
        .from('comments')
        .select('*, profiles!author_id (account_tag, first_name, last_name, avatar_url)')
        .eq('post_id', post_id)
        .order('created_at', { ascending: true });

      if (error) throw error;

      // Fetch Shield Interventions
      const { data: interventions } = await supabase.from('shield_interventions').select('comment_id');
      const shieldSet = new Set(interventions?.map(i => i.comment_id));

      // Fetch Reports: ONLY 'pending' ones that YOU reported
      const { data: reports } = await supabase
        .from('reports')
        .select('comment_id')
        .eq('reporter_id', currentUserId)
        .eq('report_status', 'pending'); // Only hide if pending

      const reportSet = new Set(reports?.map(r => r.comment_id));

      const mergedComments = comments?.map(c => ({
        ...c,
        isShieldHidden: shieldSet.has(c.comment_id),
        isReportedByMe: reportSet.has(c.comment_id) // This is now stored in the comment object
      }));

      setComments(mergedComments || []);
    } catch (err: any) {
      console.error("Error:", err.message);
    } finally {
      if (!isSilent) setIsLoading(false);
    }
  };

  const fetchPostDetails = async () => {
    setIsPostLoading(true);
    try {
      const { data } = await supabase
        .from('posts')
        .select(`
          image_url, 
          caption, 
          created_at,
          author_id,
          comments_enabled,
          profiles!author_id (avatar_url)
        `)
        .eq('post_id', post_id)
        .single();

      if (data) {
        setPostData({ 
          image: data.image_url, 
          caption: data.caption, 
          created_at: data.created_at,
          author_id: data.author_id,
          // Extract the avatar from the joined profiles table
          avatar_url: (data.profiles as any)?.avatar_url || null,
          comments_enabled: data.comments_enabled
        });
      }
    } catch (err) { 
      console.error(err); 
    } finally { 
      setIsPostLoading(false); 
    }
  };

  useEffect(() => {
    if (isOpen && post_id) {
      fetchPostDetails();
      fetchComments();
    }
  }, [isOpen, post_id]);

  useEffect(() => { setIsMounted(true); }, []);

  const handleEditComment = async (commentId: string) => {
    if (!editText.trim()) return;
    const { error } = await supabase
      .from('comments')
      .update({ content: editText, is_edited: true })
      .eq('comment_id', commentId);
    
    if (!error) {
      setEditingCommentId(null);
      setEditText('');
      fetchComments(); // Refresh list to show saved change
      triggerToast("Comment updated successfully.","success");
    } else {
      alert("Failed to save changes: " + error.message);
    }
  };

  const handleReact = async (commentId: string, emojiType: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return alert("Log in to react!");
    
    const { error } = await supabase.rpc('handle_comment_reaction', {
      target_comment_id: commentId,
      user_id: user.id,
      emoji_type: emojiType
    });
      
    if (!error) {
      // Pass true here to fetch comments in the background without clearing the DOM!
      fetchComments(true); 
    } else {
      console.error("Supabase Reaction Error:", error.message);
    }
  };

  //triggerToast("Comment published successfully!", "success");

  const saveCommentToDB = async (content: string, topResult: { score: number, label: string }) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    setIsLoading(true);
    const parent_comment_id = replyingTo?.id || null;

    // 1. SAVE TO SUPABASE
    const { data: commentStatus, error } = await supabase.rpc('handle_comment_submission', {
      p_post_id: post_id,
      p_author_id: user.id,
      p_content: content,
      p_toxicity_score: topResult.score,
      p_toxicity_category: topResult.label
    });

    if (error) {
      alert("Database Error: " + error.message);
      setIsLoading(false);
      return;
    } 

    if (topResult.score >= 0.3) {
        await supabase.from('shield_interventions').insert({
            post_id: post_id,
            comment_id: commentStatus, // The RPC should return the new comment ID
            protector_id: postData.author_id,
            bully_id: user.id,
            points_awarded: -2
        });
        triggerToast("Comment hidden due to high toxicity.", "error");
    } else {
        triggerToast("Comment published successfully!", "success");
    }

    // 2. CHECK FOR ACTIVE SPARK (Required for both Spark Reward and Mission exclusion)
    const { data: activeSpark } = await supabase
      .from('sparks')
      .select('id')
      .eq('post_id', post_id)
      .gt('expires_at', new Date().toISOString())
      .single();

    // 3. LOGIC EXECUTION
    
    // A. SHIELD LOGIC (Penalty)
    if (commentStatus === 'shielded') {
        if (user.id === postData.author_id) {
            triggerToast("Comment hidden for toxicity. As the author, please keep this space safe.", "warning");
        } else {
            triggerToast("🛡️ Comment is hidden by Digital Shield! -2 KP deducted.", "error");
        }
    } 
    // B. SPARK REWARD (Only if Safe + Sparked)
    else if (activeSpark) {
        if (topResult.score < 0.3) {
            // 1. Check current progress
            const { count, error: countError } = await supabase
                .from('spark_log')
                .select('id', { count: 'exact', head: true })
                .eq('spark_id', activeSpark.id)
                .eq('recipient_id', user.id)
                .eq('reward_type', 'comment_reward');

            const currentCount = count || 0;

            if (!countError && currentCount < 3) {
                // 2. Limit not reached: Award the point
                const { error: logError } = await supabase.from('spark_log').insert({
                    spark_id: activeSpark.id,
                    target_id: post_id,
                    recipient_id: user.id,
                    reward_type: 'comment_reward',
                    amount_granted: 1
                });
                
                if (!logError) {
                    triggerToast(`Sparked post! +1 KP earned (${currentCount + 1}/3 bonuses).`, "mission");
                }
            } else {
                // 3. Limit reached
                triggerToast("You've earned the maximum bonus (3/3) for this sparked post.", "warning");
            }
        } else {
            // 4. Toxic comment on a Sparked post
            triggerToast("Kindness matters! No KP awarded for cyberbullying comments.", "error");
        }
    }
    // C. MISSION LOGIC (Only if Safe + NOT Shielded + NOT Sparked + NOT Own Post)
    else if (topResult.score < 0.3) {
        const isOthersPost = postData.author_id !== user.id;
        const isReplyOnOwnPost = (postData.author_id === user.id) && (parent_comment_id !== null);

        // ONLY proceed if it's a "normal" interaction (not Sparked)
        if ((isOthersPost || isReplyOnOwnPost) && !activeSpark) {
            const today = new Date().toISOString().split('T')[0];
            
            let oldProgress = 0;
            const { data: oldMissionData } = await supabase
                .from('mission_progress')
                .select('current_progress')
                .eq('user_id', user.id)
                .eq('mission_key', 'daily_comments')
                .eq('day_date', today)
                .single();
            
            if (oldMissionData) oldProgress = oldMissionData.current_progress;

            const { error: missionError } = await supabase.rpc('increment_mission_progress', { 
                u_id: user.id, m_key: 'daily_comments', t_goal: 3, target_post_id: post_id 
            });

            if (!missionError) {
                const { data: newMissionData } = await supabase
                    .from('mission_progress')
                    .select('current_progress')
                    .eq('user_id', user.id)
                    .eq('mission_key', 'daily_comments')
                    .eq('day_date', today)
                    .single();

                const newProgress = newMissionData?.current_progress || oldProgress;

                if (newProgress > oldProgress) {
                    triggerToast(newProgress >= 3 ? "Mission Completed! 3 Positive Comments done." : `3 Positive Comments: Progress ${newProgress}/3`, "mission");
                } else {
                    triggerToast(oldProgress >= 3 ? "Comment published." : "Comment published. Tip: Comment on different posts for progress!", "mission");
                }
            } else {
                triggerToast("Comment published.", "success");
            }
        } else {
            triggerToast("Comment published.", "success");
        }
    } 
    // D. TOXIC BUT NOT SHIELDED (Fallback)
    else {
        triggerToast("Comment published.", "success");
    }

    // 4. CLEANUP & REFRESH
    setCommentText('');
    setReplyingTo(null);
    await fetchComments(true); 

    setTimeout(() => {
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTo({ top: scrollContainerRef.current.scrollHeight, behavior: 'smooth' });
      }
    }, 80);
    
    setIsLoading(false);
  };

  const handlePostComment = async () => {
    if (!commentText.trim() || isLoading) return;
    setIsLoading(true);

    try {
      const predictions = await analyzeComment(commentText);
      const topResult = predictions && predictions.length > 0 
        ? predictions[0] 
        : { label: 'NEUTRAL', score: 0 };

      // FORCE MODAL: We put EVERYTHING in the "Waiting Room"
      setToxicityData({ 
        score: topResult.score, 
        category: topResult.label, 
        content: commentText 
      });
      setPendingComment({ content: commentText, result: topResult });
      
      // Always show the indicator
      setShowToxicity(true); 
      setIsLoading(false);
    } catch (err: any) {
      console.error("Analysis Error:", err);
      alert("Error: " + (err.message || "Failed to analyze comment."));
      setIsLoading(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    const { error } = await supabase.from('comments').delete().eq('comment_id', commentId);
    if (!error) {
      // Pass true here to fetch comments in the background silently!
      fetchComments(true);
      setDeleteConfirmId(null); // Close the popup after success
      triggerToast("Comment successfully deleted.", "success");
    } else {
      triggerToast("Failed to delete comment.", "error");
    }
  };

  const handleReportSubmit = async (reason: string, details: string) => {
    const comment = comments.find(c => c.comment_id === reportedCommentId);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user || !comment) return;

    // 1. Submit the report (NO update to comments.is_hidden here!)
    // This keeps the comment visible to everyone else, but we will filter it locally.
    const { error } = await supabase.from('reports').insert({
      comment_id: comment.comment_id,
      post_id: comment.post_id,
      reporter_id: user.id,
      report_reason: reason,
      report_details: details,
      snapshot_content: comment.content,
      snapshot_toxicity_score: comment.toxicity_score,
      snapshot_toxicity_category: comment.toxicity_category
    });

    // 2. ADD THIS: Update the comment status to 'reported'
    const { error: updateError } = await supabase
      .from('comments')
      .update({ status: 'reported' })
      .eq('comment_id', comment.comment_id);

    if (!error) {
      triggerToast("Report sent! Comment hidden from your view.", "success");
      setIsReportModalOpen(false);

      // Manually update the state so the filter catches it instantly
      setUserReports(prev => [...prev, comment.comment_id]);
      
      fetchComments(true); 
    } else {
      triggerToast("Error submitting report","error");
    }
  };

  if (!isMounted || !isOpen) return null;

  const ReactionDisplay = ({ reactions }: { reactions: Record<string, string[]> }) => {
    if (!reactions || Object.keys(reactions).length === 0) return null;

    // Helper function to find usernames matching the user IDs stored in the reaction
    const getReactedUsernames = (userIds: string[]) => {
      if (!userIds || userIds.length === 0) return "No reactions";
      
      const names = userIds.map(id => {
        // 1. Look through loaded comments first to find a profile matching this ID
        const match = comments.find(c => c.author_id === id);
        if (match?.profiles?.account_tag) {
          return `@${match.profiles.account_tag}`;
        }
        
        // 2. If it's the current user, use the fetched user tag state variable instead of "You"
        if (id === currentUserId && currentUserTag) {
          return `@${currentUserTag}`;
        }
        
        // 3. Absolute catch-all fallback if profile records aren't loaded yet
        return "someone";
      });

      // Join cleanly with commas
      return names.join(', ');
    };

    return (
      <div className="flex items-center gap-2 ml-1">
        {Object.entries(reactions).map(([emoji, users]) => (
          <div 
            key={emoji} 
            className="group/reactions-tooltip relative flex items-center gap-0.5 text-[10px] bg-white/[0.03] hover:bg-white/[0.08] px-1.5 py-0.5 rounded-full transition-colors cursor-help"
          >
            <span>{emoji}</span>
            <span className="text-gray-500 font-medium group-hover/reactions-tooltip:text-purple-400 transition-colors">
              {users?.length || 0}
            </span>

            {/* FLOATING HOVER TOOLTIP */}
            {/* Added 'normal-case' to prevent inheritances from global uppercase typography selectors */}
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 hidden group-hover/reactions-tooltip:block bg-zinc-900 border border-white/10 text-white text-[9px] font-medium py-1 px-2 rounded-lg shadow-2xl w-max max-w-[180px] z-[999] pointer-events-none normal-case tracking-normal animate-in fade-in slide-in-from-bottom-1 duration-150">
              <p className="leading-tight text-zinc-300">
                {getReactedUsernames(users)}
              </p>
              {/* Tooltip Arrow */}
              <div className="w-1.5 h-1.5 bg-zinc-900 border-r border-b border-white/10 absolute top-full left-1/2 -translate-x-1/2 -translate-y-[4px] rotate-45" />
            </div>
          </div>
        ))}
      </div>
    );
  };

  const ReactButtonTooltip = ({ commentId, isEnabled }: { commentId: string, isEnabled: boolean }) => (
  <div className="relative group/react flex items-center">
    <button 
      disabled={!isEnabled} 
      // Force text color and style when disabled
      className={`transition-colors py-1 ${
        isEnabled 
          ? 'text-gray-500 hover:text-white cursor-pointer' 
          : 'text-zinc-800 cursor-not-allowed pointer-events-none' 
      }`}
    >
      React
    </button>
    
    {/* Only show the emoji picker popup if enabled */}
    {isEnabled && (
      <div className="absolute bottom-[100%] left-0 pb-2 hidden group-hover/react:flex flex-col z-[200]">
         <div className="bg-zinc-900 border border-white/10 p-1.5 rounded-full flex items-center gap-2 shadow-2xl w-max">
            {['❤️', '😂', '😢', '😠', '😞'].map((emoji) => (
              <button 
                key={emoji} 
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleReact(commentId, emoji);
                }} 
                className="hover:scale-125 transition-transform text-base px-0.5 active:scale-95 cursor-pointer"
              >
                {emoji}
              </button>
            ))}
         </div>
      </div>
    )}
  </div>
);


  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-2 pt-16 md:p-4">
      <div className="absolute inset-0 bg-black/60 " onClick={onClose} />

      <div className="relative bg-[#141414] w-[85%] md:w-full max-w-[1000px] h-full max-h-[85vh] md:h-[80vh] flex flex-col md:flex-row overflow-hidden border border-white/10 rounded-2xl shadow-2xl mt-10">
        
        {/* MOBILE HEADER */}
        {/* <div className="flex md:hidden p-4 border-b border-white/1 items-center justify-between shrink-0 bg-[#050505]">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-full bg-purple-600 flex items-center justify-center text-[9px] text-white font-bold">
              {postAuthor.substring(0,2).toUpperCase()}
            </div>
            <span className="font-bold text-white text-[10px] uppercase tracking-widest">{postAuthor}</span>
          </div>
          <X className="text-white/50 w-5 h-5 cursor-pointer" onClick={onClose} />
        </div> */}

        {/* IMAGE SECTION */}
        <div className="flex-[0.8] md:flex-[1.2] bg-[#050505] flex items-center justify-center border-b md:border-b-0 md:border-r border-white/5 overflow-hidden shrink-0">
          {isPostLoading ? (
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="animate-spin text-purple-500" />
              <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">Loading Media</span>
            </div>
          ) : (
            <img 
              src={postData.image} 
              className="w-full h-full object-contain select-none" 
              alt="Post Content" 
            />
          )}
        </div>

        {/* COMMENTS SECTION */}
        <div className="flex-[1.5] md:w-[420px] flex flex-col bg-black/10 overflow-hidden">
          
          {/* FIXED HEADER & CAPTION SECTION */}
          <div className="shrink-0 p-2 border-b border-white/5">
            <div className="flex justify-between items-start mb-0">
              <div className="flex-1">
                {!isPostLoading && postData.caption && (
                  <div className="flex gap-3 p-3 bg-white/[0.00] border-0-0  border-purple-500/50 rounded-r-lg">
                   {/* --- PROFILE IMAGE LOGIC --- */}
                    <div className="w-8 h-8 rounded-full bg-purple-500 shrink-0 flex items-center justify-center overflow-hidden border border-white/10">
                      {postData.avatar_url ? (
                        <img 
                          src={postData.avatar_url} 
                          alt={postAuthor} 
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-[10px] text-white font-bold uppercase">
                          {postAuthor.substring(0, 2)}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-col flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-purple-400 text-[13px]">{postAuthor}</span>

                        
                        <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">
                          {formatTimeShort(postData.created_at)}
                        </span>
                      </div>
                      <p className="text-gray-200 text-[13px] leading-relaxed">{postData.caption}</p>
                    </div>
                  </div>
                )}
              </div>
              
              {/* THE 'X' BUTTON AT TOP RIGHT */}
              <X 
                className="text-white/50 w-10 h-5 cursor-pointer hover:text-white transition-colors mt-3" 
                onClick={onClose} 
              />
            </div>
          </div>
          
          {/* SCROLLABLE COMMENT SECTION */}
          <div 
            ref={scrollContainerRef}
            className="flex-1 overflow-y-auto p-4 md:p-5 space-y-6 scrollbar-hide" 
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {isLoading ? (
              <div className="py-5 flex justify-center"><Loader2 className="animate-spin text-white/20" /></div> 
            ) : (
              comments
                .filter(c => !c.parent_id) 
                .filter(c => {
                  return true; 
                })
                .map((comment) => {

                  // ADMIN HIDDEN
                  const isAdminHidden = comment.status === 'admin_hidden';

                  // SHIELD HIDDEN
                  const isShieldHidden = comment.status === 'shielded';
                  const isAuthor = comment.author_id === currentUserId;

                  const replies = comments.filter(r => r.parent_id === comment.comment_id);
                  const isExpanded = expandedThreads[comment.comment_id];
                  
                  // SELF-REPORT
                  const isReportedByMe = userReports.includes(comment.comment_id);

                  return (
                    <div key={comment.comment_id} className="space-y-4">
                      <div className="flex gap-3 group relative">
                        {/* Profile Image */}
                        <div className="w-8 h-8 rounded-full bg-zinc-900 shrink-0 flex items-center justify-center overflow-hidden border border-white/5 uppercase font-bold text-[10px] text-zinc-500">
                          {comment.profiles?.avatar_url ? (
                            <img src={comment.profiles.avatar_url} alt="profile" className="w-full h-full object-cover" />
                          ) : (
                            <span>
                              {comment.profiles?.account_tag?.substring(0, 2)}
                            </span>
                          )}
                        </div>
                      <div className="flex flex-col flex-1">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            {(isShieldHidden && isAuthor) && (
                              <div className="flex items-center gap-1 mt-1 mb-2">
                                <div className="bg-blue-500/20 border border-blue-500/30 text-blue-400 text-[8px] px-3 py-1 rounded-full font-bold uppercase tracking-wider flex items-center gap-1.5">
                                  <Lock size={9} />
                                  Comment Hidden
                                </div>
                              </div>
                            )}
                            {editingCommentId === comment.comment_id ? (
                              <div className="mt-1 flex flex-col gap-2">
                                <input autoFocus className="bg-zinc-800 border border-purple-500/50 rounded-lg px-3 py-2 text-[13px] text-white outline-none w-full" value={editText} onChange={(e) => setEditText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleEditComment(comment.comment_id)} />
                                
                                <div className="flex gap-3">
                                  <button 
                                    onClick={() => handleEditComment(comment.comment_id)} className="text-[10px] text-purple-400 font-bold uppercase"
                                  >
                                    Save
                                  </button>
                                  <button 
                                    onClick={() => setEditingCommentId(null)} className="text-[10px] text-gray-500 font-bold uppercase"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <>
                               {isAdminHidden ? (
                                  <div className="bg-orange-900/20 border border-orange-500/10 rounded-lg p-3 my-2 flex items-center gap-3">
                                    <AlertTriangle size={16} className="text-orange-500 shrink-0" />
                                    <span className="text-[11px] text-gray-400 italic">This comment contains cyberbullying elements and is hidden by Admin.</span>
                                  </div>
                                ) : (isShieldHidden && !isAuthor) ? (
                                <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3 my-2 flex items-center gap-3">
                                  <AlertTriangle size={16} className="text-blue-500 shrink-0" />
                                  <span className="text-[11px] text-blue-200/70 italic">
                                    This comment was hidden by Digital Shield due to high toxicity.
                                  </span>
                                </div>
                              ) : isReportedByMe ? (
      <div className="bg-zinc-800/30 border border-zinc-700/50 rounded-lg p-3 my-2 flex items-center gap-3">
        <AlertCircle size={16} className="text-zinc-500 shrink-0" />
        <span className="text-[11px] text-zinc-400 italic">
          You have reported this comment. It is hidden from your view.
        </span>
      </div>
    ) : (
                                  <p className="text-gray-200 text-[13px] leading-relaxed">
                                    <span className="font-bold mr-2 text-purple-400">@{comment.profiles?.account_tag}</span>
                                    {comment.content}
                                  </p>
                                )}
                              </>
                            )}
                          </div>
                          
                          {/* 3-DOT MENU WITH HOVER LOGIC */}
                          <div className={`relative transition-opacity duration-200 ${activeMenuId === comment.comment_id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                            <MoreHorizontal 
                              size={16} 
                              className="text-gray-600 hover:text-white cursor-pointer ml-2" 
                              onClick={() => setActiveMenuId(activeMenuId === comment.comment_id ? null : comment.comment_id)} 
                            />
                            
                            {activeMenuId === comment.comment_id && (
                            <div className="absolute right-0 mt-2 w-28 bg-zinc-900 border border-white/10 rounded-xl shadow-2xl z-20 py-1 overflow-hidden">
                              
                              {/* 🛡️ MODERATION CHECK: If comments are disabled, only allow Flag/Track Report, or show Locked */}
                              {postData.comments_enabled ? (
                                <>
                                  {currentUserId === comment.author_id ? (
                                    <>
                                      <button 
                                        className="w-full text-left px-4 py-2 text-[10px] text-gray-300 hover:bg-purple-500 font-bold" 
                                        onClick={() => { setEditingCommentId(comment.comment_id); setEditText(comment.content); setActiveMenuId(null); }}
                                      >
                                        Edit
                                      </button>
                                      <button 
                                        className="w-full text-left px-4 py-2 text-[10px] text-red-500 hover:bg-red-500/10 font-bold" 
                                        onClick={() => { setDeleteConfirmId(comment.comment_id); setActiveMenuId(null); }}
                                      >
                                        Delete
                                      </button>
                                    </>
                                  ) : (
                                    !userReports.includes(comment.comment_id) ? (
                                      <button 
                                        className="w-full text-left px-3 py-2 text-[10px] text-gray-400 hover:bg-zinc-800 font-bold" 
                                        onClick={() => { setReportedCommentId(comment.comment_id); setIsReportModalOpen(true); setActiveMenuId(null); }}
                                      >
                                        Report Comment
                                      </button>
                                    ) : (
                                      <button 
                                        className="w-full text-left px-4 py-2 text-[10px] text-purple-400 hover:bg-zinc-800 font-bold"
                                        onClick={() => { triggerToast("This report is currently pending admin review.", "success"); setActiveMenuId(null); }}
                                      >
                                        Track Report
                                      </button>
                                    )
                                  )}
                                </>
                              ) : (
                                // When comments are disabled, provide no author actions, only show a locked state
                                <div className="px-4 py-2 text-[10px] text-zinc-500 font-bold text-center italic">
                                  Locked
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                        </div>
                        <div className="flex items-center gap-4 mt-2 text-[9px] text-gray-500 font-bold uppercase tracking-tighter">
                          <span>{formatTimeShort(comment.created_at)}</span>
                          {comment.is_edited && <span className="text-gray-600 italic normal-case font-semibold tracking-normal ml-[-2px]"> (Edited)</span>}
                          
                          {/* Pass the comments_enabled status down to the Tooltip */}
                          <ReactButtonTooltip 
                            commentId={comment.comment_id} 
                            isEnabled={postData.comments_enabled} 
                          />
                          
                          <button 
                            disabled={!postData.comments_enabled}
                            onClick={() => { 
                              setReplyingTo({ id: comment.comment_id, user: comment.profiles.account_tag }); 
                              setCommentText(`@${comment.profiles.account_tag} `); 
                              inputRef.current?.focus(); 
                            }}
                            className={`transition-colors ${
                              postData.comments_enabled ? 'hover:text-purple-400 cursor-pointer' : 'text-gray-700 cursor-not-allowed opacity-50'
                            }`}
                          >
                            Reply
                          </button>
                          
                          <ReactionDisplay reactions={comment.reactions} />
                        </div>

                        {/* PERSISTENT REPLY TOGGLE */}
                        {replies.length > 0 && (
                          <button 
                            onClick={() => setExpandedThreads(prev => ({ ...prev, [comment.comment_id]: !isExpanded }))}
                            className="flex items-center gap-3 mt-4 text-[9px] text-zinc-500 hover:text-purple-400 font-bold uppercase transition-colors"
                          >
                            <div className="w-8 border-t border-zinc-800" />
                            {isExpanded ? 'Hide replies' : `View ${replies.length} replies`}
                            {isExpanded ? <ChevronUp size={12}/> : <ChevronDown size={12}/>}
                          </button>
                        )}

                        {isExpanded && replies.map(reply => (
                          <div key={reply.comment_id} className="mt-4 flex gap-3 group/reply relative">
                            {/* Updated Profile Image Logic for Reply */}
                            <div className="w-6 h-6 rounded-full bg-zinc-900 shrink-0 flex items-center justify-center overflow-hidden border border-white/5 text-[8px] text-zinc-600 uppercase">
                              {reply.profiles?.avatar_url ? (
                                <img 
                                  src={reply.profiles.avatar_url} 
                                  className="w-full h-full object-cover"
                                  alt="profile"
                                />
                              ) : (
                                <span>{reply.profiles?.account_tag?.substring(0, 2)}</span>
                              )}
                            </div>
                            <div className="flex flex-col flex-1">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  {editingCommentId === reply.comment_id ? (
                                     <div className="mt-1 flex flex-col gap-2">
                                       <input autoFocus className="bg-zinc-800 border border-purple-500/50 rounded-lg px-2 py-1 text-[12px] text-white outline-none w-full" value={editText} onChange={(e) => setEditText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleEditComment(reply.comment_id)} />
                                       <div className="flex gap-3">
                                         <button onClick={() => handleEditComment(reply.comment_id)} className="text-[9px] text-purple-400 font-bold uppercase">Save</button>
                                         <button onClick={() => setEditingCommentId(null)} className="text-[9px] text-gray-500 font-bold uppercase">Cancel</button>
                                       </div>
                                     </div>
                                  ) : (
                                    <p className="text-gray-300 text-[12px]"><span className="font-bold mr-2 text-purple-400/80">@{reply.profiles?.account_tag}</span>{reply.content}</p>
                                  )}
                                </div>

                                {/* REPLY MENU HOVER LOGIC */}
                                <div className={`relative transition-opacity duration-200 ${activeMenuId === reply.comment_id ? 'opacity-100' : 'opacity-0 group-hover/reply:opacity-100'}`}>
                                  <MoreHorizontal size={14} className="text-gray-700 hover:text-white cursor-pointer ml-2" onClick={() => setActiveMenuId(activeMenuId === reply.comment_id ? null : reply.comment_id)} />
                                  {activeMenuId === reply.comment_id && (
                                    <div className="absolute right-0 mt-1 w-24 bg-zinc-900 border border-white/10 rounded-lg shadow-2xl z-20 py-1">
                                      <button className="w-full text-left px-3 py-1.5 text-[9px] text-gray-300 hover:bg-purple-500 font-bold capitalize" onClick={() => { setEditingCommentId(reply.comment_id); setEditText(reply.content); setActiveMenuId(null); }}>Edit</button>
                                      <button className="w-full text-left px-3 py-1.5 text-[9px] text-red-500 hover:bg-red-500/10 font-bold capitalize" onClick={() => { handleDeleteComment(reply.comment_id); setActiveMenuId(null); }}>Delete</button>
                                    </div>
                                  )}
                                </div>
                              </div>
                              <div className="flex items-center gap-4 mt-1 text-[8px] text-gray-600 font-bold uppercase">
                                <span>{formatTimeShort(reply.created_at)}</span>
                                {reply.is_edited && <span className="text-zinc-700 italic normal-case ml-[-2px]"> (edited)</span>}
                                <ReactButtonTooltip 
                                  commentId={reply.comment_id}
                                  isEnabled={postData.comments_enabled} 
                                />
                                <ReactionDisplay reactions={reply.reactions} />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
          
          
          {/* FOOTER INPUT AREA */}
<div className="p-4 border-t border-white/0 bg-black/10 pb-6 shrink-0 relative">
  {postData.comments_enabled ? (
    // ONLY SHOW IF ENABLED
    <>
      {replyingTo && (
        <div className="flex items-center justify-between text-[10px] text-gray-500 mb-2 px-1">
          <span>Replying to <span className="text-purple-500">@{replyingTo.user}</span></span>
          <button onClick={() => setReplyingTo(null)} className="text-white/30 hover:text-white transition-colors">Cancel</button>
        </div>
      )}

      <div 
        className="relative"
        onMouseEnter={() => {
          if (emojiTimerRef.current) {
            clearTimeout(emojiTimerRef.current);
            emojiTimerRef.current = null;
          }
        }}
        onMouseLeave={() => {
          emojiTimerRef.current = setTimeout(() => {
            setShowCommentEmojis(false);
          }, 200); 
        }}
      >
        {/* EMOJI BAR */}
        {showCommentEmojis && (
          <div className="absolute bottom-full left-0 mb-3 bg-zinc-900/90 border border-white/10 rounded-full p-1.5 shadow-2xl animate-in slide-in-from-bottom-2 duration-300 backdrop-blur-md z-[120] w-fit max-w-full">
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar px-1">
              {commentEmojis.map(emoji => (
                <button 
                  key={emoji} 
                  onClick={() => setCommentText(prev => prev + emoji)} 
                  className="text-lg hover:scale-150 transition-transform p-1 active:scale-90"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* MAIN INPUT BAR */}
        <div className="flex items-center gap-3 bg-white/[0.04] rounded-xl px-4 py-3 border border-white/10 focus-within:border-purple-500/50 transition-colors">
          <button 
            onClick={() => setShowCommentEmojis(!showCommentEmojis)}
            className={`transition-colors outline-none ${showCommentEmojis ? 'text-yellow-500' : 'text-gray-500 hover:text-white'}`}
          >
            <Smile size={18} />
          </button>
          
          <input 
            ref={inputRef} 
            value={commentText} 
            onChange={(e) => setCommentText(e.target.value)} 
            onKeyDown={(e) => e.key === 'Enter' && handlePostComment()} 
            placeholder={replyingTo ? "Add a reply..." : "Add a comment..."} 
            className="bg-transparent border-none outline-none text-[13px] w-full text-white placeholder:text-gray-600" 
          />

          <button 
            onClick={handlePostComment} 
            disabled={isLoading} 
            className={`text-[10px] font-black uppercase tracking-widest transition-colors shrink-0 ${isLoading ? 'text-gray-500' : 'text-purple-500 hover:text-purple-400'}`}
          >
            {isLoading ? "..." : "Post"}
          </button>
        </div>
      </div>
    </>
  ) : (
    // SHOW THIS IF DISABLED
    <div className="py-2 text-center border border-white/5 rounded-xl bg-zinc-900/20">
      <p className="text-[10px] text-zinc-600 uppercase font-bold tracking-widest flex items-center justify-center gap-2">
        <Lock size={12} /> Comment section disabled
      </p>
    </div>
  )}
</div>
        </div>
      </div>

      {/* ADD THIS HERE */}
      <ToxicityScore 
        isOpen={showToxicity}
        onClose={() => setShowToxicity(false)}
        // Ensure this prop is passed:
        onPostAnyway={() => {
          if (pendingComment) {
            saveCommentToDB(pendingComment.content, pendingComment.result);
            setPendingComment(null);
            // ADD THIS:
            // triggerToast("Comment published successfully!", "success");
          }
        }}
        score={toxicityData.score}
        category={toxicityData.category}
        userComment={toxicityData.content}
      />

      {showToast && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-50 animate-bounce">
          {/* <div className="bg-green-600 text-white px-6 py-3 rounded-full shadow-lg flex items-center gap-2 border border-green-400">
            <Sparkles size={18} />
            <span className="font-medium text-sm">Kindness Recorded! +1 KP</span>
          </div> */}
        </div>
      )}

      {/* CUSTOM DELETE CONFIRMATION MODAL */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
          {/* Dark Backdrop */}
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setDeleteConfirmId(null)} />
          
          {/* Modal Content */}
          <div className="relative bg-[#1a1a1a] border border-white/10 p-6 rounded-2xl w-full max-w-[320px] text-center shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="w-12 h-12 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="text-red-500" size={24} />
            </div>
            
            <h3 className="text-white font-bold text-lg mb-2">Delete Comment?</h3>
            <p className="text-zinc-400 text-sm mb-6 leading-relaxed">
              This action is permanent and cannot be undone.
            </p>
            
            <div className="flex flex-col gap-2">
              <button 
                onClick={() => handleDeleteComment(deleteConfirmId)} 
                className="bg-red-900 hover:bg-red-700 text-white font-bold py-3 rounded-xl transition-colors text-sm"
              >
                Yes, Delete
              </button>
              <button 
                onClick={() => setDeleteConfirmId(null)} 
                className="text-zinc-500 hover:text-white font-bold py-2 transition-colors text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
     <ReportModal 
        isOpen={isReportModalOpen} 
        comment={comments.find(c => c.comment_id === reportedCommentId)} // Pass full object
        onClose={() => setIsReportModalOpen(false)} 
        onSubmit={handleReportSubmit} 
      />
    </div>
  );
}