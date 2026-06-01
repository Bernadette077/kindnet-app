'use client'
import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link'; 
import { usePathname, useRouter } from 'next/navigation'; 
import { Home, Heart, Bell, User, BarChart2, Settings, Search, X, Loader2, Trash2, Check, UserMinus, ChevronRight, UserPlus } from 'lucide-react';
import { createClient } from '../../../../utils/supabase/client'
import { formatDistanceToNowStrict } from 'date-fns';

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  const [activeDrawer, setActiveDrawer] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  
  // NEW: State for search history
  const [history, setHistory] = useState<any[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const [notifications, setNotifications] = useState<any[]>([]);
  const [isNotifLoading, setIsNotifLoading] = useState(false);

  const [unreadCount, setUnreadCount] = useState(0);
  const channelRef = useRef<any>(null);

  // Load history and notifications on mount or route change
  useEffect(() => {
    // Whenever the pathname or userId changes, just fetch the data.
    // This does NOT touch the Supabase channels.
    if (userId) {
      fetchNotifications(userId);
    } else {
      // If we don't have a userId yet, go get it
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session) {
          setUserId(session.user.id);
          fetchNotifications(session.user.id);
        }
      });
    }
  }, [pathname, userId]);

  // 2. EFFECT: Handle Realtime Connection (Runs ONCE)
  useEffect(() => {
    let isMounted = true;
    let activeChannel: any = null;

    const setupRealtime = async () => {
    const { data: { session } } = await supabase.auth.getSession();
      
    if (session && isMounted) {
      const id = session.user.id;
        
      // Safety net for Next.js Fast Refresh: 
      // Remove any leftover channels with this exact name before creating a new one
      supabase.getChannels().forEach((ch) => {
        if (ch.topic === `realtime:notifs-${id}`) {
          supabase.removeChannel(ch);
        }
      });

      activeChannel = supabase.channel(`notifs-${id}`);

      activeChannel
        .on('postgres_changes', { 
          event: '*', 
          schema: 'public', 
          table: 'notifications' 
        }, (payload: any) => {
          if (isMounted) {
            if (payload.eventType === 'DELETE') {
              // When deleted, just refresh the list. 
              // Do NOT increment the count.
              fetchNotifications(id);
            } else if (payload.eventType === 'INSERT') {
              // Only increment if it's a new notification for this user
              if (payload.new && payload.new.user_id === id) {
                setUnreadCount(prev => prev + 1);
                fetchNotifications(id);
              }
            } else {
              // For updates or other events, just refresh
              fetchNotifications(id);
            }
          }
        })
        .on('postgres_changes', {
          event: 'INSERT',
          schema: 'public',
          table: 'friendships',
          filter: `receiver_id=eq.${id}`
        }, () => {
          if (isMounted) fetchNotifications(id);
        })
        .subscribe();
      }
    };

    setupRealtime();

    return () => {
      isMounted = false;
      if (activeChannel) {
        supabase.removeChannel(activeChannel);
      }
    };
  }, []);// <-- Forces a clean fetch every time you change pages!

 // --- NOTIFICATION LOGIC ---
  const fetchNotifications = async (currUserId: string) => {
    setIsNotifLoading(true);

    // 1. Fetch data
    const { data: friendReqs } = await supabase
      .from('friendships')
      .select('sender_id, status, profiles:sender_id(id, account_tag, first_name, last_name, avatar_url)')
      .eq('receiver_id', currUserId)
      .eq('status', 'pending');

    const { data: generalNotifs } = await supabase
      .from('notifications')
      .select('id, type, message, sender_id, target_id, metadata, created_at, profiles:sender_id(account_tag, avatar_url)')
      .eq('user_id', currUserId)
      .order('created_at', { ascending: false });

    // 2. GROUPING LOGIC (Updated to store full profiles for avatars)
    const grouped = (generalNotifs || []).reduce((acc: any, n: any) => {
      // Only group 'like' type notifications
      const key = n.type === 'like' ? `like-${n.target_id}` : `other-${n.id}`;
      
      if (!acc[key]) {
        // Create the group and start the senders array
        acc[key] = { ...n, count: 1, senders: [n.profiles] };
      } else if (n.type === 'like') {
        acc[key].count += 1;
        // Avoid duplicate avatars for the same person
        const exists = acc[key].senders.find((s: any) => s?.account_tag === n.profiles?.account_tag);
        if (!exists && n.profiles) {
          acc[key].senders.push(n.profiles);
        }
      }
      return acc;
    }, {});

    const combined = [
      ...(friendReqs || []).map(f => ({ ...f, isFriendRequest: true })),
      ...Object.values(grouped)
    ].sort((a: any, b: any) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());

    setNotifications(combined);
    setIsNotifLoading(false);
  };

  const handleAccept = async (senderId: string) => {
    const { error } = await supabase
      .from('friendships')
      .update({ status: 'accepted' })
      .eq('sender_id', senderId)
      .eq('receiver_id', userId);

    if (!error) {
      setNotifications(prev => prev.filter(n => n.sender_id !== senderId));
    }
  };

  const handleDecline = async (senderId: string) => {
    const { error } = await supabase
      .from('friendships')
      .delete()
      .eq('sender_id', senderId)
      .eq('receiver_id', userId);

    if (!error) {
      setNotifications(prev => prev.filter(n => n.sender_id !== senderId));
    }
  };

  // --- SEARCH & HISTORY LOGIC ---
  const addToHistory = (user: any) => {
    if (!userId) return;
    const filteredHistory = history.filter(item => item.id !== user.id);
    const newHistory = [user, ...filteredHistory].slice(0, 5);
    setHistory(newHistory);
    localStorage.setItem(`kindnet_search_history_${userId}`, JSON.stringify(newHistory));
    router.push(`/profile/${user.id}`);
    setActiveDrawer(null);
    setSearchQuery('');
  };

  const clearHistory = () => {
    setHistory([]);
    if (userId) localStorage.removeItem(`kindnet_search_history_${userId}`);
  };

  // Real-time search logic
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (searchQuery.trim()) {
        performSearch();
      } else {
        setSearchResults([]);
      }
    }, 300);
    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const performSearch = async () => {
    setIsSearching(true);
    const { data, error } = await supabase
      .from('profiles')
      .select('id, first_name, last_name, account_tag, avatar_url')
      .or(`first_name.ilike.%${searchQuery}%,last_name.ilike.%${searchQuery}%,account_tag.ilike.%${searchQuery}%`)
      .limit(5);

    if (!error) setSearchResults(data || []);
    setIsSearching(false);
  };

 const handleLogout = async () => {
    await supabase.auth.signOut();
    localStorage.removeItem(`kindnet_search_history_${userId}`);
    router.push('/login');
  };

  const activeColor = "text-[#B620C4]";
  const inactiveColor = "text-gray-400 hover:text-white";

  return (
    <>
    <div className="text-white">

      {/* --- TOP NAVIGATION BAR --- */}
      <header className="fixed top-0 w-full h-16 bg-black border-b border-gray-800 z-50 px-4 md:px-8 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold tracking-tight">KindNet.</h1>
        </div>

        {/* CENTER NAV ICONS */}
        <nav className="absolute left-1/2 -translate-x-1/2 flex items-center gap-5 sm:gap-5 md:gap-8 transition-all duration-300">
          
          <Link href="/feeds">
            <Home 
              /* UPDATED LOGIC: Only purple if on /feeds AND no drawer is open */
              className={`${(pathname === '/feeds' || pathname === '/') && !activeDrawer ? activeColor : inactiveColor} cursor-pointer transition-colors`} 
              size={24} 
            />
          </Link>
          
          <Link href="/friend">
            <UserPlus 
              /* UPDATED LOGIC: Only purple if on /feeds AND no drawer is open */
              className={`${(pathname === '/friend' || pathname === '/') && !activeDrawer ? activeColor : inactiveColor} cursor-pointer transition-colors`} 
              size={24} 
            />
          </Link>

          <Link href="/kindness">
            <Heart 
              /* UPDATED LOGIC: Only purple if on /feeds AND no drawer is open */
              className={`${(pathname === '/kindness' || pathname === '/') && !activeDrawer ? activeColor : inactiveColor} cursor-pointer transition-colors`} 
              size={24} 
            />
          </Link>

          <Link href="/analytics">
            <BarChart2 
              /* UPDATED LOGIC: Only purple if on /feeds AND no drawer is open */
              className={`${(pathname === '/analytics' || pathname === '/') && !activeDrawer ? activeColor : inactiveColor} cursor-pointer transition-colors`} 
              size={24} 
            />
          </Link>

          <Link href="/profile">
            <User
              /* UPDATED LOGIC: Only purple if on /feeds AND no drawer is open */
              className={`${(pathname === '/profile' || pathname === '/') && !activeDrawer ? activeColor : inactiveColor} cursor-pointer transition-colors`} 
              size={24} 
            />
          </Link>
        </nav>

        
      <div className="flex items-center gap-4 relative"> {/* Added relative */}

          <button 
            onClick={() => setActiveDrawer(activeDrawer === 'notifications' ? null : 'notifications')}
            className={`${activeDrawer === 'notifications' ? activeColor : inactiveColor} transition-all hover:scale-110`}
          >
            <div className="relative cursor-pointer" onClick={() => setActiveDrawer('notifications')}>
            <Bell size={24} />
              {unreadCount > 0 && (
                <div className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-bold min-w-[18px] h-[18px] flex items-center justify-center rounded-full px-1 border-2 border-[#0a0a0a]">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </div>
              )}
            </div>
          </button>

          <button 
          onClick={() => setActiveDrawer(activeDrawer === 'search' ? null : 'search')}
          className={`fixed bottom-8 right-8 w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 z-50 
            ${activeDrawer === 'search' 
              ? 'bg-purple-600 scale-90 shadow-[0_0_20px_rgba(160,32,240,0.6)] border-2 border-white/5' 
              : 'bg-[#1a1a1a] hover:[#B620C4]  hover:scale-110 shadow-lg border border-white/30'
            }`}
        >
          <Search 
            size={24} 
            className={activeDrawer === 'search' ? 'text-white' : 'text-gray-400'} 
          />
        </button>

          

          {/* <button 
            onClick={() => setActiveDrawer(activeDrawer === 'search' ? null : 'search')}
            className={`${activeDrawer === 'search' ? activeColor : inactiveColor} transition-all hover:scale-110`}
          >
            <Search size={24} />
          </button> */}

          <button 
            onClick={() => setIsSettingsOpen(!isSettingsOpen)}
            className={`p-2 rounded-full transition-all ${isSettingsOpen ? 'bg-gray-800 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-800'}`}
            title="Settings"
          >
            <Settings size={22} />
          </button>

          {/* --- SETTINGS DROPDOWN --- */}
          {isSettingsOpen && (
            <>
              {/* Invisible backdrop to close dropdown when clicking outside */}
              <div 
                className="fixed inset-0 z-10" 
                onClick={() => setIsSettingsOpen(false)} 
              />
              
              <div className="absolute right-0 top-12 w-48 bg-[#0a0a0a] border border-gray-800 rounded-xl shadow-2xl z-20 py-2 animate-in fade-in zoom-in duration-200">
                {/* <div className="px-4 py-2 border-b border-gray-800 mb-2">
                  <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Account</p>
                </div> */}
                
                <button 
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 text-xs text-red-500 hover:bg-red-500/10 transition-colors group"
                >
                  <Trash2 size={16} className="group-hover:scale-110 transition-transform" />
                  <span className="font-bold">Log Out</span>
                </button>
              </div>
            </>
          )}
      </div>

      {/* --- SEARCH DRAWER --- */}
        <div className={`fixed top-0 left-0 h-full w-[400px] bg-[#0a0a0a] border-r border-gray-800 z-[60] transition-transform duration-300 ease-in-out transform ${activeDrawer === 'search' ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="p-6 pt-20">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-bold">Search</h2>
              <button onClick={() => { setActiveDrawer(null); setSearchQuery(''); }}><X size={20} className="text-gray-500 hover:text-white" /></button>
            </div>
            
            <div className="relative mb-6">
              <Search className="absolute left-3 top-2.5 text-gray-600" size={16} />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name or @tag..." 
                className="w-full bg-[#141414] rounded-xl py-3 pl-10 pr-4 text-sm focus:outline-none border border-white/5 focus:border-[#B620C4]/50 transition-all" 
              />
              {isSearching && <Loader2 className="absolute right-3 top-3 animate-spin text-[#B620C4]" size={16} />}
            </div>

            <div className="space-y-4">
               {/* SHOW RECENT SEARCHES ONLY IF INPUT IS EMPTY */}
               {!searchQuery && history.length > 0 && (
                 <>
                   <div className="flex justify-between items-center px-1">
                     <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Recent</p>
                     <button onClick={clearHistory} className="text-[10px] text-[#B620C4] font-bold hover:underline">Clear all</button>
                   </div>
                   {history.map((user) => (
                     <UserRow key={`hist-${user.id}`} user={user} onClick={() => addToHistory(user)} />
                   ))}
                 </>
               )}

               {/* SHOW SEARCH RESULTS IF TYPING */}
               {searchQuery && (
                 <>
                   <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest px-1">
                     {searchResults.length > 0 ? 'Results' : 'No users found'}
                   </p>
                   {searchResults.map((user) => (
                     <UserRow key={`res-${user.id}`} user={user} onClick={() => addToHistory(user)} />
                   ))}
                 </>
               )}
            </div>
          </div>
        </div>

      {/* --- NOTIFICATIONS DRAWER --- */}
      <div className={`fixed top-0 left-0 h-full w-[400px] bg-[#0a0a0a] border-r border-gray-800 z-[60] transition-transform duration-300 ease-in-out transform ${activeDrawer === 'notifications' ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 pt-20">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold">Notifications</h2>
            <button onClick={() => setActiveDrawer(null)}>
              <X size={20} className="text-gray-500 hover:text-white" />
            </button>
          </div>

          {/* Follow Requests Section Header (Only shows if there are notifications) */}
          {notifications.length > 0 && (
            <div className="flex items-center justify-between p-3 hover:bg-white/5 rounded-xl cursor-pointer group mb-4 transition-colors">
              <div className="flex items-center gap-3">
                <div className="relative flex -space-x-3">
                  {notifications.slice(0, 2).map((notif, i) => (
                    <img 
                      key={i}
                      src={notif.profiles?.avatar_url || `https://i.pravatar.cc/150?u=${notif.profiles?.account_tag}`}
                      className="w-8 h-8 rounded-full border-2 border-black object-cover"
                    />
                  ))}
                </div>
                <div>
                  <p className="text-sm font-bold">Follow requests</p>
                  <p className="text-[10px] text-gray-500">
                    {notifications[0].profiles?.account_tag} {notifications.length > 1 ? `+ ${notifications.length - 1} others` : ''}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
                <ChevronRight size={16} className="text-gray-500 group-hover:text-white transition-colors" />
              </div>
            </div>
          )}

          {/* Notifications List */}
          <div className="flex-1 overflow-y-auto pr-2 pb-10 space-y-1 custom-scrollbar">
            {isNotifLoading ? (
              <div className="flex justify-center py-10">
                <Loader2 className="animate-spin text-[#B620C4]" />
              </div>
            ) : notifications.length === 0 ? (
              <p className="text-center text-gray-500 text-sm py-10">No new notifications</p>
            ) : (
              notifications.map((notif: any) => { 
                const isFriendReq = notif.isFriendRequest;
                const type = notif.type;
                const postImage = (notif.metadata && typeof notif.metadata === 'object') ? notif.metadata.thumb : null;
                const isGrouped = type === 'like' && notif.count > 1;

                const timeAgo = notif.created_at 
                  ? formatDistanceToNowStrict(new Date(notif.created_at)).replace(' seconds', 's').replace(' minutes', 'm').replace(' hours', 'h').replace(' days', 'd')
                  : '';

                // --- INSTAGRAM CLICK LOGIC ---
                // 1. Default Row Action: Go to the post
                const handleRowClick = () => {
                  if (type === 'like' && notif.target_id) {
                    router.push(`/feeds?post=${notif.target_id}`);
                    setActiveDrawer(null);
                  } else if (isFriendReq) {
                    // Optional: clicking a friend req row goes to their profile
                    router.push(`/profile/${notif.sender_id || notif.profiles?.id}`);
                    setActiveDrawer(null);
                  }
                };

                // 2. Specific Action: Go to Profile (stops the row from clicking)
                const handleProfileClick = (e: React.MouseEvent, profileId: string) => {
                  e.stopPropagation(); // Prevents the row's onClick from firing!
                  if (profileId) {
                    router.push(`/profile/${profileId}`);
                    setActiveDrawer(null);
                  }
                };

                return (
                  <div 
                    key={notif.id || notif.sender_id || Math.random()} 
                    onClick={handleRowClick}
                    className="flex items-center justify-between p-3 hover:bg-white/5 rounded-xl transition-colors group cursor-pointer"
                  >
                    <div className="flex items-center gap-3 flex-1 overflow-hidden">
                      
                      {/* --- AVATAR BLOCK --- */}
                      <div 
                        onClick={(e) => {
                          // Rule: Single user -> Profile. Grouped -> Let it bubble to row (Post)
                          if (!isGrouped && !isFriendReq) {
                            handleProfileClick(e, notif.sender_id || notif.profiles?.id);
                          } else if (isFriendReq) {
                            handleProfileClick(e, notif.sender_id || notif.profiles?.id);
                          }
                        }}
                        className={`relative flex -space-x-3 shrink-0 ${!isGrouped ? 'hover:opacity-80' : ''}`}
                      >
                        {notif.senders && notif.senders.length > 0 ? (
                          notif.senders.slice(0, 2).map((sender: any, i: number) => (
                            <img key={i} src={sender?.avatar_url || `https://i.pravatar.cc/150?u=${sender?.account_tag}`} className="w-10 h-10 rounded-full object-cover border-2 border-[#0a0a0a]" style={{ zIndex: 10 - i }} alt="Avatar" />
                          ))
                        ) : (
                          <img src={notif.profiles?.avatar_url || `https://i.pravatar.cc/150?u=${notif.profiles?.account_tag}`} className="w-10 h-10 rounded-full object-cover border border-gray-800" alt="Avatar" />
                        )}
                        
                        {isGrouped && (
                          <div className="absolute -bottom-1 -right-1 bg-red-500 w-5 h-5 flex items-center justify-center rounded-full border-2 border-[#0a0a0a] z-20">
                            <Heart size={10} className="text-white fill-white" />
                          </div>
                        )}
                      </div>
                      
                      {/* --- TEXT BLOCK --- */}
                      <div className="text-sm truncate whitespace-normal leading-tight">
                        {/* If it's a friend request */}
                        {isFriendReq && (
                           <>
                             <span onClick={(e) => handleProfileClick(e, notif.sender_id || notif.profiles?.id)} className="font-bold hover:underline cursor-pointer">
                               {notif.profiles?.account_tag || 'user'}
                             </span>
                             <span className="text-gray-400 ml-1 text-xs">requested to follow you.</span>
                           </>
                        )}
                        
                        {/* If it's grouped likes */}
                       {isGrouped && (
                           <>
                             {/* FIXED: Changed to notif.sender_id here */}
                             <span onClick={(e) => handleProfileClick(e, notif.sender_id)} className="font-bold hover:underline cursor-pointer">
                               {notif.senders[0]?.account_tag}
                             </span>
                             <span className="text-gray-400 ml-1 text-xs">and {notif.count - 1} others liked your post.</span>
                           </>
                        )}

                        {/* If it's a single like */}
                        {!isGrouped && type === 'like' && (
                           <>
                             <span onClick={(e) => handleProfileClick(e, notif.sender_id || notif.profiles?.id)} className="font-bold hover:underline cursor-pointer">
                               {notif.profiles?.account_tag}
                             </span>
                             <span className="text-gray-400 ml-1 text-xs">liked your post.</span>
                           </>
                        )}

                        {/* Mission */}
                        {type === 'mission' && (
                          <span className="font-bold text-[#B620C4]">Kindness Mission</span>
                        )}

                        {timeAgo && <span className="text-gray-500 text-xs ml-2">{timeAgo}</span>}
                      </div>
                    </div>
                  
                  {/* --- RIGHT SIDE ACTIONS --- */}
                  <div className="flex items-center gap-3 ml-4 shrink-0">
                    
                    {isFriendReq && (
                      <div className="flex gap-2">
                        {/* STOP PROPAGATION on buttons so clicking Confirm doesn't trigger the row click */}
                        <button 
                          onClick={(e) => { e.stopPropagation(); handleAccept(notif.sender_id); }}
                          className="bg-[#3851FF] hover:bg-[#3046dd] text-white px-4 py-1.5 rounded-lg text-xs font-bold transition-colors"
                        >
                          Confirm
                        </button>
                        <button 
                          onClick={(e) => { e.stopPropagation(); handleDecline(notif.sender_id); }}
                          className="bg-[#262626] hover:bg-[#333333] text-white px-4 py-1.5 rounded-lg text-xs font-bold transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    )}

                    {type === 'like' && !isFriendReq && (
                      <div 
                        className="shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
                        onClick={(e) => {
                          e.stopPropagation(); // Explicitly open comments
                          router.push(`/feeds?post=${notif.target_id}&comments=open`);
                          setActiveDrawer(null);
                        }}
                      >
                        {postImage ? (
                          <img src={postImage} className="w-11 h-11 rounded-md object-cover border border-gray-800" alt="Post thumbnail" />
                        ) : (
                          <div className="w-11 h-11 rounded-md bg-zinc-900 border border-gray-800 flex items-center justify-center">
                            <Heart size={14} className="text-red-500/40" />
                          </div>
                        )}
                      </div>
                    )}

                    {type === 'mission' && (
                      <div className="w-11 h-11 rounded-md bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center">
                        <Heart size={16} className="text-yellow-500" />
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
        </div>
      </div>
                 
       {/* Invisible Overlay to close drawers */}
        {activeDrawer && (
            <div className="fixed inset-0 z-[55] bg-black/20 " onClick={() => setActiveDrawer(null)} />
          )}
        </header>
      </div>
    </>
  );
}

// Small sub-component to keep code clean
function UserRow({ user, onClick }: { user: any, onClick: () => void }) {
  return (
    <div 
      onClick={onClick}
      className="flex items-center gap-3 p-3 hover:bg-white/5 rounded-2xl cursor-pointer group transition-all border border-transparent hover:border-white/5"
    >
        <img 
          src={user.avatar_url || `https://i.pravatar.cc/150?u=${user.account_tag}`} 
          className="w-10 h-10 rounded-full object-cover border border-gray-800 group-hover:border-[#B620C4]/50 transition-all" 
          alt="" 
        />
        <div>
          <p className="text-sm font-bold group-hover:text-[#B620C4] transition-colors">@{user.account_tag}</p>
          <p className="text-[10px] text-gray-500 font-medium">{user.first_name} {user.last_name}</p>
        </div>
    </div>
  );
}

export default Navbar;