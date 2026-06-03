'use client'; 
import { Lock } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { createClient } from '../../../../utils/supabase/client'; 
import { useToast } from '../../../components/ui/(SocialApp)/ToastContext';

export default function DisableToggleButton({ postId, isEnabled }: { postId: string, isEnabled: boolean }) {
  const router = useRouter();
  const supabase = createClient();
  const triggerToast = useToast();

  const toggleStatus = async () => {
    // Perform the update
    const { error } = await supabase
      .from('posts')
      .update({ comments_enabled: !isEnabled })
      .eq('post_id', postId);
    
    if (error) {
      triggerToast("Failed to update comment settings.", "error");
      return;
    }

    // Trigger the success toast based on the new state
    const message = !isEnabled ? "Comment section enabled." : "Comment section disabled.";
    triggerToast(message, "success");

    router.refresh(); 
  };

  return (
    <button 
        onClick={toggleStatus}
        className={`w-full py-2 flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest rounded-xl border transition-all ${
            isEnabled 
            ? 'bg-red-500/10 text-red-500 border-red-500/20 hover:bg-red-500 hover:text-white' 
            : 'bg-green-500/10 text-green-500 border-green-500/20 hover:bg-green-500 hover:text-white' 
        }`}
        >
        <Lock size={12} /> 
        {isEnabled ? "Disable Comment Section" : "Enable Comment Section"}
    </button>
  );
}