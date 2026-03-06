import { useState, useEffect } from 'react';
import { createClient } from '../../../../utils/supabase/client';
import { Heart, MessageCircle, Bookmark, MoreHorizontal, Image as ImageIcon, X } from 'lucide-react';

interface PostCardProps {
  post_id: string;
  author: string;
  username: string;
  timestamp: string;
  caption: string;
  image?: string;
  likes: number;
  comments: number;
  onOpenComments: () => void;
}

export default function PostCard({
  post_id,
  author,
  username,
  timestamp,
  caption,
  image,
  likes,
  comments,
  onOpenComments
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

  // 2. Add this inside your PostCard component
    useEffect(() => {
    const fetchLikeData = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        
        // 1. Get the TOTAL count of likes for this post
        const { count, error: countError } = await supabase
        .from('likes')
        .select('*', { count: 'exact', head: true })
        .eq('post_id', post_id);

        if (!countError) setLocalLikes(count || 0);

        // 2. Check if THIS user liked it
        if (user) {
        const { data } = await supabase
            .from('likes')
            .select('id')
            .eq('post_id', post_id)
            .eq('user_id', user.id)
            .maybeSingle();
        
        if (data) setIsLiked(true);
        }
    };

    fetchLikeData();
    }, [post_id]);

    const handleLike = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return alert("Please log in!");

    if (isLiked) {
        // UNLIKE
        const { error } = await supabase
        .from('likes')
        .delete()
        .eq('post_id', post_id)
        .eq('user_id', user.id);

        if (!error) {
        // Use Math.max to ensure we never go below 0
        setLocalLikes(prev => Math.max(0, prev - 1));
        setIsLiked(false);
        }
    } else {
        // LIKE
        const { error } = await supabase
        .from('likes')
        .insert({ post_id, user_id: user.id });

        if (!error) {
        setLocalLikes(prev => prev + 1);
        setIsLiked(true);
        }
    }
    };

  const handleSaveEdit = async () => {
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
      setIsEditing(false);
      setNewImageFile(null);
      window.location.reload();
    } catch (err) {
      alert("Error updating post");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="bg-[#121212]/80 backdrop-blur-md rounded-2xl border border-gray-800 overflow-hidden shadow-xl hover:border-gray-700 transition-colors relative mb-6">
      
      {/* HEADER SECTION */}
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#B620C4]/20 border border-[#B620C4]/30 overflow-hidden">
            <img src={`https://i.pravatar.cc/150?u=${author}`} alt="" className="w-full h-full object-cover" />
          </div>
          <div className="flex flex-col">
            <h4 className="font-bold text-sm text-white leading-tight">{author}</h4>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-gray-500 text-xs font-medium">{username}</span>
              <span className="text-gray-600 text-[10px]">•</span>
              <span className="text-gray-500 text-[10px]">{timestamp}</span>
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
                <button className="w-full text-left px-4 py-2 text-xs text-gray-300 hover:bg-[#B620C4] hover:text-white transition-colors" onClick={() => { setIsEditing(true); setShowMenu(false); }}>
                  Edit Post
                </button>
                <button className="w-full text-left px-4 py-2 text-xs text-red-500 hover:bg-red-500/10 transition-colors">Delete Post</button>
                <div className="border-t border-gray-800 my-1"></div>
                <button className="w-full text-left px-4 py-2 text-xs text-gray-500 hover:text-white" onClick={() => setShowMenu(false)}>Back</button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* CONTENT AREA */}
      <div className="px-4 pb-4">
        {isEditing ? (
          <div className="space-y-3">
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
            {caption && <p className="text-sm text-gray-200 leading-relaxed font-medium mb-3">{editedCaption}</p>}
            {imagePreview && (
              <div className="relative -mx-4 border-y border-white/5">
                <img src={imagePreview} className="w-full h-auto max-h-[600px] object-cover" alt="Post content" />
              </div>
            )}
          </>
        )}
      </div>

      {/* INTERACTION SECTION (Only show if not editing) */}
      {!isEditing && (
        <div className="p-4 pt-2">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-5">
              <Heart 
                size={22} 
                onClick={handleLike}
                className={`transition-all duration-300 ${isLiked ? 'text-red-500 fill-red-500 scale-110' : 'text-gray-400 hover:text-red-500'}`} 
              />
              <MessageCircle size={22} className="hover:text-[#B620C4] text-gray-400 cursor-pointer transition-colors" onClick={onOpenComments} />
            </div>
            <Bookmark size={22} className="hover:text-white text-gray-400 cursor-pointer transition-colors" />
          </div>
          <p className="text-sm font-bold mb-1 text-white">{localLikes} likes</p>
          <p className="text-xs text-gray-500 cursor-pointer hover:underline hover:text-[#B620C4] transition-colors" onClick={onOpenComments}>
            View all {comments} comments
          </p>
        </div>
      )}
    </div>
  );
}