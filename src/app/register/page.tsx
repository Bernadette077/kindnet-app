'use client'

import { useActionState } from 'react'
import { register } from './action' // Assuming you'll have a register action
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Button } from "@/components/ui/(LandingPage)/button"
import { Input } from "@/components/ui/(LandingPage)/input"
import { Label } from "@/components/ui/(LandingPage)/label"
import { ArrowLeft, UserCircle2 } from 'lucide-react'

export default function RegisterPage() {
  // Assuming you'll have a separate 'register' server action
  const [state, formAction, pending] = useActionState(register, null)

  return (
    <div className="relative min-h-screen w-full bg-[#09090b] flex items-center justify-center px-4 overflow-hidden font-sans">
      
      {/* 1. Background Orbs (Matching Landing Page) */}
      <div className="absolute top-[-15%] left-[20%] w-[600px] h-[600px] bg-yellow-400 opacity-[0.08] blur-[150px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[400px] h-[400px] bg-[#B620C4] opacity-[0.12] blur-[100px] rounded-full pointer-events-none" />

      {/* 2. Back to Home Link */}
      <Link href="/" className="absolute top-8 left-8 flex items-center gap-2 text-white/40 hover:text-white transition-colors text-xs font-bold uppercase tracking-widest">
        <ArrowLeft className="w-4 h-4" />
        Back to Home
      </Link>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md z-10"
      >
        {/* 3. The Glass Card */}
        <div className="bg-white/[0.03] backdrop-blur-xl border border-white/10 p-8 md:p-10 rounded-[2rem] shadow-2xl">
          
          <div className="text-center mb-10">
             <UserCircle2 className="h-10 w-10 text-white/60 mx-auto mb-4" />
             <h1 className="text-3xl font-black tracking-tighter text-white mb-2">Join KindNet</h1>
             <p className="text-white/40 text-sm">Create your account and start spreading kindness.</p>
          </div>

          <form action={formAction} className="space-y-6">
            {state?.error && (
              <p className="text-xs font-bold text-red-400 text-center bg-red-400/10 p-3 rounded-xl border border-red-400/20">
                {state.error}
              </p>
            )}

            <div className="space-y-2">
              <Label htmlFor="username" className="text-xs uppercase tracking-widest text-white/50 font-bold ml-1">Username</Label>
              <Input 
                name="username" 
                id="username" 
                type="text" 
                placeholder="yourkindname" 
                required 
                className="bg-white/5 border-white/10 rounded-xl h-12 text-white placeholder:text-white/20 focus:border-yellow-400 transition-all" // Yellow focus border
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-xs uppercase tracking-widest text-white/50 font-bold ml-1">Email Address</Label>
              <Input 
                name="email" 
                id="email" 
                type="email" 
                placeholder="name@student.usm.my" 
                required 
                className="bg-white/5 border-white/10 rounded-xl h-12 text-white placeholder:text-white/20 focus:border-yellow-400 transition-all" // Yellow focus border
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-xs uppercase tracking-widest text-white/50 font-bold ml-1">Password</Label>
              <Input 
                name="password" 
                id="password" 
                type="password" 
                required 
                className="bg-white/5 border-white/10 rounded-xl h-12 text-white focus:border-yellow-400 transition-all" // Yellow focus border
              />
            </div>

            <Button 
              className="w-full bg-gradient-to-r from-yellow-400 to-orange-500 text-black hover:from-yellow-300 hover:to-orange-400 h-12 rounded-xl font-bold text-base transition-transform active:scale-[0.98] shadow-lg shadow-yellow-400/20" 
              type="submit" 
              disabled={pending}
            >
              {pending ? "Creating Account..." : "Register Now"}
            </Button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-white/30 text-xs">
              Already have an account?{' '}
              <Link href="/login" className="text-white hover:text-yellow-400 font-bold transition-colors">
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}