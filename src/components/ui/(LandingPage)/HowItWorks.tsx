"use client"
import { useState, useRef, useEffect } from 'react'
import { createPortal } from "react-dom"
import { motion, AnimatePresence, useMotionValue, useSpring } from "framer-motion"
import { MessageSquare, ShieldCheck, Sparkles, X } from "lucide-react"
import { Button } from "@/components/ui/(LandingPage)/button"

// --- PORTAL COMPONENT WITH SCROLL STABILITY ---
const Portal = ({ children, onClose }: { children: React.ReactNode; onClose: () => void }) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    
    // Calculate scrollbar width to prevent "jumping" layout shift
    const scrollBarWidth = window.innerWidth - document.documentElement.clientWidth;
    
    document.body.style.overflow = 'hidden';
    document.body.style.paddingRight = `${scrollBarWidth}px`;
    
    return () => {
      document.body.style.overflow = 'unset';
      document.body.style.paddingRight = '0px';
    };
  }, []);

  if (!mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999]">
      {/* Backdrop (Handles Click-Outside) */}
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        exit={{ opacity: 0 }} 
        onClick={onClose}
        className="absolute inset-0 bg-black/80 backdrop-blur-sm cursor-pointer" 
      />
      
      {/* Content Layer (pointer-events-none lets backdrop receive clicks) */}
      <div className="absolute inset-0 flex items-center justify-center p-6 pointer-events-none">
        {/* Modal Card (pointer-events-auto restores clicks for buttons) */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 20 }} 
          animate={{ opacity: 1, scale: 1, y: 0 }} 
          exit={{ opacity: 0, scale: 0.9, y: 20 }} 
          className="w-full max-w-md bg-zinc-900 border border-white/10 p-8 rounded-[40px] shadow-2xl pointer-events-auto relative"
        >
          {children}
        </motion.div>
      </div>
    </div>,
    document.body
  );
};

export default function HowItWorks() {
  const [selectedStep, setSelectedStep] = useState<number | null>(null);
  const [isHoveringSection, setIsHoveringSection] = useState(false);
  
  const sectionRef = useRef<HTMLElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0);
  
  const smoothX = useSpring(mouseX, { stiffness: 100, damping: 20 });

  const handleMouseMove = (e: React.MouseEvent) => {
    if (lineRef.current) {
      const rect = lineRef.current.getBoundingClientRect();
      const rawX = e.clientX - rect.left;
      
      // CONSTRAINT LOGIC: 
      // This ensures the pulse stays within the 0 to width-of-line range
      // so it never appears outside the boundaries of Step 1 and Step 3.
      const constrainedX = Math.max(0, Math.min(rawX, rect.width));
      
      mouseX.set(constrainedX);
    }
  };

  const steps = [
    {
      number: "01",
      title: "Write Your Message",
      desc: "Compose your comment or post like you normally would on any social platform.",
      info: "Whether it's a quick reply or a long-form post, our interface remains familiar and easy to use. We encourage mindfulness from the very first keystroke.",
      icon: <MessageSquare className="w-6 h-6" />,
      color: "from-blue-500 to-cyan-400"
    },
    {
      number: "02",
      title: "AI Analysis",
      desc: "Our AI instantly analyzes your content for toxicity and provides feedback.",
      info: "Our proprietary AI safety model scans for harmful patterns, hate speech, and harassment in milliseconds, ensuring your intent aligns with community standards.",
      icon: <ShieldCheck className="w-6 h-6" />,
      color: "from-purple-500 to-pink-500"
    },
    {
      number: "03",
      title: "Spread Kindness",
      desc: "Review the feedback, make adjustments if needed, and share positivity!",
      info: "Join thousands of others in creating a more empathetic internet. Positive interactions are rewarded, helping you build a reputation as a kind contributor.",
      icon: <Sparkles className="w-6 h-6" />,
      color: "from-yellow-400 to-orange-500"
    },
  ];

  return (
    <section 
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHoveringSection(true)}
      onMouseLeave={() => setIsHoveringSection(false)}
      className="bg-[#09090b] py-32 px-6 relative overflow-hidden"
    >
      <div className="absolute top-0 left-0 w-full h-32 z-20 pointer-events-none" style={{ background: 'linear-gradient(to bottom, #09090b 0%, transparent 100%)' }} />
      <div className="absolute top-1/2 left-0 w-72 h-72 bg-purple-600/10 blur-[120px] rounded-full -translate-y-1/2 pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-600/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto text-center relative z-10">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ margin: "-100px" }} 
          transition={{ duration: 1 }}
          className="relative z-10 px-6 md:px-20 text-white mb-24"
        >
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            whileHover={{ 
              y: [0, -10, 0],
              transition: { duration: 2, repeat: Infinity, ease: "easeInOut" }
            }}
          >
            <h2 className="text-4xl md:text-5xl font-black text-white mb-6 tracking-tighter">
              How KindNet <span className="bg-gradient-to-r from-[#B620C4] to-purple-400 bg-clip-text text-transparent">Protects You</span>
            </h2>
          </motion.div>
          <p className="text-zinc-500 max-w-xl mx-auto text-lg leading-relaxed">
            A seamless bridge between your thoughts and a safer community.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
          {/* THE CONSTRAINED LINE */}
          <div 
            ref={lineRef}
            className="hidden md:block absolute top-10 left-[16.6%] right-[16.6%] h-[1px] bg-zinc-800/30 z-0 overflow-hidden"
          >
            <AnimatePresence>
              {isHoveringSection && (
                <motion.div
                  style={{ x: smoothX, translateX: '-50%' }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute top-[-2px] w-32 h-[4px] z-50 pointer-events-none"
                >
                    <div className="w-full h-full bg-gradient-to-r from-transparent via-purple-400 to-transparent" />
                    <div className="absolute inset-0 bg-purple-500 blur-[10px] opacity-70" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {steps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.3 }}
              transition={{ delay: index * 0.2, duration: 0.6 }}
              className="group relative flex flex-col items-center cursor-pointer z-10"
              onClick={() => setSelectedStep(index)}
            >
              <div className="relative mb-10">
                <motion.div 
                  animate={{ rotate: 360 }}
                  transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                  className={`absolute -inset-4 bg-gradient-to-tr ${step.color} opacity-20 blur-xl group-hover:opacity-40 transition-opacity`}
                />
                <div className="relative w-20 h-20 bg-zinc-900 border border-white/10 rounded-3xl flex items-center justify-center shadow-2xl group-hover:border-white/20 transition-all">
                  <div className="text-white group-hover:scale-110 transition-transform duration-300">
                    {step.icon}
                  </div>
                </div>
                <div className="absolute -bottom-2 -right-2 bg-white text-black text-[10px] font-bold px-2 py-1 rounded-lg">
                  {step.number}
                </div>
              </div>
              
              <h3 className="text-white font-bold text-2xl mb-4 group-hover:translate-y-[-2px] transition-transform">
                {step.title}
              </h3>
              <p className="text-zinc-500 text-base leading-relaxed max-w-[280px]">
                {step.desc}
              </p>
              <span className="mt-4 text-[10px] uppercase tracking-widest text-zinc-600 font-bold group-hover:text-white transition-colors">
                VIEW DETAILS +
              </span>
            </motion.div>
          ))}
        </div>
      </div>

      {/* REPLACED POP-UP SECTION WITH PORTAL */}
      <AnimatePresence>
        {selectedStep !== null && (
          <Portal onClose={() => setSelectedStep(null)}>
            <button 
              onClick={() => setSelectedStep(null)} 
              className="absolute top-6 right-6 p-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5 text-white/50" />
            </button>

            <div className={`w-16 h-16 rounded-2xl bg-gradient-to-tr ${steps[selectedStep].color} flex items-center justify-center mb-6 shadow-lg`}>
              <div className="text-white">{steps[selectedStep].icon}</div>
            </div>

            <div className="text-xs font-bold text-white/30 mb-2 uppercase tracking-widest">
              Step {steps[selectedStep].number}
            </div>

            <h2 className="text-2xl font-bold mb-4 text-white">
              {steps[selectedStep].title}
            </h2>

            <p className="text-zinc-400 text-base leading-relaxed mb-8">
              {steps[selectedStep].info}
            </p>

            <Button 
              onClick={() => setSelectedStep(null)} 
              className="w-full rounded-2xl bg-white text-black hover:bg-zinc-200 py-6 text-sm font-bold"
            >
              Got it
            </Button>
          </Portal>
        )}
      </AnimatePresence>
    </section>
  )

  
}