'use client'

import { useActionState } from 'react'
import { login } from './action'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Button } from "@/components/ui/(LandingPage)/button"
import { Input } from "@/components/ui/(LandingPage)/input"
import { Label } from "@/components/ui/(LandingPage)/label"
import { ArrowLeft } from 'lucide-react'

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(login, null)

  return (
    <div className="relative min-h-screen w-full bg-[#09090b] flex items-center justify-center px-4 overflow-hidden font-sans">
      
      {/* 1. Background Orbs (Matching Landing Page) */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-[#B620C4] opacity-30 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[400px] h-[400px] bg-purple-600 opacity-40 blur-[100px] rounded-full pointer-events-none" />

      {/* NEW: Light purple gradient behind the box that disappears on small screens */}
      <div 
        className="absolute w-[600px] h-[600px] rounded-full pointer-events-none 
                   bg-[radial-gradient(circle,rgba(182,32,196,0.15)_0%,rgba(182,32,196,0)_70%)] 
                   blur-3xl transition-opacity duration-500
                   opacity-0 md:opacity-40 lg:opacity-100" 
      />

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
             <h1 className="text-3xl font-black tracking-tighter text-white mb-2">Welcome Back</h1>
             <p className="text-white/40 text-sm">Continue your journey with KindNet</p>
          </div>

          <form action={formAction} className="space-y-6">
            {state?.error && (
              <p className="text-xs font-bold text-red-400 text-center bg-red-400/10 p-3 rounded-xl border border-red-400/50">
                {state.error}
              </p>
            )}

            <div className="space-y-2">
              <Label htmlFor="email" className="text-xs uppercase tracking-widest text-white/50 font-bold ml-1">Email Address</Label>
              <Input 
                name="email" 
                id="email" 
                type="email" 
                placeholder="name@student.usm.my" 
                required 
                className="bg-white/5 border-white/10 rounded-xl h-12 text-white placeholder:text-white/20 focus:border-[#B620C4] transition-all"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <Label htmlFor="password" name="password" className="text-xs uppercase tracking-widest text-white/50 font-bold">Password</Label>
                <Link href="#" className="text-[10px] text-[#B620C4] hover:underline uppercase font-bold tracking-tighter">Forgot?</Link>
              </div>
              <Input 
                name="password" 
                id="password" 
                type="password" 
                required 
                className="bg-white/5 border-white/10 rounded-xl h-12 text-white focus:border-[#B620C4] transition-all"
              />
            </div>

            <Button 
              className="w-full bg-white text-black hover:bg-gray-200 h-12 rounded-xl font-bold text-base transition-transform active:scale-[0.98] shadow-lg shadow-white/5" 
              type="submit" 
              disabled={pending}
            >
              {pending ? "Authenticating..." : "Sign In to Hub"}
            </Button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-white/30 text-xs">
              New to the community?{' '}
              <Link href="/register" className="text-white hover:text-[#B620C4] font-bold transition-colors">
                Create Account
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}