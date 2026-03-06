import { Heart, MessageCircle, Bookmark, MoreHorizontal } from 'lucide-react';

export default function PostCard({ author, timestamp, caption, image, likes, comments, onOpenComments }: any) {
  return (
    <div className="bg-[#121212]/80 backdrop-blur-md rounded-2xl border border-gray-800 overflow-hidden shadow-xl hover:border-gray-700 transition-colors">
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#B620C4]/20 border border-[#B620C4]/30 overflow-hidden">
            <img src={`https://i.pravatar.cc/150?u=${author}`} alt="" className="w-full h-full object-cover" />
          </div>
          <div>
            <p className="text-sm font-bold text-white">{author}</p>
            {timestamp && <p className="text-[10px] text-[#B620C4] font-bold uppercase tracking-tight">{timestamp}</p>}
          </div>
        </div>
        <MoreHorizontal className="text-gray-500 hover:text-white cursor-pointer transition-colors" size={20} />
      </div>

      {caption && <p className="px-4 pb-4 text-sm text-gray-300 leading-relaxed font-medium">{caption}</p>}

      {image && (
        <div className="relative border-y border-white/5">
          <img src={image} className="w-full h-auto max-h-[600px] object-cover" alt="Post content" />
        </div>
      )}

      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-5">
            <Heart size={22} className="hover:text-red-500 text-gray-400 cursor-pointer transition-colors" />
            <MessageCircle size={22} className="hover:text-[#B620C4] text-gray-400 cursor-pointer transition-colors" onClick={onOpenComments} />
          </div>
          <Bookmark size={22} className="hover:text-white text-gray-400 cursor-pointer transition-colors" />
        </div>
        <p className="text-sm font-bold mb-1 text-white">{likes} likes</p>
        <p className="text-xs text-gray-500 cursor-pointer hover:underline hover:text-[#B620C4] transition-colors" onClick={onOpenComments}>
          View all {comments} comments
        </p>
      </div>
    </div>
  );
}