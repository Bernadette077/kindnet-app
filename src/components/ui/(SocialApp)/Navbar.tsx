'use client'
import React, { useState, useEffect } from 'react';
import Link from 'next/link'; 
import { usePathname, useRouter } from 'next/navigation'; 
import { Home, Heart, Bell, User, BarChart2, Settings, Search, X, Loader2, Trash2 } from 'lucide-react';
import { createClient } from '../../../../utils/supabase/client'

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

  // Load history from localStorage on mount
  useEffect(() => {
  const getSession = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      const id = session.user.id;
      setUserId(id);
      
      // Load history ONLY for this specific user
      const savedHistory = localStorage.getItem(`kindnet_search_history_${id}`);
      if (savedHistory) {
        setHistory(JSON.parse(savedHistory));
      }
    }
  };
  getSession();
}, []);

  // Save to history and redirect
  const addToHistory = (user: any) => {
  if (!userId) return;

  const filteredHistory = history.filter(item => item.id !== user.id);
  const newHistory = [user, ...filteredHistory].slice(0, 5);
  
  setHistory(newHistory);
  // Key the localStorage to the current user
  localStorage.setItem(`kindnet_search_history_${userId}`, JSON.stringify(newHistory));
  
  router.push(`/profile/${user.id}`);
  setActiveDrawer(null);
  setSearchQuery('');
};

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('kindnet_search_history');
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
  localStorage.removeItem(`kindnet_search_history_${userId}`); // Clean up local data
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
        <nav className="absolute left-1/2 -translate-x-1/2 flex items-center gap-8">
          
          <Link href="/feeds">
            <Home 
              /* UPDATED LOGIC: Only purple if on /feeds AND no drawer is open */
              className={`${(pathname === '/feeds' || pathname === '/') && !activeDrawer ? activeColor : inactiveColor} cursor-pointer transition-colors`} 
              size={24} 
            />
          </Link>

          <Link href="/analytics">
            <BarChart2 
              className={`${pathname === '/analytics' ? activeColor : inactiveColor} cursor-pointer transition-colors`} 
              size={24}
            />
          </Link>

          <Link href="/kindness">
            <Heart 
              className={`${pathname === '/kindness' ? activeColor : inactiveColor} cursor-pointer transition-colors`} 
              size={24} 
            />
          </Link>

          <button 
            onClick={() => setActiveDrawer(activeDrawer === 'notifications' ? null : 'notifications')}
            className={`${activeDrawer === 'notifications' ? activeColor : inactiveColor} transition-all hover:scale-110`}
          >
            <Bell size={24} />
          </button>

          <button 
            onClick={() => setActiveDrawer(activeDrawer === 'search' ? null : 'search')}
            className={`${activeDrawer === 'search' ? activeColor : inactiveColor} transition-all hover:scale-110`}
          >
            <Search size={24} />
          </button>

          <Link href="/profile">
            <User 
              className={`${pathname === '/profile' ? activeColor : inactiveColor} cursor-pointer transition-colors`} 
              size={24} 
            />
          </Link>
        </nav>

        
      <div className="flex items-center gap-4 relative"> {/* Added relative */}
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

      {/* Notifications Drawer */}
            <div className={`fixed top-0 left-0 h-full w-[400px] bg-[#0a0a0a] border-r border-gray-800 z-[60] transition-transform duration-300 ease-in-out transform ${activeDrawer === 'notifications' ? 'translate-x-0' : '-translate-x-full'}`}>
              <div className="p-6 pt-20">
                <div className="flex justify-between items-center mb-8">
                  <h2 className="text-2xl font-bold">Notifications</h2>
                  <button onClick={() => setActiveDrawer(null)}><X size={20} className="text-gray-500 hover:text-white" /></button>
                </div>
                <div className="space-y-6">
                   <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#B620C4]/20 shrink-0 flex items-center justify-center"><Heart size={16} className="text-[#B620C4]" /></div>
                      <div className="text-sm">
                        <span className="font-bold">night_6927</span> liked your story. <span className="text-gray-500">6d</span>
                      </div>
                   </div>
                   <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-500/20 shrink-0 flex items-center justify-center"><User size={16} className="text-blue-500" /></div>
                      <div className="text-sm">
                        <span className="font-bold">Egbon Emmanuel</span> sent you a friend request. <span className="text-gray-500">1w</span>
                      </div>
                   </div>
                </div>
              </div>
            </div>

       {/* Invisible Overlay to close drawers */}
      {activeDrawer && (
          <div className="fixed inset-0 z-[55] cursor-default bg-black/20 backdrop-blur-sm" onClick={() => setActiveDrawer(null)} />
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