"use client";

import React from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Button } from '@/components/ui/(LandingPage)/button';

const LandingAction = () => {
  const { scrollYProgress } = useScroll();
  const yGlow = useTransform(scrollYProgress, [0.8, 1], [0, -50]);

  return (
    <section className="relative bg-[#09090b] pt-60 pb-5 overflow-hidden">
      
      {/* Background Decor */}
      <motion.div 
        animate={{ scale: [1, 1.2, 1], opacity: [0.15, 0.25, 0.15] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-1/2 left-1/4 w-[400px] h-[400px] bg-purple-600 rounded-full blur-[120px] pointer-events-none"
      />
      
      <motion.div 
        style={{ 
          y: yGlow,
          background: 'radial-gradient(50% 50% at 50% 100%, #B620C4 0%, transparent 100%)',
          filter: 'blur(100px)'
        }}
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[80%] h-[400px] opacity-30 pointer-events-none"
      />

      <div className="max-w-4xl mx-auto relative z-10 px-6">
        {/* OUTER BOX: Handles appearing/disappearing on scroll */}
        <motion.div
          initial={{ opacity: 0, y: 100, scale: 0.9 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 100, scale: 0.9 }}
          viewport={{ once: false, amount: 0.3, margin: "-100px" }}
          transition={{ 
            type: "spring",
            stiffness: 100,
            damping: 20,
            duration: 0.8 
          }}
          className="relative bg-gradient-to-b from-white/5 to-transparent border border-white/10 backdrop-blur-xl rounded-[48px] py-20 px-10 md:px-20 text-center overflow-hidden shadow-2xl"
        >
          {/* THE EXACT HOWITWORKS LOGIC FOR TEXT */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ margin: "-100px" }} 
            transition={{ duration: 1 }}
            className="relative z-10 text-white"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.5 }}
              // This is the infinite loop logic from HowItWorks
              whileHover={{ 
                y: [0, -10, 0],
                transition: { 
                  duration: 1, 
                  repeat: Infinity, 
                  ease: "easeInOut" 
                }
              }}
            >
              <h2 className="text-4xl md:text-6xl font-black text-white mb-6 tracking-tighter leading-[1.1] cursor-default">
                Ready to Join a <br />
                <span className="bg-gradient-to-r from-[#B620C4] via-purple-400 to-[#B620C4] bg-[length:200%_auto] animate-gradient-x bg-clip-text text-transparent">
                  Kinder Community?
                </span>
              </h2>
            </motion.div>
            
            <p className="text-zinc-400 max-w-lg mx-auto text-lg md:text-xl leading-relaxed mb-12 font-medium">
              Start earning Kindness Points today and be part of the movement to make social media a better place.
            </p>
          </motion.div>

          {/* Button section */}
        <Link href="/register">
        <motion.div 
            whileHover={{ scale: 1.05, filter: "brightness(1.2)" }} 
            whileTap={{ scale: 0.98 }}
            className="relative inline-block cursor-pointer"
        >
            {/* Purple Glow Background */}
            <div className="absolute -inset-1 bg-gradient-to-r from-[#B620C4] to-purple-500 rounded-full blur opacity-30 transition duration-500" />
            
            <Button className="relative bg-white text-black text-lg font-bold px-12 py-8 rounded-full transition-all shadow-2xl">
            Create your Account &rarr;
            </Button>
        </motion.div>
        </Link>
        </motion.div>
      </div>

      {/* Footer */}
        <footer className="max-w-7xl mx-auto mt-40 px-6 md:px-20 pb-1">
        {/* Thinner, more subtle line */}
        <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-white/5 to-transparent mb-5" />
        
        <div className="flex justify-center items-center">
            <p className="text-white/35 text-[9px] md:text-xs tracking-[0.2em] font-medium uppercase text-center">
            © 2026 <span className="text-white/50 mx-1">Bernadette Lee</span> 
            <span className="mx-3 text-white/10">•</span> 
            Computer Science Final Year Project
            </p>
        </div>
        </footer>
    </section>
  );
};

export default LandingAction;