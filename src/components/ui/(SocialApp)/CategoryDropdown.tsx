'use client';
import { useState, useTransition } from 'react';
import { createClient } from '../../../../utils/supabase/client'; 
import { useRouter } from 'next/navigation';
import { useToast } from '../../../components/ui/(SocialApp)/ToastContext';

export default function CategoryDropdown({ commentId, currentCategory }: { commentId: string, currentCategory: string }) {
  const supabase = createClient(); 
  const router = useRouter();
  const triggerToast = useToast(); 
  const [isPending, startTransition] = useTransition();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [pendingCategory, setPendingCategory] = useState("");
  const [scoreInput, setScoreInput] = useState("");

  const handleUpdate = async (newCategory: string, manualScore?: string) => {
    startTransition(async () => {
      const updateData: any = { toxicity_category: newCategory };
      if (manualScore) updateData.toxicity_score = manualScore;

      const { error } = await supabase
        .from('comments')
        .update(updateData)
        .eq('comment_id', commentId);

      if (error) {
        triggerToast("Failed to update.", "error");
      } else {
        triggerToast("Updated successfully!", "success");
        setIsModalOpen(false);
        router.refresh(); 
      }
    });
  };

  const categories = ["NEUTRAL", "THREAT", "INSULT", "CURSE", "EXCLUSION", "DEFAMATION", "SEXUAL", "RACIST"];

  return (
    <>
      <select 
        disabled={isPending}
        value={currentCategory}
        onChange={(e) => {
        const newCat = e.target.value;
        // Check if we are crossing the threshold
        if ((currentCategory === 'NEUTRAL') !== (newCat === 'NEUTRAL')) {
            setPendingCategory(newCat);
            setScoreInput(""); // Reset the input field to blank whenever the modal opens
            setIsModalOpen(true);
        } else {
            handleUpdate(newCat);
        }
        }}
        className={`h-6 rounded-md text-[9px] font-black uppercase px-2 cursor-pointer outline-none border transition-all duration-200 ${
          currentCategory === 'NEUTRAL'
            ? 'bg-[#1a1a1a] text-zinc-500 border-zinc-800 hover:bg-[#252525]' 
            : 'bg-red-500/10 text-red-500 border-red-500/20 hover:bg-red-500/20'
        } ${isPending ? 'opacity-50' : ''}`}
      >
        {categories.map(cat => (
          <option key={cat} value={cat} className="bg-[#121212] text-white">
            {cat}
          </option>
        ))}
      </select>

      {/* Simple Dark Modal Overlay */}
      {/* Modal Overlay */}
{isModalOpen && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80">
    <div className="bg-[#121212] p-6 rounded-xl border border-white/10 w-80 text-white">
      <h3 className="text-[10px] font-black uppercase tracking-widest mb-4">Enter New Score</h3>
      
      {/* SIMPLIFIED: Just show the chosen category */}
      <div className="bg-[#1a1a1a] p-3 rounded-lg border border-white/5 mb-4">
        <p className="text-[9px] text-zinc-500 font-bold uppercase">Chosen Category:</p>
        <p className="text-[11px] text-purple-400 font-black uppercase">{pendingCategory}</p>
      </div>

      <p className="text-[10px] text-zinc-400 mb-4">
        {pendingCategory === 'NEUTRAL' ? "Write a score between Range: 0.00 - 0.30" : "Write a score between Range: 0.31 - 1.00"}
      </p>
      
      <input 
        type="number" 
        step="0.01"
        value={scoreInput}
        onChange={(e) => setScoreInput(e.target.value)}
        className="w-full bg-[#1a1a1a] border border-white/10 rounded p-2 text-sm mb-4 outline-none"
        placeholder="0.00"
      />
      
      <div className="flex gap-2">
        <button 
          onClick={() => setIsModalOpen(false)}
          className="flex-1 py-2 text-[10px] font-black uppercase bg-zinc-800 rounded"
        >Cancel</button>
        <button 
          onClick={() => {
            const score = parseFloat(scoreInput);
            const isNeutral = pendingCategory === 'NEUTRAL';
            if (isNaN(score) || (isNeutral ? (score < 0 || score > 0.30) : (score < 0.31 || score > 1.0))) {
              triggerToast("Score range not accepted!", "error");
            } else {
              handleUpdate(pendingCategory, score.toFixed(2));
            }
          }}
          className="flex-1 py-2 text-[10px] font-black uppercase bg-purple-600 rounded"
        >Confirm</button>
      </div>
    </div>
  </div>
)}
    </>
  );
}