"use client"
import { useState, useEffect } from 'react'
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/(LandingPage)/button"
import { ShieldCheck, BarChart3, Gift, Users, ChevronDown, Sparkles, Heart, X, Shield, Circle } from "lucide-react"
import HowItWorks from "../components/ui/(LandingPage)/HowItWorks"
import LandingAction from '@/components/ui/(LandingPage)/LandingAction';
import Link from 'next/link'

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

export default function LandingPage() {
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const scrollToFeatures = () => {
    const featuresSection = document.getElementById('features');
    if (featuresSection) {
      featuresSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const features = [
    { id: 1, icon: <ShieldCheck className="text-green-400 w-8 h-8" />, title: "AI Safety Shield", desc: "Real-time toxicity detection warns you before posting harmful content.", longDesc: "Our AI Shield uses advanced natural language processing to detect harmful patterns before they reach your screen, fostering a space built on mutual respect.", color: "bg-green-500/10", border: "hover:border-green-500/50" },
    { id: 2, icon: <BarChart3 className="text-blue-400 w-8 h-8" />, title: "Behavior Analytics", desc: "Track your digital wellbeing with personalized insights.", longDesc: "Understand your social habits with detailed analytics that prioritize your mental health over mindless scrolling and engagement metrics.", color: "bg-blue-500/10", border: "hover:border-blue-500/50" },
    { id: 3, icon: <Gift className="text-orange-400 w-8 h-8" />, title: "Kindness Rewards", desc: "Earn points for positive behavior and redeem for rewards.", longDesc: "We believe kindness should be recognized. Earn KindPoints for being a supportive community member and redeem them for exclusive profile features.", color: "bg-orange-500/10", border: "hover:border-orange-500/50" },
    { id: 4, icon: <Users className="text-red-400 w-8 h-8" />, title: "Kind Community", desc: "Connect with friends in a supportive environment.", longDesc: "Join a network where the algorithm favors empathy and genuine connection, ensuring your feed is filled with what truly matters.", color: "bg-red-500/10", border: "hover:border-red-500/50" }
  ];

  return (
    
    // {Radial PurpleBackground - Hero Section }
    <div className="relative min-h-screen w-full bg-black text-white overflow-hidden font-sans">

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes slow-pulse {
          0%, 100% { opacity: 0.4; transform: translateX(-50%) scale(1); }
          50% { opacity: 0.8; transform: translateX(-50%) scale(1.1); }
        }
        @keyframes slow-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-slow-pulse { animation: slow-pulse 3.5s ease-in-out infinite; }
        .animate-slow-spin { animation: slow-spin 12s linear infinite; }
      `}} />
      
      <div className="fixed inset-0 z-[1] opacity-[0.03] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />

      <div 
        className="absolute top-[-10%] left-1/2 w-[1000px] h-[600px] blur-[120px] rounded-full animate-slow-pulse pointer-events-none"
        style={{ 
          background: 'radial-gradient(circle, #B620C4 0%, transparent 100%)',
          zIndex: 0 
        }}
      />

      {/* {Hero Section - Moving Animation} */}
      <div className="absolute top-40 left-[12%] animate-bounce duration-[4000ms] opacity-60">
        <Heart className="text-[#B620C4] h-8 w-8" />
      </div>
      <div className="absolute top-60 right-[18%] animate-pulse opacity-20">
        <Sparkles className="text-yellow-400 h-10 w-10" />
      </div>

      {/* {Navbar Section} */}
      <div className="fixed top-0 left-0 w-full z-[100] border-b border-white/5 bg-black/5 backdrop-blur-md">
      <nav className="relative flex items-center justify-between px-8 py-3 max-w-7xl mx-auto">
        <div className="flex items-center gap-2 group cursor-pointer">
          {/* <div className="h-8 w-8 rounded-full border-2 border-white/80 group-hover:border-purple-400 transition-colors shadow-[0_0_15px_rgba(182,32,196,0.5)]" /> */}
          <span className="text-xl font-bold tracking-tight text-white/90">KindNet.</span>
        </div>

        {/* Subtle, minimalist links instead of a bulky bar */}
        {/* <div className="hidden md:flex items-center gap-8 text-[11px] uppercase tracking-[0.2em] font-bold text-white/30">
          <a href="#features" className="hover:text-white transition-colors">Features</a>
          <a href="#HowItWorks" className="hover:text-white transition-colors">About</a>
          <a href="#contact" className="hover:text-white transition-colors">Contact</a>
        </div> */}
        
        <div className="flex items-center gap-8">
            {/* <Link 
              href="/register" 
              className="text-xs font-bold uppercase tracking-widest text-white/40 hover:text-white transition-colors"
            >
              Register
            </Link> */}
            <Link href="/login">
              <Button 
                variant="outline" 
                className="rounded-full border-white/10 bg-white/5 hover:bg-white/10 px-6 text-white transition-all h-9 text-xs uppercase tracking-wider font-bold"
              >
                Sign In
              </Button>
            </Link>
          </div>

        {/* The subtle Glassy Line - positioned perfectly at the bottom */}
        <div className="absolute bottom-0 left-8 right-8 h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      </nav>
    </div>

      {/* {Hero Section - Fully Responsive} */}
      <main className="relative z-10 flex flex-col items-center justify-center text-center px-6 min-h-screen w-full">
        {/* min-h-screen ensures the background and centering scale with height */}
        
        <div className="max-w-5xl mx-auto flex flex-col items-center justify-center py-20"> 
          {/* Replaced fixed -mt with py-20 to ensure it doesn't hit the navbar on small heights */}
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mb-6 md:mb-10 cursor-default w-full"
          >
            <motion.div
              initial={{ y: 0 }}
              whileHover={{ y: [0, -10, 0] }}
              transition={{ 
                y: { duration: 2, repeat: Infinity, ease: "easeInOut" },
                default: { duration: 0.5, ease: "easeOut" } 
              }}
            >
              <h1 className="text-4xl sm:text-6xl lg:text-7xl xl:text-8xl font-black tracking-tighter text-white leading-[0.95] md:leading-[0.9]">
                <span className="block opacity-90">Social Media That</span>
                <span className="bg-gradient-to-r from-yellow-200 via-yellow-400 to-yellow-600 bg-clip-text text-transparent drop-shadow-[0_0_25px_rgba(250,204,21,0.2)] block py-2">
                  Cares About You
                </span>
              </h1>
            </motion.div>
          </motion.div>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="max-w-2xl text-zinc-400 text-sm sm:text-lg md:text-xl leading-relaxed mb-10 md:mb-14 px-4"
          >
            KindNet uses AI-powered safety features to promote positive interactions, reward kindness, and create a healthier online experience for everyone.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="flex flex-col sm:flex-row justify-center items-center gap-4 w-full sm:w-auto"
          >
            <Link href="/register" className="w-full sm:w-auto">
              <Button className="w-full sm:w-auto rounded-full bg-white text-black hover:bg-gray-200 px-8 md:px-10 py-6 md:py-7 text-base md:text-lg font-bold shadow-2xl transition-all hover:scale-105 active:scale-95">
                Get Started
              </Button>
            </Link>
            <Button variant="outline" asChild className="w-full sm:w-auto rounded-full border-white/20 bg-white/5 backdrop-blur-md hover:bg-white/10 px-8 md:px-10 py-6 md:py-7 text-base md:text-lg font-medium transition-all text-white hover:border-white/40">
              <a href="#features">Learn More</a>
            </Button>
          </motion.div>
        </div>

        {/* Scroll indicator - Hidden on very short screens to avoid overlap */}
        <motion.div 
          onClick={scrollToFeatures}
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.5 }}
          whileHover={{ opacity: 1 }}
          className="hidden sm:flex absolute bottom-8 md:bottom-12 left-1/2 -translate-x-1/2 animate-bounce cursor-pointer flex-col items-center gap-2 group"
        >
           <span className="text-[9px] md:text-[10px] uppercase tracking-[0.3em] font-bold group-hover:text-purple-400 transition-colors">Scroll down</span>
           <ChevronDown className="h-4 w-4 md:h-5 md:w-5 group-hover:text-purple-400 transition-colors" />
        </motion.div>
      </main>
      
      {/* {Feature Section} */}
      <section 
        id="features" 
        className="relative z-10 bg-[#09090b] pt-32 pb-40"
        style={{
          maskImage: 'linear-gradient(to bottom, transparent, black 150px)',
          WebkitMaskImage: 'linear-gradient(to bottom, transparent, black 150px)'
        }}
      >
        {/* Background Elements - Kept as per your design */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div animate={{ x: [0, 40, 0], y: [0, -50, 20, 0], rotate: 360, scale: [1, 1.2, 1], opacity: [0.1, 0.5, 0.7] }} transition={{ duration: 20, repeat: Infinity, ease: "linear" }} className="absolute top-20 right-[15%] z-0"><Circle className="text-yellow-400 h-16 w-16" /></motion.div>
          <motion.div animate={{ x: [0, -30, 20, 0], y: [0, 40, -40, 0], scale: [1, 1.4, 1], opacity: [0.1, 0.6, 0.1] }} transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }} className="absolute top-40 left-[10%] z-0"><Shield className="text-green-400 h-8 w-8" /></motion.div>
          <motion.div animate={{ x: [0, 50, -30, 0], y: [0, -60, 30, 0], rotate: -360, scale: [1, 1.3, 1], opacity: [0.1, 0.3, 0.1] }} transition={{ duration: 25, repeat: Infinity, ease: "linear" }} className="absolute top-[60%] right-[10%] z-0"><Shield className="text-blue-400 h-12 w-12" /></motion.div>
          <motion.div animate={{ y: [50, -20, 50], scale: [1, 1.3, 1], opacity: [0.1, 0.35, 0.1] }} transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }} className="absolute bottom-30 left-[15%] z-0"><Heart className="text-[#B620C4] h-10 w-10" /></motion.div>
        </div>

        <div className="max-w-7xl mx-auto text-center relative z-10 px-6">
          {/* HEADER SECTION - Matches HowItWorks style */}
          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ margin: "-100px" }} 
            transition={{ duration: 1 }}
            className="mb-24"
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
                Features That <span className="bg-gradient-to-r from-[#B620C4] to-purple-400 bg-clip-text text-transparent">Make a Difference</span>
              </h2>
            </motion.div>
            <p className="text-zinc-500 max-w-xl mx-auto text-lg leading-relaxed">
              KindNet combines social connectivity with powerful safety tools to build a better web.
            </p>
          </motion.div>

          {/* GRID SECTION */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
            {features.map((feature, i) => (
              <motion.div 
                key={feature.id}
                onClick={() => setSelectedId(feature.id)}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.1 * i, ease: "easeOut" }}
                /* RESTORED: items-center for centering and p-8 for spacing */
                className={`group p-8 rounded-[32px] border border-white/5 bg-white/[0.02] hover:bg-white/[0.05] transition-all duration-500 hover:-translate-y-4 cursor-pointer ${feature.border} text-center flex flex-col items-center relative z-20`}
              >
                {/* Icon Container */}
                <div className={`h-14 w-14 rounded-2xl ${feature.color} flex items-center justify-center mb-6 transition-all duration-500 group-hover:scale-110 group-hover:rotate-6 shadow-lg`}>
                  {feature.icon}
                </div>

                {/* Text Content - Restored to Center */}
                <h3 className="text-xl font-bold mb-3 text-white group-hover:text-purple-300 transition-colors">
                  {feature.title}
                </h3>
                <p className="text-zinc-500 text-sm leading-relaxed mb-4">
                  {feature.desc}
                </p>

                {/* Action Text */}
                <span className="text-xs font-bold text-white/40 uppercase tracking-widest group-hover:text-white transition-colors">
                  Read more +
                </span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* PORTAL POP-UP - Matches HowItWorks structure exactly */}
        <AnimatePresence>
          {selectedId && (
            <Portal onClose={() => setSelectedId(null)}>
              <div className="relative w-full max-w-lg mx-auto">
                {/* Close Button */}
                <button 
                  onClick={() => setSelectedId(null)} 
                  className="absolute top-0 right-0 p-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors z-50"
                >
                  <X className="w-5 h-5 text-white/50" />
                </button>

                {/* Feature Icon */}
                <div className={`w-16 h-16 rounded-2xl ${features.find(f => f.id === selectedId)?.color} flex items-center justify-center mb-6 shadow-lg`}>
                  <div className="text-white">
                    {features.find(f => f.id === selectedId)?.icon}
                  </div>
                </div>

                {/* Content */}
                <div className="text-xs font-bold text-white/30 mb-2 uppercase tracking-widest">
                  Feature Detail
                </div>

                <h2 className="text-2xl font-bold mb-4 text-white">
                  {features.find(f => f.id === selectedId)?.title}
                </h2>

                <p className="text-zinc-400 text-base leading-relaxed mb-8">
                  {features.find(f => f.id === selectedId)?.longDesc}
                </p>

                <Button 
                  onClick={() => setSelectedId(null)} 
                  className="w-full rounded-2xl bg-white text-black hover:bg-zinc-200 py-6 text-sm font-bold shadow-xl"
                >
                  Got it
                </Button>
              </div>
            </Portal>
          )}
        </AnimatePresence>
      </section>
          
      <HowItWorks />
      <LandingAction/>
    </div>
  )
}