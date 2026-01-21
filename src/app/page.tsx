"use client"
import { useState } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { ShieldCheck, BarChart3, Gift, Users, ChevronDown, Sparkles, Heart, X, Shield, Circle } from "lucide-react"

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
    <div className="relative min-h-screen w-full bg-black text-white overflow-hidden font-sans">

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes slow-pulse {
          0%, 100% { opacity: 0.4; transform: translateX(-50%) scale(1); }
          50% { opacity: 0.6; transform: translateX(-50%) scale(1.1); }
        }
        @keyframes slow-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-slow-pulse { animation: slow-pulse 4s ease-in-out infinite; }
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

      <div className="absolute top-40 left-[12%] animate-bounce duration-[4000ms] opacity-20">
        <Heart className="text-[#B620C4] h-8 w-8" />
      </div>
      <div className="absolute top-60 right-[18%] animate-pulse opacity-20">
        <Sparkles className="text-yellow-400 h-10 w-10" />
      </div>

      <nav className="relative z-10 flex items-center justify-between px-8 py-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-2 group cursor-pointer">
          <div className="h-8 w-8 rounded-full border-2 border-white/80 group-hover:border-purple-400 transition-colors shadow-[0_0_15px_rgba(182,32,196,0.5)]" />
          <span className="text-2xl font-bold tracking-tight">KindNet.</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/login">
            <Button variant="outline" className="rounded-full bg-white text-black hover:bg-gray-200 border-none px-6 transition-transform hover:scale-105">
              Sign In
            </Button>
          </Link>
          <Link href="/signup">
            <Button variant="outline" className="rounded-full border-white/40 bg-transparent hover:bg-white/10 px-6 text-white transition-transform hover:scale-105">
              Sign Up
            </Button>
          </Link>
        </div>
      </nav>

      <main className="relative z-10 flex flex-col items-center justify-center text-center px-4 pt-32 pb-64">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ margin: "-100px" }}
          transition={{ duration: 0.5 }}
          whileHover={{ 
            y: [0, -15, 0],
            transition: { duration: 2, repeat: Infinity, ease: "easeInOut" }
          }}
          className="mb-6 cursor-default transition-all duration-300 ease-out"
        >
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight">
            <span className="block">Social Media That</span>
            <span className="bg-gradient-to-r from-yellow-200 via-yellow-400 to-yellow-600 bg-clip-text text-transparent drop-shadow-[0_0_15px_rgba(250,204,21,0.3)] block">
              Cares About You
            </span>
          </h1>
        </motion.div>
        
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ margin: "-100px" }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="max-w-xl text-gray-400 text-sm md:text-base leading-relaxed mb-10"
        >
          KindNet uses AI-powered safety features to promote positive interactions, reward kindness, and create a healthier online experience for everyone.
        </motion.p>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ margin: "-100px" }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="flex flex-wrap justify-center gap-3"
        >
          <Button className="rounded-full bg-white text-black hover:bg-gray-200 px-9 py-3 text-sm font-bold shadow-xl transition-all hover:shadow-purple-500/20">
            Explore
          </Button>
          <Button variant="outline" asChild className="rounded-full border-white/1000 bg-white/5 backdrop-blur-sm hover:bg-white/10 px-6 py-3 text-sm font-medium transition-all text-white">
            <a href="#features">Learn More</a>
          </Button>
        </motion.div>

        <motion.div 
          onClick={scrollToFeatures}
          whileTap={{ scale: 0.9 }}
          className="mt-20 animate-bounce opacity-50 hover:opacity-100 cursor-pointer flex flex-col items-center gap-2 transition-opacity duration-300 group"
        >
           <span className="text-xs uppercase tracking-widest font-semibold group-hover:text-purple-400 transition-colors">Scroll down</span>
           <ChevronDown className="h-6 w-6 group-hover:text-purple-400 transition-colors" />
        </motion.div>
      </main>

      <section 
        id="features" 
        className="relative z-10 bg-[#09090b] pt-32 pb-40"
        style={{
          maskImage: 'linear-gradient(to bottom, transparent, black 150px)',
          WebkitMaskImage: 'linear-gradient(to bottom, transparent, black 150px)'
        }}
      >
        <motion.div 
          animate={{ 
            x: [0, 40, -0, 0], 
            y: [0, -50, 20, 0], 
            rotate: 360,
            scale: [1, 1.2, 1],
            opacity: [0.1, 0.5, 0.7] 
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute top-20 right-[15%] z-0"
        >
          <Circle className="text-yellow-400 h-16 w-16" />
        </motion.div>

        <motion.div 
          animate={{ 
            x: [0, -30, 20, 0], 
            y: [0, 40, -40, 0],
            scale: [1, 1.4, 1], 
            opacity: [0.1, 0.6, 0.1] 
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-40 left-[10%] z-0"
        >
          <Shield className="text-green-400 h-8 w-8" />
        </motion.div>

        <motion.div 
          animate={{ 
            x: [0, 50, -30, 0], 
            y: [0, -60, 30, 0], 
            rotate: -360,
            scale: [1, 1.3, 1],
            opacity: [0.1, 0.3, 0.1]
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute top-[60%] right-[10%] z-0"
        >
          <Shield className="text-blue-400 h-12 w-12" />
        </motion.div>

        <motion.div 
          animate={{ 
            y: [50, -20, 50], 
            scale: [1, 1.3, 1],
            opacity: [0.1, 0.35, 0.1]
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-30 left-[15%] z-0"
        >
          <Heart className="text-[#B620C4] h-10 w-10" />
        </motion.div>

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
              <h2 className="text-3xl md:text-5xl font-extrabold mb-4 tracking-tight text-white">
                Features That <span className="text-[#B620C4]/60 drop-shadow-[0_0_15px_rgba(182,32,196,0.9)]">Make a Difference</span>
              </h2>
              
              <p className="text-zinc-500 max-w-2xl mx-auto mb-20 text-sm md:text-base leading-relaxed">
                KindNet combines social connectivity with powerful safety tools to build a better web.
              </p>
            </motion.div>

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
                  <div className={`h-14 w-14 rounded-2xl ${feature.color} flex items-center justify-center mb-6 transition-all duration-500 group-hover:scale-110 group-hover:rotate-6`}>
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-white group-hover:text-purple-300 transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-zinc-500 text-sm leading-relaxed mb-4">
                    {feature.desc}
                  </p>
                  <span className="text-xs font-bold text-white/40 uppercase tracking-widest group-hover:text-white transition-colors">
                    Read more +
                  </span>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        <AnimatePresence>
          {selectedId && (
            <>
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedId(null)}
                className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100]"
              />
              
              <div className="fixed inset-0 z-[101] flex items-center justify-center p-4 pointer-events-none">
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 20 }}
                  className="w-full max-w-lg bg-zinc-900/95 border border-white/10 p-8 md:p-12 rounded-[40px] shadow-2xl backdrop-blur-2xl pointer-events-auto relative"
                >
                  <button 
                    onClick={() => setSelectedId(null)}
                    className="absolute top-6 right-6 p-2 rounded-full bg-white/5 hover:bg-white/10"
                  >
                    <X className="w-5 h-5 text-white/50" />
                  </button>

                  <div className={`h-16 w-16 rounded-2xl mb-8 flex items-center justify-center ${features.find(f => f.id === selectedId)?.color}`}>
                    {features.find(f => f.id === selectedId)?.icon}
                  </div>

                  <h2 className="text-3xl font-bold mb-4 text-white">
                    {features.find(f => f.id === selectedId)?.title}
                  </h2>
                  
                  <p className="text-zinc-400 text-lg leading-relaxed mb-8">
                    {features.find(f => f.id === selectedId)?.longDesc}
                  </p>

                  <Button 
                    onClick={() => setSelectedId(null)}
                    className="w-full rounded-full bg-white text-black hover:bg-zinc-200 py-6 text-base font-bold"
                  >
                    Close
                  </Button>
                </motion.div>
              </div>
            </>
          )}
        </AnimatePresence>
      </section>
    </div>
  )
}