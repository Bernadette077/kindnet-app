"use client"
import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ShieldCheck, BarChart3, Gift, Users, X } from "lucide-react"
import { Button } from "@/components/ui/button"

const Portal = ({ children, onClose }: { children: React.ReactNode, onClose: () => void }) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    // 1. Calculate the width of the scrollbar
    const scrollBarWidth = window.innerWidth - document.documentElement.clientWidth;
    
    // 2. Lock the scroll
    document.body.style.overflow = 'hidden';
    
    // 3. Add padding to the body so the content doesn't "jump"
    document.body.style.paddingRight = `${scrollBarWidth}px`;
    
    return () => {
      // 4. Reset everything when the popup closes
      document.body.style.overflow = 'unset';
      document.body.style.paddingRight = '0px';
    };
  }, []);

  if (!mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999]">
      {/* 1. The Backdrop (Now handles closing) */}
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        exit={{ opacity: 0 }} 
        onClick={onClose} // This is the magic line
        className="absolute inset-0 bg-black/60 backdrop-blur-md cursor-pointer" 
      />
      
      {/* 2. The Content Container (pointer-events-none so clicks pass through to backdrop) */}
      <div className="absolute inset-0 flex items-center justify-center p-4 pointer-events-none">
        {/* The actual Modal (pointer-events-auto so you can still click buttons inside) */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }} 
          animate={{ opacity: 1, scale: 1, y: 0 }} 
          exit={{ opacity: 0, scale: 0.95, y: 20 }} 
          className="w-full max-w-lg bg-zinc-900/95 border border-white/10 p-8 md:p-12 rounded-[40px] shadow-2xl backdrop-blur-2xl pointer-events-auto relative"
        >
          {children}
        </motion.div>
      </div>
    </div>,
    document.body
  );
};

export default function Feature() {
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const features = [
    {
      id: '1',
      title: "AI Safety Guard",
      desc: "Real-time analysis of your interactions.",
      longDesc: "Our advanced AI models work in the background to ensure every conversation stays respectful and safe.",
      icon: <ShieldCheck className="w-6 h-6" />,
      color: "bg-blue-500/20 text-blue-400",
      border: "hover:border-blue-500/50"
    },
    {
      id: '2',
      title: "Kindness Analytics",
      desc: "Track your positive impact.",
      longDesc: "Visualize how your contributions help the community grow. See your 'Kindness Score' rise as you engage in helpful and supportive discussions.",
      icon: <BarChart3 className="w-6 h-6" />,
      color: "bg-purple-500/20 text-purple-400",
      border: "hover:border-purple-500/50"
    },
    {
      id: '3',
      title: "Community Rewards",
      desc: "Earn perks for being helpful.",
      longDesc: "Kindness pays off. Gain access to exclusive badges, profile themes, and community governance roles by being a consistently positive force.",
      icon: <Gift className="w-6 h-6" />,
      color: "bg-yellow-500/20 text-yellow-400",
      border: "hover:border-yellow-500/50"
    },
    {
      id: '4',
      title: "Safe Spaces",
      desc: "Verified kind communities.",
      longDesc: "Join groups that are strictly moderated to ensure they remain safe havens for everyone, regardless of their background or identity.",
      icon: <Users className="w-6 h-6" />,
      color: "bg-green-500/20 text-green-400",
      border: "hover:border-green-500/50"
    }
  ];

    return (
        <>
          {/* 1. THE MOVING TITLE SECTION */}
          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ margin: "-100px" }} 
            transition={{ duration: 1 }}
            className="relative z-10 px-6 md:px-20 text-white"
          >
            <div className="max-w-7xl mx-auto text-center">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.8 }}
                whileHover={{ 
                  y: [0, -10, 0],
                  transition: { duration: 2, repeat: Infinity, ease: "easeInOut" }
                }}
              >
                <h2 className="text-4xl md:text-5xl font-extrabold mb-4 tracking-tight text-white">
                  Features That <span className="bg-gradient-to-r from-[#B620C4] to-purple-400 bg-clip-text text-transparent">Make a Difference</span>
                </h2>
              </motion.div>
                
              <p className="text-zinc-500 max-w-2xl mx-auto mb-20 text-sm md:text-base leading-relaxed">
                KindNet combines social connectivity with powerful safety tools to build a better web.
              </p>
              
              {/* 2. THE CARD GRID */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {features.map((feature, i) => (
                  <motion.div 
                    key={feature.id}
                    onClick={() => setSelectedId(feature.id)}
                    initial={{ opacity: 0, y: 50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, delay: 0.1 * i, ease: "easeOut" }}
                    className={`group p-8 rounded-[32px] border border-white/5 bg-white/[0.02] hover:bg-white/[0.05] transition-all duration-500 hover:-translate-y-4 cursor-pointer ${feature.border} text-left relative z-20`}
                  >
                    <div className={`h-14 w-14 rounded-2xl ${feature.color} flex items-center justify-center mb-6 transition-all duration-500 group-hover:scale-110 group-hover:rotate-6`}>{feature.icon}</div>
                    <h3 className="text-xl font-bold mb-3 text-white group-hover:text-purple-300 transition-colors">{feature.title}</h3>
                    <p className="text-zinc-500 text-sm leading-relaxed mb-4">{feature.desc}</p>
                    <span className="text-xs font-bold text-white/40 uppercase tracking-widest group-hover:text-white transition-colors">Read more +</span>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* 3. THE POPUP MODAL */}
          <AnimatePresence>
            {selectedId && selectedFeature && (
              <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
                {/* Backdrop */}
                <motion.div 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }} 
                  exit={{ opacity: 0 }} 
                  onClick={() => setSelectedId(null)} 
                  className="absolute inset-0 bg-black/60 backdrop-blur-md" 
                />
                {/* Content */}
                <motion.div 
                    initial={{ opacity: 0, scale: 0.95, y: 20 }} 
                    animate={{ opacity: 1, scale: 1, y: 0 }} 
                    exit={{ opacity: 0, scale: 0.95, y: 20 }} 
                    className="w-full max-w-lg bg-zinc-900/95 border border-white/10 p-8 md:p-12 rounded-[40px] shadow-2xl backdrop-blur-2xl relative z-10"
                  >
                    <button onClick={() => setSelectedId(null)} className="absolute top-6 right-6 p-2 rounded-full bg-white/5 hover:bg-white/10">
                      <X className="w-5 h-5 text-white/50" />
                    </button>
                    <div className={`h-16 w-16 rounded-2xl mb-8 flex items-center justify-center ${selectedFeature.color}`}>{selectedFeature.icon}</div>
                    <h2 className="text-3xl font-bold mb-4 text-white">{selectedFeature.title}</h2>
                    <p className="text-zinc-400 text-lg leading-relaxed mb-8">{selectedFeature.longDesc}</p>
                    <Button onClick={() => setSelectedId(null)} className="w-full rounded-full bg-white text-black hover:bg-zinc-200 py-6 text-base font-bold">Close</Button>
                  </motion.div>
              </div>
            )}
          </AnimatePresence>
        </>
      )
}
