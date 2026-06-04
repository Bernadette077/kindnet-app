'use client'
import React, { useState, useEffect } from 'react';
import Navbar from "@/components/ui/(SocialApp)/Navbar";
import { useRouter } from 'next/navigation';
import { createClient } from '../../../../utils/supabase/client'; 
import { Search, ChevronLeft, MoreVertical, UserPlus, UserMinus, Loader2, Users, Sparkles } from 'lucide-react';
import {useToast} from "@/components/ui/(SocialApp)/ToastContext";

export default function FriendsPage() {
  const supabase = createClient();
  const router = useRouter();
  const triggerToast = useToast();

  const [profile, setProfile] = useState<any>(null);
  const [pendingRequests, setPendingRequests] = useState<any[]>([]);
  const [sentRequests, setSentRequests] = useState<any[]>([]);
  const [myFriends, setMyFriends] = useState<any[]>([]);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]); // New state for search
  const [loading, setLoading] = useState(true);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const initPage = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push('/login');
        return;
      }
      const userId = session.user.id;
      
      await Promise.all([
        fetchProfile(userId),
        fetchPendingRequests(userId),
        fetchSentRequests(userId),
        fetchFriends(userId),
        fetchSuggestions(userId),
        fetchAllUsers() // Fetch all users for global search
      ]);
      
      setLoading(false);
    };
    initPage();
  }, []);

  // --- DATABASE FUNCTIONS ---

  const fetchAllUsers = async () => {
    const { data } = await supabase.from('profiles').select('id, first_name, last_name, account_tag, avatar_url');
    if (data) setAllUsers(data);
  };

  const fetchProfile = async (userId: string) => {
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).single();
    if (data) setProfile(data);
  };

  const fetchFriends = async (userId: string) => {
    const { data, error } = await supabase
      .from('friendships')
      .select(`
        id,
        sender:profiles!friendships_sender_id_fkey(id, first_name, last_name, account_tag, avatar_url),
        receiver:profiles!friendships_receiver_id_fkey(id, first_name, last_name, account_tag, avatar_url)
      `)
      .eq('status', 'accepted')
      .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`);

    if (!error && data) {
      const friendsList = data.map((f: any) => ({
        friendshipId: f.id,
        ...(f.sender.id === userId ? f.receiver : f.sender)
      }));
      setMyFriends(friendsList);
    }
  };

  const fetchPendingRequests = async (userId: string) => {
    const { data, error } = await supabase
      .from('friendships')
      .select(`id, sender:profiles!friendships_sender_id_fkey(id, first_name, last_name, account_tag, avatar_url)`)
      .eq('receiver_id', userId)
      .eq('status', 'pending');

    if (!error) setPendingRequests(data || []);
  };

  const fetchSuggestions = async (userId: string) => {
    const { data: existing } = await supabase
      .from('friendships')
      .select('sender_id, receiver_id')
      .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`);

    const relatedIds = existing?.map(f => f.sender_id === userId ? f.receiver_id : f.sender_id) || [];
    relatedIds.push(userId);

    const { data } = await supabase
      .from('profiles')
      .select('*')
      .not('id', 'in', `(${relatedIds.join(',')})`)
      .limit(10);

    setSuggestions(data || []);
  };

  const handleAction = async (requestId: string, newStatus: 'accepted' | 'declined') => {
    if (newStatus === 'declined') {
      await supabase.from('friendships').delete().eq('id', requestId);
      setPendingRequests(prev => prev.filter(req => req.id !== requestId));
      triggerToast("Friend request declined.", "error"); // <--- ADDED
      fetchSuggestions(profile.id); 
    } else {
      await supabase.from('friendships').update({ status: 'accepted' }).eq('id', requestId);
      setPendingRequests(prev => prev.filter(req => req.id !== requestId));
      triggerToast("You are now friends!", "success"); // <--- ADDED
      fetchFriends(profile.id);
    }
  };

  const unfriend = async (friendshipId: string) => {
    const { error } = await supabase.from('friendships').delete().eq('id', friendshipId);
    if (!error) {
      triggerToast("Friend succesfully removed.", "success"); // <--- ADDED
      setMyFriends(prev => prev.filter(f => f.friendshipId !== friendshipId));
      setActiveMenu(null);
      fetchSuggestions(profile.id);
    }
  };

  const fetchSentRequests = async (userId: string) => {
    const { data, error } = await supabase
      .from('friendships')
      .select(`id, receiver:profiles!friendships_receiver_id_fkey(id, first_name, last_name, account_tag, avatar_url)`)
      .eq('sender_id', userId)
      .eq('status', 'pending');

    if (!error) setSentRequests(data || []);
  };

  const handleCancelRequest = async (requestId: string) => {
    const { error } = await supabase.from('friendships').delete().eq('id', requestId);
    if (!error) {
      triggerToast("Friend request cancelled.", "success"); // <--- ADDED
      setSentRequests(prev => prev.filter(req => req.id !== requestId));
      fetchSuggestions(profile.id);
    }
  };

  const sendFriendRequest = async (receiverId: string) => {
    const { error } = await supabase.from('friendships').insert([
      { sender_id: profile.id, receiver_id: receiverId, status: 'pending' }
    ]);

    if (!error) {
      triggerToast("Friend request sent successfully!", "success"); // <--- ADDED
      setSuggestions(prev => prev.filter(s => s.id !== receiverId));
      fetchSentRequests(profile.id);
    } else {
      triggerToast("Failed to send request.", "error"); // <--- ADDED
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center">
      <Loader2 className="animate-spin text-[#B620C4]" size={40} />
    </div>
  );

  // SEARCH LOGIC: Filter from allUsers, exclude yourself
  const filteredResults = searchQuery.length > 0 
    ? allUsers.filter(user => {
        const fullName = `${user.first_name} ${user.last_name}`.toLowerCase();
        const tag = user.account_tag?.toLowerCase() || '';
        const query = searchQuery.toLowerCase();
        return (fullName.includes(query) || tag.includes(query)) && user.id !== profile?.id;
      })
    : [];

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans relative overflow-x-hidden">
      
      {/* --- AMBIENT BACKGROUND ORBS --- */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-40%] left-[-10%] w-[700px] h-[700px] bg-[#B620C4] opacity-[0.5] blur-[120px] rounded-full" />
        <div className="absolute bottom-[-40%] right-[-10%] w-[1000px] h-[500px] bg-purple-900 opacity-[0.5] blur-[100px] rounded-full" />
      </div>

      <div className="relative z-10">
        <Navbar />
        <div className="max-w-[1400px] mx-auto pt-24 pb-10 px-4 flex flex-row justify-center gap-8">
          
          <aside className="hidden lg:block w-[280px] shrink-0">
              <div className="sticky top-24 bg-[#1a1a1a] backdrop-blur-md rounded-2xl border border-gray-600 p-6 text-center shadow-2xl">

              {/* --- NEW TITLE ADDED HERE --- */}
              <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-white mb-4">
                Social Overview
              </h4>
  
              {/* --- PULSING PROFILE SECTION START --- */}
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

              {/* --- PULSING PROFILE SECTION END --- */}
              <h3 className="font-bold text-lg">{profile?.first_name} {profile?.last_name}</h3>
              {/* <p className="text-gray-400 text-sm mb-6">@{profile?.account_tag || 'user'}</p> */}
              <p className="text-gray-400 text-[10px] italic mt-1 font-medium tracking-wide mb-4">
                Your Social Network
              </p>
             
              <div className="flex justify-around mb-6 py-4 border-y border-white/5">
                <div>
                  <p className="text-white font-bold text-sm">{myFriends.length}</p>
                  <p className="text-[10px] text-gray-400 uppercase font-bold tracking-widest">Friends</p>
                </div>
                <div>
                  <p className="text-white font-bold text-sm">{pendingRequests.length}</p>
                  <p className="text-[10px] text-gray-400 uppercase font-bold tracking-widest">Requests</p>
                </div>
              </div>

              <button 
                onClick={() => router.push('/feeds')} 
                className="w-full py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-xl font-bold transition-all border border-white/10 text-[10px] uppercase tracking-widest"
              >
                Back to Home
              </button>
            </div>
          </aside>

          {/* SOCIAL STATS - Now matches Kindness Page Layout */}
              {/* <div className="space-y-4 pt-4 border-t border-white/5">
                <div className="flex justify-between items-center text-[11px]">
                  <span className="text-gray-500 font-bold uppercase tracking-widest">Friends</span>
                  <span className="text-white font-black">{myFriends.length}</span>
                </div>
                <div className="flex justify-between items-center text-[11px]">
                  <span className="text-gray-500 font-bold uppercase tracking-widest">Pending</span>
                  <span className="text-white font-black">{pendingRequests.length} Requests</span>
                </div>
              </div> */}

          <main className="w-full max-w-[650px] space-y-8">
            <div className="bg-[#1a1a1a] backdrop-blur-md rounded-2xl border border-gray-600 p-5 shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#B620C4] to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative py-1 px- center">
                <h1 className="text-3xl font-black tracking-tight flex items-center justify-center gap-3 ">
                  Connect with a Friend<Sparkles className="text-[#B620C4]" size={24} />
                </h1>
                <p className="text-gray-400 text-center text-sm mt-1">Discover new people and manage your friend requests.</p>
              </div>
              <div className="relative max-w-[700px] mx-auto mt-4">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Search className="text-gray-600 group-focus-within:text-[#B620C4] transition-colors" size={16} />
                </div>
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name or @tag..." 
                  className="w-full bg-black/40 border border-white/5 rounded-xl py-3 pl-11 pr-4 outline-none focus:border-[#B620C4]/30 focus:bg-black/60 transition-all text-sm placeholder:text-gray-400"
                />
              </div>
            </div>

            {searchQuery.length > 0 ? (
              /* SEARCH RESULTS SECTION */
              <section className="animate-in fade-in zoom-in-95 duration-300">
                <div className="flex items-center justify-between mb-4 px-2">
                  <h4 className="text-[10px] font-black text-[#B620C4] uppercase tracking-[0.2em]">Search Results ({filteredResults.length})</h4>
                </div>
                <div className="grid grid-cols-1 gap-3">
                  {filteredResults.length > 0 ? (
                    filteredResults.map((person) => {
                      const isFriend = myFriends.some(f => f.id === person.id);
                      const isSent = sentRequests.some(r => r.receiver.id === person.id);
                      const isIncoming = pendingRequests.some(r => r.sender.id === person.id);

                      return (
                        <FriendListRow 
                          key={person.id} 
                          name={`${person.first_name} ${person.last_name}`} 
                          tag={person.account_tag} 
                          avatar={person.avatar_url}
                          isFriend={isFriend}
                          isSent={isSent}
                          isIncoming={isIncoming}
                          onAdd={() => sendFriendRequest(person.id)}
                          onCancel={() => {
                            const req = sentRequests.find(r => r.receiver.id === person.id);
                            if (req) handleCancelRequest(req.id);
                          }}
                          onClick={() => router.push(`/profile/${person.id}`)}
                        />
                      );
                    })
                  ) : (
                    <div className="text-center py-10 bg-[#121212]/40 rounded-2xl border border-dashed border-gray-800">
                      <p className="text-gray-600 text-xs">No users found matching "{searchQuery}"
                      </p>
                    </div>
                  )}
                </div>
              </section>
            ) : (
              /* DISCOVERY MODE */
              <>
                {sentRequests.length > 0 && (
                  <section className="animate-in fade-in slide-in-from-top-4 duration-500 mb-8">
                    <div className="flex items-center justify-between mb-4 px-2">
                      <h4 className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Sent Requests ({sentRequests.length})</h4>
                    </div>
                    <div className="space-y-3">
                      {sentRequests.map((req) => (
                        <div key={req.id} className="bg-[#121212]/60 border border-white/5 rounded-2xl p-4 flex items-center justify-between transition-all">
                          <div className="flex items-center gap-4 cursor-pointer" onClick={() => router.push(`/profile/${req.receiver.id}`)}>
                            <img src={req.receiver?.avatar_url || "https://i.pravatar.cc/150"} className="w-12 h-12 rounded-full object-cover border border-white/10" alt="" />
                            <div>
                              <h4 className="font-bold text-sm text-white">{req.receiver?.first_name} {req.receiver?.last_name}</h4>
                              <p className="text-gray-500 text-[10.5px]">Waiting for response...</p>
                            </div>
                          </div>
                          <button 
                            onClick={() => handleCancelRequest(req.id)}
                            className="group relative px-5 py-2 min-w-[130px] bg-white/5 text-white text-[10px] font-black uppercase tracking-widest rounded-lg border border-white/5 hover:bg-red-500/10 hover:text-red-500 transition-all overflow-hidden"
                          >
                            <span className="block group-hover:hidden">Requested</span>
                            <span className="hidden group-hover:block transition-all duration-200">Cancel Request?</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                <section className="space-y-4">
                  <div className="flex items-center justify-between mb-4 px-2">
                    <h4 className="text-[10px] font-black text-gray-300 uppercase tracking-[0.2em]">People You May Know</h4>
                  </div>
                  <div className="grid grid-cols-1 gap-3">
                    {suggestions.map((person) => (
                      <FriendListRow 
                        key={person.id} 
                        name={`${person.first_name} ${person.last_name}`} 
                        tag={person.account_tag} 
                        avatar={person.avatar_url}
                        onAdd={() => sendFriendRequest(person.id)}
                        onClick={() => router.push(`/profile/${person.id}`)}
                      />
                    ))}
                  </div>
                </section>
              </>
            )}
          </main>

          <aside className="hidden xl:block w-[320px] shrink-0">
            <div className="bg-[#1a1a1a] backdrop-blur-md rounded-2xl border border-gray-600 p-5 shadow-2xl mb-5">
              <h4 className="text-xs font-bold text-gray-300 uppercase tracking-widest mb-4">
                Friend Requests ({pendingRequests.length})
              </h4>
              
              {pendingRequests.length > 0 ? (
                <div className="space-y-4">
                  {pendingRequests.map((request) => (
                    <div key={request.id} className="flex flex-row items-center justify-between gap-2 border-b border-white/5 pb-3 last:border-0">
                      <div className="flex items-center gap-2 min-w-0">
                        <img src={request.sender?.avatar_url || "https://i.pravatar.cc/150"} className="w-10 h-10 rounded-full object-cover border border-gray-800" alt="" />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-xs text-white truncate">{request.sender?.first_name}</h4>
                          <p className="text-gray-500 text-[10px] truncate">@{request.sender?.account_tag}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => handleAction(request.id, 'accepted')} className="flex-1 py-1.5 px-3 bg-[#B620C4] text-[9.5px] font-bold rounded-lg hover:bg-[#8e1a99] transition-colors">Accept</button>
                        <button onClick={() => handleAction(request.id, 'declined')} className="flex-1 py-1.5 px-3 bg-zinc-800 text-[9.5px] font-bold rounded-lg hover:bg-zinc-700 transition-colors">Decline</button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-400 text-[10px] italic">No pending requests</p>
              )}
            </div>

            <div className="sticky top-24 bg-[#1a1a1a]/80 backdrop-blur-md rounded-2xl border border-gray-600 p-6 shadow-2xl">
              <h4 className="text-xs font-bold text-gray-200 uppercase tracking-widest mb-4">
                Friend List ({myFriends.length})
              </h4>
              <div className="space-y-5">
                {myFriends.length > 0 ? myFriends.map((friend) => (
                  <div key={friend.id} className="flex items-center justify-between group relative">
                    <div className="flex items-center gap-3 cursor-pointer" onClick={() => router.push(`/profile/${friend.id}`)}>
                      <img src={friend.avatar_url || `https://i.pravatar.cc/150?u=${friend.account_tag}`} className="w-9 h-9 rounded-full object-cover border border-white/10 group-hover:border-[#B620C4]/50 transition-colors" alt="" />
                      <div className="min-w-0">
                        <p className="text-[12px] font-bold text-white truncate">{friend.first_name}</p>
                        <p className="text-[10px] text-gray-600">@{friend.account_tag}</p>
                      </div>
                    </div>
                    <div className="relative">
                      <button onClick={() => setActiveMenu(activeMenu === friend.id ? null : friend.id)} className="p-1.5 text-gray-300 hover:text-white rounded-lg transition-colors">
                        <MoreVertical size={16} />
                      </button>
                      {activeMenu === friend.id && (
                        <div className="absolute right-0 mt-2 w-32 bg-[#1a1a1a] border border-white/10 rounded-xl shadow-xl z-50 py-1 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                          <button onClick={() => unfriend(friend.friendshipId)} className="w-full px-4 py-2 text-[10px] font-bold text-red-400 hover:bg-red-500/10 flex items-center gap-2 transition-colors">
                            <UserMinus size={12} /> Unfriend
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )) : (
                  <p className="text-[10px] text-gray-600 italic">No friends yet.</p>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

function FriendListRow({ name, tag, avatar, isFriend, isSent, isIncoming, onAdd, onCancel, onClick }: any) {
  return (
    <div className="bg-[#1a1a1a] backdrop-blur-sm border border-gray-700 rounded-2xl p-4 flex items-center justify-between hover:bg-[#1a1a1a] transition-all group shadow-sm">
      <div className="flex items-center gap-4 cursor-pointer" onClick={onClick}>
        <div className="relative">
          <img src={avatar || `https://i.pravatar.cc/150?u=${tag}`} className="w-12 h-12 rounded-full object-cover border border-white/10 group-hover:border-[#B620C4] transition-all" alt={name} />
        </div>
        <div>
          <h4 className="font-bold text-sm text-white group-hover:text-[#B620C4] transition-colors">{name}</h4>
          <p className="text-gray-500 text-[11px] lowercase">@{tag}</p>
        </div>
      </div>
      <div className="flex gap-2">
        {isFriend ? (
          <span className="px-5 py-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest border border-white/5 rounded-lg bg-white/5">Friends</span>
        ) : isSent ? (
          <button 
            onClick={onCancel}
            className="group/btn relative px-5 py-2 min-w-[120px] bg-white/5 text-white text-[10px] font-black uppercase tracking-widest rounded-lg border border-white/5 hover:bg-red-500/10 hover:text-red-500 transition-all overflow-hidden"
          >
            <span className="block group-hover/btn:hidden transition-all duration-200">Requested</span>
            <span className="hidden group-hover/btn:block transition-all duration-200">Cancel?</span>
          </button>
        ) : isIncoming ? (
          <span className="px-5 py-2 text-[10px] font-bold text-white uppercase tracking-widest border border-white/10 rounded-lg bg-zinc-800">Pending</span>
        ) : (
          <button 
            onClick={onAdd}
            className="group/btn relative px-5 py-2 min-w-[120px] bg-white/5 text-white text-[10px] font-black uppercase tracking-widest rounded-lg border border-white/5 hover:bg-[#B620C4] transition-all overflow-hidden"
          >
            <span className="flex items-center gap-2 group-hover/btn:hidden transition-all duration-200">
              <UserPlus size={12} /> Add Friend
            </span>
            <span className="hidden group-hover/btn:block transition-all duration-200">Send Request?</span>
          </button>
        )}
      </div>
    </div>
  );
}