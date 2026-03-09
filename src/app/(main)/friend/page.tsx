'use client'
import React, { useState, useEffect } from 'react';
import Navbar from "@/components/ui/(SocialApp)/Navbar";
import { useRouter } from 'next/navigation';
import { createClient } from '../../../../utils/supabase/client'; 
import { Search, Users, ChevronLeft } from 'lucide-react';

export default function FriendsPage() {
  const supabase = createClient();
  const router = useRouter();

  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push('/login');
      } else {
        setUser(session.user);
        fetchProfile(session.user.id);
      }
    };
    checkSession();
  }, []);

  const fetchProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
      if (error) throw error;
      setProfile(data);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans relative overflow-x-hidden">
      
      {/* AMBIENT ORBS */}
      {/* <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-40%] left-[-10%] w-[600px] h-[600px] bg-[#B620C4] opacity-[0.4] blur-[120px] rounded-full" />
        <div className="absolute bottom-[-40%] right-[-10%] w-[500px] h-[500px] bg-purple-900 opacity-[0.3] blur-[100px] rounded-full" />
      </div> */}

      <div className="relative z-10">
        <Navbar />

        <div className="max-w-[1400px] mx-auto pt-24 pb-10 px-4 flex flex-row justify-center gap-8">
          
          {/* LEFT COLUMN: CONSISTENT PROFILE CARD */}
          <aside className="hidden lg:block w-[280px] shrink-0">
            <div className="sticky top-24 bg-[#121212]/80 backdrop-blur-md rounded-2xl border border-gray-800 p-6 text-center shadow-2xl">
              <div className="relative inline-block mb-4">
                <img 
                  src={profile?.avatar_url || "https://wallpaperaccess.com/full/1128330.jpg"} 
                  className="w-20 h-20 rounded-full mx-auto object-cover border-2 border-[#B620C4] p-1" 
                  alt="Profile" 
                />
              </div>
              <h3 className="font-bold text-lg">{profile?.first_name} {profile?.last_name}</h3>
              <p className="text-gray-400 text-sm mb-6">@{profile?.account_tag || 'user'}</p>
              
              <button 
                onClick={() => router.push('/feeds')} 
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-xl font-bold transition-all border border-white/10"
              >
                <ChevronLeft size={16} /> Back to Feed
              </button>
            </div>
          </aside>

          {/* MIDDLE COLUMN: REFINED LIST */}
          <main className="w-full max-w-[650px] space-y-8">
            
            {/* SEARCH SECTION */}
            <div className="bg-[#121212]/80 backdrop-blur-md rounded-2xl border border-gray-800 p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-black flex items-center gap-2">
                    Connections <span className="text-[#B620C4]">✨</span>
                  </h2>
                  <p className="text-gray-500 text-xs mt-1">Grow your community through kindness.</p>
                </div>
                <div className="bg-[#B620C4]/10 text-[#B620C4] px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
                  {/* Fixed count for now */}
                  2 Pending
                </div>
              </div>
              
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                <input 
                  type="text" 
                  placeholder="Find people..." 
                  className="w-full bg-black/60 border border-white/5 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-[#B620C4]/50 transition-all text-sm"
                />
              </div>
            </div>

            {/* PENDING REQUESTS SECTION */}
            <section className="space-y-4">
              <h4 className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] px-2">Pending Requests</h4>
              <div className="space-y-3">
                <FriendListRow name="Egbon Emmanuel" tag="egbontech" isRequest />
                <FriendListRow name="Siti Aminah" tag="siti_p" isRequest />
              </div>
            </section>

            {/* SUGGESTIONS SECTION */}
            <section className="space-y-4">
              <h4 className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] px-2">People You May Know</h4>
              <div className="space-y-3">
                <FriendListRow name="John Doe" tag="john" mutuals={12} />
                <FriendListRow name="Bernard Yeap" tag="bernard_ypc" mutuals={5} />
                <FriendListRow name="Liyana Rose" tag="rose_li" mutuals={8} />
                <FriendListRow name="Aqif Azizan" tag="aqif_z" mutuals={2} />
              </div>
            </section>
          </main>

          {/* RIGHT COLUMN: REFINED TIPS */}
          <aside className="hidden xl:block w-[300px] shrink-0">
            <div className="sticky top-24 space-y-6">
              <div className="bg-[#121212]/80 backdrop-blur-md rounded-2xl border border-gray-800 p-6 border-l-4 border-l-[#B620C4]">
                 <h4 className="text-[10px] font-black text-[#B620C4] uppercase tracking-widest mb-3">Community Tip</h4>
                 <p className="text-xs text-gray-400 leading-relaxed">
                   Sharing kindness points helps your profile stand out in suggestions! Connect with classmates to see their latest updates.
                 </p>
              </div>
            </div>
          </aside>

        </div>
      </div>
    </div>
  );
}

// THE REFINED ROW COMPONENT
function FriendListRow({ name, tag, isRequest, mutuals }: any) {
  return (
    <div className="bg-[#121212]/60 backdrop-blur-sm border border-white/5 rounded-2xl p-4 flex items-center justify-between hover:bg-[#1a1a1a] transition-all group shadow-sm">
      <div className="flex items-center gap-4">
        <div className="relative">
          <img 
            src={`https://i.pravatar.cc/150?u=${name}`} 
            className="w-12 h-12 rounded-full object-cover border border-white/10 group-hover:border-[#B620C4]/50 transition-colors" 
            alt={name} 
          />
        </div>
        <div>
          <h4 className="font-bold text-sm text-white group-hover:text-[#B620C4] transition-colors">{name}</h4>
          <p className="text-gray-500 text-[11px]">@{tag}</p>
          {mutuals && (
            <p className="text-[9px] text-purple-400 font-bold mt-1 uppercase tracking-tighter">
              {mutuals} Mutual Friends
            </p>
          )}
        </div>
      </div>

      <div className="flex gap-2">
        {isRequest ? (
          <>
            <button className="px-5 py-2 bg-[#B620C4] text-white text-[10px] font-black uppercase tracking-widest rounded-lg hover:scale-105 transition-all shadow-lg shadow-[#B620C4]/20">
              Accept
            </button>
            <button className="px-5 py-2 bg-white/5 text-gray-500 text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-white/10 hover:text-white transition-all border border-white/5">
              Decline
            </button>
          </>
        ) : (
          <button className="px-5 py-2 bg-white/5 text-white text-[10px] font-black uppercase tracking-widest rounded-lg border border-white/5 hover:bg-[#B620C4] hover:border-[#B620C4] transition-all">
            Add Friend
          </button>
        )}
      </div>
    </div>
  );
}