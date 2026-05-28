'use client'
import React, { useState, useEffect } from 'react';
import { createClient } from '../../../../utils/supabase/client';
import { ShieldAlert, X, Eye, Search } from 'lucide-react';

export default function FlaggedCommentsAdminPage() {
  const supabase = createClient();
  const [reports, setReports] = useState<any[]>([]);
  const [filteredReports, setFilteredReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState<any | null>(null);
  
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => { fetchReports(); }, []);

  const fetchReports = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('reports')
      .select(`
        *,
        comments (content, comment_id, profiles:author_id(account_tag)),
        profiles:reporter_id (account_tag)
      `)
      .order('created_at', { ascending: false });

    if (!error) {
      setReports(data || []);
      setFilteredReports(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    let filtered = reports;
    if (statusFilter !== 'All') filtered = filtered.filter(r => r.report_status === statusFilter.toLowerCase());
    if (search) filtered = filtered.filter(r => r.report_reason.toLowerCase().includes(search.toLowerCase()));
    setFilteredReports(filtered);
  }, [search, statusFilter, reports]);

  const handleAction = async (action: 'resolve' | 'delete', commentId?: string, reportId?: string) => {
    if (action === 'delete' && commentId) await supabase.from('comments').delete().eq('comment_id', commentId);
    if (reportId) await supabase.from('reports').update({ report_status: 'resolved' }).eq('report_id', reportId);
    setSelectedReport(null);
    fetchReports();
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white pt-24 pb-8 px-6 font-sans relative overflow-x-hidden">

      {/* --- AMBIENT BACKGROUND ORBS --- */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-40%] left-[-10%] w-[600px] h-[600px] bg-[#B620C4] opacity-[0.2] blur-[120px] rounded-full" />
        <div className="absolute bottom-[-40%] right-[-10%] w-[500px] h-[500px] bg-purple-900 opacity-[0.5] blur-[100px] rounded-full" />
      </div>
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-40%] left-[-10%] w-[600px] h-[600px] bg-[#B620C4] opacity-[0.3] blur-[120px] rounded-full" />
      </div>

      <div className="max-w-6xl mx-auto relative z-10">
        <div className="mb-8">
          <h1 className="text-xl font-black mb-1 flex items-center gap-2">
            <ShieldAlert className="text-[#B620C4]" size={20} /> MODERATION CONSOLE
          </h1>
          <p className="text-gray-500 text-[11px] uppercase tracking-widest font-bold">Manage community safety and review flagged content.</p>
        </div>
        
        {/* KPI Cards: Total First, Resolved Last */}
        <div className="grid grid-cols-3 gap-3 mb-6">
            <StatCard label="Total Reports" value={reports.length.toString()} />
            <StatCard label="Pending" value={reports.filter(r=>r.report_status!=='resolved').length.toString()} />
            <StatCard label="Resolved" value={reports.filter(r=>r.report_status==='resolved').length.toString()} />
        </div>

        <div className="flex gap-3 mb-4">
          <div className="flex-[3] relative">
            <Search className="absolute left-3 top-3 text-gray-600" size={14}/>
            <input placeholder="Search reasons..." className="w-full bg-[#121212]/80 border border-gray-800 rounded-xl py-2.5 pl-9 pr-4 text-[11px] focus:border-[#B620C4]/50 outline-none transition-all" onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className="flex-[1] bg-[#121212]/80 border border-gray-800 rounded-xl px-4 text-[11px] font-bold uppercase tracking-widest cursor-pointer hover:border-gray-600" onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="All">ALL</option><option value="Pending">PENDING</option><option value="Resolved">RESOLVED</option>
          </select>
        </div>

        <div className="bg-[#121212]/80 backdrop-blur-md border border-gray-800 rounded-2xl overflow-hidden">
          <table className="w-full text-left text-[11px]">
            <thead>
              <tr className="bg-white/[0.02] border-b border-white/5 uppercase tracking-widest text-gray-500">
                <th className="p-4">Status</th>
                <th className="p-4">Reason</th>
                <th className="p-4">Date Submitted</th>
                <th className="p-4">Reporter</th>
                <th className="p-4">Bully (Author)</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredReports.map((r) => (
                <tr key={r.report_id} className="hover:bg-white/[0.02]">
                  <td className="p-4"><span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${r.report_status === 'resolved' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>{r.report_status}</span></td>
                  <td className="p-4 font-bold">{r.report_reason}</td>
                  <td className="p-4 text-gray-400">{new Date(r.created_at).toLocaleString()}</td>
                  <td className="p-4 text-gray-400">@{r.profiles?.account_tag}</td>
                  <td className="p-4 text-[#B620C4] font-black">@{r.comments?.profiles?.account_tag || 'Unknown'}</td>
                  <td className="p-4 text-right">
                    <button onClick={() => setSelectedReport(r)} className="px-3 py-1 bg-white/5 rounded-lg hover:bg-[#B620C4] transition-all text-[9px] font-black uppercase">View</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pop-up Modal - Detailed View */}
      {selectedReport && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#0a0a0a] border border-gray-800 p-6 rounded-2xl w-full max-w-lg shadow-2xl relative">
            <button onClick={() => setSelectedReport(null)} className="absolute top-4 right-4 text-gray-600"><X size={18}/></button>
            <h3 className="text-sm font-black mb-6 uppercase tracking-widest text-gray-300">Complaint Details</h3>
            
            <div className="space-y-4">
              <DetailField label="Report Reason" value={selectedReport.report_reason} />
              <DetailField label="Date Submitted" value={new Date(selectedReport.created_at).toLocaleString()} />
              <DetailField label="Reporter" value={`@${selectedReport.profiles?.account_tag}`} />
              <DetailField label="Additional Comments" value={selectedReport.report_details || "No further details."} />
              <div className="bg-[#B620C4]/5 p-4 rounded-xl border border-[#B620C4]/20">
                <p className="text-[10px] text-[#B620C4] font-bold uppercase">Flagged Content</p>
                <p className="italic text-sm mt-1">"{selectedReport.comments?.content}"</p>
              </div>
              
              {selectedReport.report_status !== 'resolved' && (
                <div className="flex gap-3 pt-4">
                  <button onClick={() => handleAction('resolve', undefined, selectedReport.report_id)} className="flex-1 bg-green-500/10 text-green-500 py-3 rounded-xl font-black text-xs hover:bg-green-500 hover:text-black">RESOLVE</button>
                  <button onClick={() => handleAction('delete', selectedReport.comments?.comment_id, selectedReport.report_id)} className="flex-1 bg-red-500/10 text-red-500 py-3 rounded-xl font-black text-xs hover:bg-red-500 hover:text-white">DELETE CONTENT</button>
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
    <div className="bg-[#121212]/80 border border-gray-800 p-4 rounded-xl flex flex-col justify-center">
      <p className="text-[8px] text-gray-500 uppercase font-black tracking-[0.2em]">{label}</p>
      <p className="text-2xl font-black mt-1">{value}</p>
    </div>
  );
}

function DetailField({ label, value }: any) {
  return (
    <div className="bg-white/5 p-3 rounded-lg border border-white/5">
      <p className="text-[9px] text-gray-500 font-bold uppercase">{label}</p>
      <p className="text-xs mt-1 font-medium">{value}</p>
    </div>
  );
}