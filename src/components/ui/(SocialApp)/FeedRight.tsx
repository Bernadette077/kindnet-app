'use client'
import React from 'react';
import { createClient } from '../../../../utils/supabase/client';

export default function FeedRight({ incomingRequests, onRequestHandled }: any) {
  const supabase = createClient();

  const handleAction = async (id: string, action: 'accept' | 'decline') => {
    const { error } = action === 'accept' 
      ? await supabase.from('friendships').update({ status: 'accepted' }).eq('id', id)
      : await supabase.from('friendships').delete().eq('id', id);

    if (!error) onRequestHandled(id);
  };

  return (
    <aside className="hidden xl:block w-[300px] shrink-0">
      <div className="sticky top-24 space-y-6">
        
        {/* Friend Requests */}
        <div className="bg-[#121212]/80 backdrop-blur-md rounded-2xl border border-gray-800 p-5">
          <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">
            Friend Requests ({incomingRequests.length})
          </h4>
          {incomingRequests.length > 0 ? (
            <div className="space-y-4">
              {incomingRequests.map((req: any) => (
                <div key={req.id} className="flex flex-col gap-3 border-b border-white/5 pb-3 last:border-0">
                  <div className="flex items-center gap-3">
                    <img src={req.profiles?.avatar_url || "https://i.pravatar.cc/150"} className="w-10 h-10 rounded-full object-cover" alt="" />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-xs text-white truncate">{req.profiles?.first_name}</h4>
                      <p className="text-gray-500 text-[10px]">@{req.profiles?.account_tag}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleAction(req.id, 'accept')} className="flex-1 py-1.5 bg-[#B620C4] text-[10px] font-bold rounded-lg">Confirm</button>
                    <button onClick={() => handleAction(req.id, 'decline')} className="flex-1 py-1.5 bg-zinc-800 text-[10px] font-bold rounded-lg">Delete</button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-600 text-[10px] italic">No pending requests</p>
          )}
        </div>

        {/* Suggestions Section - RESTORED */}
        <div className="bg-[#121212]/80 backdrop-blur-md rounded-2xl border border-gray-800 p-5">
          <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4 text-gray-400">Suggestions</h4>
          <div className="space-y-4">
            <SuggestionItem name="John Doe" handle="@john" />
            <SuggestionItem name="Bernard Yeap" handle="@BERNARD_YPC" />
          </div>
        </div>
      </div>
    </aside>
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