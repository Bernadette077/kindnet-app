'use client'
import React, { useState, useEffect } from 'react';
import { createClient } from '../../../../utils/supabase/client';
import { ShieldAlert, X, Eye, Search } from 'lucide-react';
import { useToast } from '@/components/ui/(SocialApp)/ToastContext';

export default function FlaggedCommentsAdminPage() {
  const supabase = createClient();
  const [reports, setReports] = useState<any[]>([]);
  const [filteredReports, setFilteredReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState<any | null>(null);
  
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const triggerToast = useToast();

  useEffect(() => { fetchReports(); }, []);

  const fetchReports = async () => {
  setLoading(true);
  const { data, error } = await supabase
    .from('reports')
    .select(`
      *,
      reported_comment:comments!comment_id(
        content, 
        comment_id, 
        author_id, 
        profiles:author_id(account_tag)
      ),
      posts (
        post_id, 
        image_url, 
        caption,
        comments (
          content, 
          comment_id, 
          author_id, 
          profiles:author_id(account_tag)
        )
      ),
      profiles:reporter_id(account_tag)
    `)
    .order('created_at', { ascending: false });

  if (data) {
    setReports(data);
    setFilteredReports(data);
  }
  setLoading(false);
};

  useEffect(() => {
    let filtered = reports;
    if (statusFilter !== 'All') filtered = filtered.filter(r => r.report_status === statusFilter.toLowerCase());
    if (search) filtered = filtered.filter(r => r.report_reason.toLowerCase().includes(search.toLowerCase()));
    setFilteredReports(filtered);
  }, [search, statusFilter, reports]);

  const handleAction = async (action: 'resolve' | 'hide', commentId?: string, reportId?: string) => {
    try {
      if (commentId) {
        const { error: commentError } = await supabase
          .from('comments')
          .update({ 
            status: action === 'hide' ? 'admin_hidden' : 'active', 
            is_hidden: action === 'hide' 
          })
          .eq('comment_id', commentId);

        // If RLS blocks this, commentError will be populated!
        if (commentError) throw commentError;
      }

      if (reportId) {
        const { error: reportError } = await supabase
          .from('reports')
          .update({ report_status: 'resolved', resolution_action: action })
          .eq('report_id', reportId);
          
        if (reportError) throw reportError;
      }

      // THIS IS WHERE THE TOAST HAPPENS
      triggerToast(`Comment marked as ${action === 'hide' ? 'hidden' : 'safe'}!`, "success");
      
      setSelectedReport(null);
      fetchReports();
    } catch (err: any) {
      // THIS IS WHERE YOU SEE THE RLS ERROR
      console.error("Action failed:", err);
      triggerToast(`Error: ${err.message}`, "error");
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white pt-24 pb-8 px-6 font-sans relative overflow-x-hidden">

      {/* --- AMBIENT BACKGROUND ORBS --- */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-40%] left-[-10%] w-[700px] h-[700px] bg-[#B620C4] opacity-[0.5] blur-[120px] rounded-full" />
        <div className="absolute bottom-[-40%] right-[-10%] w-[1000px] h-[500px] bg-purple-900 opacity-[0.5] blur-[100px] rounded-full" />
      </div>

      <div className="max-w-6xl mx-auto relative z-10">
        <div className="mb-8">
          <h1 className="text-xl font-black mb-1 flex items-center gap-2">
            <ShieldAlert className="text-red-500" size={20} /> MODERATION CONSOLE
          </h1>
          <p className="text-gray-300 text-[11px] uppercase tracking-widest font-bold">Manage community safety and review flagged content.</p>
        </div>
        
        {/* KPI Cards: Total First, Resolved Last */}
        <div className="grid grid-cols-3 gap-3 mb-6">
            <StatCard label="Total Reports" value={reports.length.toString()} />
            <StatCard label="Pending" value={reports.filter(r=>r.report_status!=='resolved').length.toString()} />
            <StatCard label="Resolved" value={reports.filter(r=>r.report_status==='resolved').length.toString()} />
        </div>

        <div className="flex gap-3 mb-4">
          <div className="flex-[3] relative">
            <Search className="absolute left-3 top-3 text-gray-500" size={14}/>
            <input placeholder="Search report..." className="w-full bg-[#1a1a1a]/80 border border-gray-600 rounded-xl py-2.5 pl-9 pr-4 text-[11px] focus:border-[#B620C4]/50 outline-none transition-all" onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className="flex-[1] bg-[#1a1a1a] border border-gray-600 rounded-xl px-4 text-[11px] font-bold uppercase tracking-widest cursor-pointer hover:border-gray-600" onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="All">ALL</option><option value="Pending">PENDING</option><option value="Resolved">RESOLVED</option>
          </select>
        </div>

        <div className="bg-[#121212] backdrop-blur-md border border-gray-600 rounded-2xl overflow-hidden">
          <table className="w-full text-left text-[11px] table-fixed">
            <thead>
              <tr className="bg-white/[0.02] border-b border-white/5 uppercase tracking-widest text-gray-100">
                <th className="p-4 w-[8%]">Status</th>
                <th className="p-4 w-[30%]">Reported Comment</th> 
                <th className="p-4 w-[15%]">Reason</th>
                <th className="p-4 w-[10%]">Reporter</th>
                <th className="p-4 w-[12%]">Bully (Author)</th>
                <th className="p-4 w-[8%]">Time Reported</th>
                <th className="p-4 w-[9%] text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredReports.map((r) => (
                <tr key={r.report_id} className="hover:bg-white/[0.02]">
                  <td className="p-4">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${r.report_status === 'resolved' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                      {r.report_status}
                    </span>
                  </td>
                  {/* Removed truncate and max-width, added whitespace-normal to allow wrapping */}
                  <td className="p-4 text-gray-200 italic whitespace-normal break-words">
                    "{r.comments?.content || r.snapshot_content}"
                  </td>
                  <td className="p-4 font-bold">{r.report_reason}</td>
                  <td className="p-4 font-bold text-gray-200">@{r.profiles?.account_tag}</td>
                  <td className="p-4 text-red-500 font-black">@{r.comments?.profiles?.account_tag || r.reported_comment?.profiles?.account_tag || 'Unknown'}</td>
                  <td className="p-4 text-gray-400">
                    {new Date(r.created_at).toLocaleString('en-GB', { 
                      day: '2-digit', 
                      month: '2-digit', 
                      year: 'numeric', 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </td>
                  <td className="p-4 text-right">
                    <button 
                      onClick={() => setSelectedReport(r)} 
                      className="px-3 py-1 bg-white/5 rounded-lg hover:bg-[#B620C4] transition-all text-[9px] font-black uppercase"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pop-up Modal - Detailed View */}
    {selectedReport && (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
        <div className="bg-[#1a1a1a] border border-gray-600 p-8 rounded-3xl w-full max-w-4xl shadow-2xl relative flex flex-row gap-8">
          <button onClick={() => setSelectedReport(null)} className="absolute top-4 right-4 text-gray-600"><X size={18} /></button>

          {/* LEFT PANE: Post Context */}
          <div className="w-[45%] flex flex-col gap-3 h-[500px]">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400">Post Context</h3>
            
            <div className="border border-white/10 rounded-xl overflow-hidden bg-black shrink-0">
              {selectedReport.posts?.image_url ? (
                <a href={`/post/${selectedReport.post_id}`} target="_blank" className="hover:opacity-80 transition-opacity">
                  <img src={selectedReport.posts.image_url} className="w-full h-32 object-cover" alt="Post context" />
                </a>
              ) : (
                <div className="w-full h-32 flex items-center justify-center text-[10px] text-gray-600">NO IMAGE</div>
              )}
            </div>

            <p className="text-[11px] text-gray-300 italic px-1">"{selectedReport.posts?.caption || "No caption"}"</p>

            {/* Comment Thread */}
            <div className="flex-1 overflow-y-auto space-y-2 mt-2 pr-2 custom-scrollbar border-t border-white/10 pt-3">
              <h4 className="text-[9px] font-black uppercase text-gray-500">Comment Section</h4>
              
              {/* Map through all comments associated with the post */}
              {selectedReport.posts?.comments?.map((c: any) => (
                <div 
                  key={c.comment_id} 
                  className={`text-[11px] p-2 rounded-lg ${
                    c.comment_id === selectedReport.comment_id 
                      ? 'bg-purple-900/30 border border-purple-500/50' 
                      : 'bg-white/5'
                  }`}
                >
                  <p className="text-purple-400 font-bold">@{c.profiles?.account_tag || 'Unknown'}</p>
                  <p className="text-gray-200">{c.content}</p>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT PANE: Complaint Details */}
          <div className="w-[55%] flex flex-col space-y-4">
            <h3 className="text-sm font-black uppercase tracking-widest text-gray-100">Complaint Details</h3>
            
            <DetailField 
              label="Reported Bully" 
              value={`@${selectedReport.reported_comment?.profiles?.account_tag || 'Unknown'}`} 
              isWarning={true} 
            />
            
            <div className="bg-purple-500/20 p-4 rounded-xl border-2 border-[#B620C4]/50">
              <p className="text-[9px] text-[#E0A0FF] font-bold uppercase tracking-widest">Reported Comment</p>
              <p className="italic text-sm mt-1 text-white leading-relaxed">
                "{selectedReport.comments?.content || selectedReport.snapshot_content}"
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <DetailField label="Reporter" value={`@${selectedReport.profiles?.account_tag}`} />
              <DetailField 
                label="Time Reported" 
                value={new Date(selectedReport.created_at).toLocaleString('en-GB', { 
                  day: '2-digit', 
                  month: '2-digit', 
                  year: 'numeric', 
                  hour: '2-digit', 
                  minute: '2-digit' 
                })} 
              />
            </div>
            <DetailField label="Report Reason" value={selectedReport.report_reason} />
            <DetailField label="Additional Comments" value={selectedReport.report_details || "No further details."} />
            
            {selectedReport.report_status === 'resolved' ? (
              <div className="pt-2">
                <div className={`p-4 rounded-xl flex items-center justify-center gap-2 border ${
                  selectedReport.resolution_action === 'hide' 
                    ? 'bg-red-500/10 border-red-500/50 text-red-400' 
                    : 'bg-green-500/10 border-green-500/50 text-green-400'
                }`}>
                  <ShieldAlert size={16} />
                  <span className="text-[11px] font-black uppercase tracking-widest">
                    Marked as {selectedReport.resolution_action === 'hide' ? "Hidden" : "Safe"}
                  </span>
                </div>
                <p className="text-[9px] text-gray-500 text-center mt-2 uppercase font-bold">
                  Report Resolved
                </p>
              </div>
            ) : (
              <div className="flex gap-3 pt-2">
                <button 
                  onClick={() => handleAction('resolve', selectedReport.reported_comment?.comment_id, selectedReport.report_id)} 
                  className="flex-1 bg-green-500/20 text-green-400 py-3 rounded-lg font-black text-[10px] hover:bg-green-500 hover:text-white"
                >
                  MARK AS SAFE
                </button>
                <button 
                  onClick={() => handleAction('hide', selectedReport.reported_comment?.comment_id, selectedReport.report_id)} 
                  className="flex-1 bg-red-500/20 text-red-400 py-3 rounded-lg font-black text-[10px] hover:bg-red-500 hover:text-white"
                >
                  HIDE CONTENT
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    )}
    </div>
  );
}

function StatCard({ label, value }: any) {
  return (
    <div className="bg-[#1a1a1a]/80 border border-gray-600 p-4 rounded-xl flex flex-col justify-center">
      <p className="text-[8px] text-gray-200 uppercase font-black tracking-[0.2em]">{label}</p>
      <p className="text-2xl font-black mt-1">{value}</p>
    </div>
  );
}

function DetailField({ label, value, isWarning = false }: any) {
  return (
    <div className={`p-3 rounded-lg border ${isWarning ? 'bg-red-500/10 border-red-500/70' : 'bg-white/5 border-white/15'}`}>
      <p className={`text-[9px] font-bold uppercase ${isWarning ? 'text-red-400' : 'text-gray-400'}`}>{label}</p>
      <p className={`text-xs mt-1 font-medium ${isWarning ? 'text-red-500 font-black' : 'text-white'}`}>{value}</p>
    </div>
  );
}