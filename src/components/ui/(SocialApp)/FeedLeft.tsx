'use client'
import React from 'react';
import { useRouter } from 'next/navigation';

export default function FeedLeft({ profile, userDisplayName, postsCount }: any) {
  const router = useRouter();
  
  return (
    <aside className="hidden lg:block w-[280px] shrink-0">
      <div className="sticky top-24 bg-[#121212]/80 backdrop-blur-md rounded-2xl border border-gray-800 p-6 text-center">
        <div className="relative inline-block mb-4">
          <img 
            src={profile?.avatar_url || "https://wallpaperaccess.com/full/1128330.jpg"} 
            className="w-20 h-20 rounded-full mx-auto object-cover border-2 border-[#B620C4] p-1 mb-0" 
            alt="Profile" 
          />
        </div>

        <h3 className="font-bold text-lg">
          {profile?.first_name || profile?.last_name 
            ? `${profile.first_name || ''} ${profile.last_name || ''}`.trim() 
            : userDisplayName}
        </h3>
        <p className="text-gray-400 text-sm mb-4">
          @{profile?.account_tag || 'user'}
        </p>

        <div className="flex justify-around px-2 mb-6 border-t border-white/5 py-4">
          <div className="text-center">
            <p className="font-bold text-white">482</p>
            <p className="text-gray-500 text-[10px] uppercase font-bold tracking-widest">Friends</p>
          </div>
          <div className="text-center">
            <p className="font-bold text-white">{postsCount}</p>
            <p className="text-gray-500 text-[10px] uppercase font-bold tracking-widest">Posts</p>
          </div>
        </div>

        <p className="text-gray-400 text-sm mb-6 px-2 italic font-medium">
          "{profile?.bio || "New Bio"}"
        </p>

        <button 
          onClick={() => router.push('/profile')} 
          className="w-full py-2.5 bg-[#B620C4] hover:bg-[#8e1a99] text-white rounded-xl font-bold transition-all active:scale-95 shadow-lg shadow-[#B620C4]/20"
        >
          Profile
        </button>
      </div>
    </aside>
  );
}