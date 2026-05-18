'use client'
import React, { useState, useEffect } from 'react';
import { createClient } from '../../../../utils/supabase/client'; // Adjust path to your Supabase client
import { AlertTriangle, CheckCircle, Trash2, Loader2 } from 'lucide-react';

export default function FlaggedCommentsAdminPage() {
  const supabase = createClient();
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReports();
  }, []);

  // 1. Fetch reports with joined data from Comments and Profiles
  const fetchReports = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('reports')
      .select(`
        report_id,
        report_reason,
        report_status,
        created_at,
        comments (
          comment_content,
          comment_id,
          profiles:comment_author_id (account_tag)
        ),
        profiles:reporter_id (account_tag)
      `)
      .order('created_at', { ascending: false });

    if (!error) setReports(data || []);
    setLoading(false);
  };

  // 2. Resolve button: only changes status, keeps the comment
  const handleResolve = async (reportId: string) => {
    await supabase.from('reports').update({ report_status: 'resolved' }).eq('report_id', reportId);
    fetchReports();
  };

  // 3. Delete button: removes the harmful comment AND resolves the report
  const handleDeleteComment = async (commentId: string, reportId: string) => {
    if (!commentId) return;
    await supabase.from('comments').delete().eq('comment_id', commentId);
    await supabase.from('reports').update({ report_status: 'resolved' }).eq('report_id', reportId);
    fetchReports();
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-black mb-8 flex items-center gap-3">
          <AlertTriangle className="text-yellow-500" /> Flagged Comments Admin
        </h1>

        {loading ? (
          <div className="flex justify-center p-20"><Loader2 className="animate-spin" /></div>
        ) : (
          <div className="space-y-4">
            {reports.map((report) => (
              <div key={report.report_id} className="bg-[#121212] border border-white/10 rounded-2xl p-5">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    {/* Status Badge */}
                    <span className={`text-[10px] px-2 py-1 rounded-full font-bold uppercase ${report.report_status === 'resolved' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                      {report.report_status}
                    </span>
                    <p className="text-sm text-gray-400 mt-2">Reason: <span className="text-white">{report.report_reason}</span></p>
                  </div>
                  
                  {/* Admin Actions */}
                  <div className="flex gap-2">
                    {report.report_status !== 'resolved' && (
                      <>
                        <button onClick={() => handleResolve(report.report_id)} className="p-2 hover:bg-green-500/20 rounded-lg text-green-400"><CheckCircle size={18} /></button>
                        <button onClick={() => handleDeleteComment(report.comments?.comment_id, report.report_id)} className="p-2 hover:bg-red-500/20 rounded-lg text-red-400"><Trash2 size={18} /></button>
                      </>
                    )}
                  </div>
                </div>
                
                {/* Comment Preview */}
                <div className="bg-black/40 rounded-xl p-4 text-sm">
                  <p className="italic text-gray-300">"{report.comments?.comment_content || "[Comment deleted]"}"</p>
                  <p className="text-[10px] text-gray-500 mt-3 font-bold uppercase">
                    Author: {report.comments?.profiles?.account_tag || "N/A"} • Reported by: {report.profiles?.account_tag || "N/A"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}