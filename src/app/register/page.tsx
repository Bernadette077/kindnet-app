// 'use client'

// import { useActionState } from 'react'
// import { register } from './action' // Assuming you'll have a register action
// import Link from 'next/link'
// import { motion } from 'framer-motion'
// import { Button } from "@/components/ui/(LandingPage)/button"
// import { Input } from "@/components/ui/(LandingPage)/input"
// import { Label } from "@/components/ui/(LandingPage)/label"
// import { ArrowLeft, UserCircle2 } from 'lucide-react'

// export default function RegisterPage() {
//   // Assuming you'll have a separate 'register' server action
//   const [state, formAction, pending] = useActionState(register, null)

//   return (
//     <div className="relative min-h-screen w-full bg-[#09090b] flex items-center justify-center px-4 overflow-hidden font-sans">
      
//       {/* 1. Background Orbs (Matching Landing Page) */}
//       <div className="absolute top-[-15%] left-[20%] w-[600px] h-[600px] bg-yellow-400 opacity-[0.08] blur-[150px] rounded-full pointer-events-none" />
//       <div className="absolute bottom-[-10%] right-[-10%] w-[400px] h-[400px] bg-[#B620C4] opacity-[0.12] blur-[100px] rounded-full pointer-events-none" />

//       {/* 2. Back to Home Link */}
//       <Link href="/" className="absolute top-8 left-8 flex items-center gap-2 text-white/40 hover:text-white transition-colors text-xs font-bold uppercase tracking-widest">
//         <ArrowLeft className="w-4 h-4" />
//         Back to Home
//       </Link>

//       <motion.div 
//         initial={{ opacity: 0, y: 20 }}
//         animate={{ opacity: 1, y: 0 }}
//         className="w-full max-w-md z-10"
//       >
//         {/* 3. The Glass Card */}
//         <div className="bg-white/[0.03] backdrop-blur-xl border border-white/10 p-8 md:p-10 rounded-[2rem] shadow-2xl">
          
//           <div className="text-center mb-10">
//              <UserCircle2 className="h-10 w-10 text-white/60 mx-auto mb-4" />
//              <h1 className="text-3xl font-black tracking-tighter text-white mb-2">Join KindNet</h1>
//              <p className="text-white/40 text-sm">Create your account and start spreading kindness.</p>
//           </div>

//           <form action={formAction} className="space-y-6">
//             {state?.error && (
//               <p className="text-xs font-bold text-red-400 text-center bg-red-400/10 p-3 rounded-xl border border-red-400/20">
//                 {state.error}
//               </p>
//             )}

//             <div className="space-y-2">
//               <Label htmlFor="username" className="text-xs uppercase tracking-widest text-white/50 font-bold ml-1">Username</Label>
//               <Input 
//                 name="username" 
//                 id="username" 
//                 type="text" 
//                 placeholder="yourkindname" 
//                 required 
//                 className="bg-white/5 border-white/10 rounded-xl h-12 text-white placeholder:text-white/20 focus:border-yellow-400 transition-all" // Yellow focus border
//               />
//             </div>

//             <div className="space-y-2">
//               <Label htmlFor="email" className="text-xs uppercase tracking-widest text-white/50 font-bold ml-1">Email Address</Label>
//               <Input 
//                 name="email" 
//                 id="email" 
//                 type="email" 
//                 placeholder="name@student.usm.my" 
//                 required 
//                 className="bg-white/5 border-white/10 rounded-xl h-12 text-white placeholder:text-white/20 focus:border-yellow-400 transition-all" // Yellow focus border
//               />
//             </div>

//             <div className="space-y-2">
//               <Label htmlFor="password" className="text-xs uppercase tracking-widest text-white/50 font-bold ml-1">Password</Label>
//               <Input 
//                 name="password" 
//                 id="password" 
//                 type="password" 
//                 required 
//                 className="bg-white/5 border-white/10 rounded-xl h-12 text-white focus:border-yellow-400 transition-all" // Yellow focus border
//               />
//             </div>

//             <Button 
//               className="w-full bg-gradient-to-r from-yellow-400 to-orange-500 text-black hover:from-yellow-300 hover:to-orange-400 h-12 rounded-xl font-bold text-base transition-transform active:scale-[0.98] shadow-lg shadow-yellow-400/20" 
//               type="submit" 
//               disabled={pending}
//             >
//               {pending ? "Creating Account..." : "Register Now"}
//             </Button>
//           </form>

//           <div className="mt-8 text-center">
//             <p className="text-white/30 text-xs">
//               Already have an account?{' '}
//               <Link href="/login" className="text-white hover:text-yellow-400 font-bold transition-colors">
//                 Sign In
//               </Link>
//             </p>
//           </div>
//         </div>
//       </motion.div>
//     </div>
//   )
// }

'use client'

import { useActionState } from 'react'
import { register } from './action'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Button } from "@/components/ui/(LandingPage)/button"
import { Input } from "@/components/ui/(LandingPage)/input"
import { Label } from "@/components/ui/(LandingPage)/label"
import { ArrowLeft } from 'lucide-react'

export default function RegisterPage() {
  const [state, formAction, pending] = useActionState(register, null)

  return (
    <div className="relative min-h-screen w-full bg-[#09090b] flex items-center justify-center px-4 overflow-hidden font-sans">
      
      {/* 1. GLOBAL BACKGROUND ORBS */}
      <div className="absolute inset-0 z-0 pointer-events-none backdrop-blur-2xl/60 bg-purple-950/20">
        <motion.div 
          animate={{ x: [0, '10vw', '-5vw', 0], y: [0, '-5vh', '8vh', 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          style={{ mixBlendMode: 'plus-lighter' }}
          className="absolute top-[-40%] left-[-10%] w-[80vw] md:w-[50vw] h-[80vw] md:h-[50vw] bg-[#2c78e3] opacity-[0.07] md:opacity-[0.3] blur-[80px] md:blur-[150px] rounded-full"
        />
        <motion.div 
          animate={{ x: [0, '-10vw', '5vw', 0], y: [0, '8vh', '-70vh', 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          style={{ mixBlendMode: 'plus-lighter' }}
          className="absolute bottom-[-0%] right-[-10%] w-[90vw] md:w-[60vw] h-[20vw] md:h-10vw] bg-[#f2ad0c] opacity-[0.07] md:opacity-[0.1] blur-[100px] md:blur-[160px] rounded-full"
        />
      </div>

      {/* 2. NAVIGATION */}
      <Link href="/" className="absolute top-8 left-8 flex items-center gap-2 text-white/40 hover:text-white transition-colors text-xs font-bold uppercase tracking-widest z-50">
        <ArrowLeft className="w-4 h-4" />
        Back to Home
      </Link>

      {/* 3. SPLIT PANEL CONTAINER */}
      <main className="relative z-10 w-full max-w-[450px] md:max-w-5xl grid grid-cols-1 md:grid-cols-2 bg-black/80 backdrop-blur-3xl rounded-[3rem] border border-white/10 overflow-hidden shadow-[0_0_50px_-12px_rgba(79,10,190,0.4)]">
        
        {/* LEFT SIDE: UNCHANGED */}
        <div className="relative hidden md:flex p-4">
          <div className="relative w-full h-full flex flex-col justify-between p-10 overflow-hidden rounded-[2rem] border border-purple-950 group">
            <div 
                className="absolute inset-0 z-0 transition-transform duration-700 group-hover:scale-110"
                style={{ 
                  backgroundImage: `linear-gradient(to bottom, rgba(3, 3, 5, 0.1), rgba(3, 3, 5, 0.9)), url('/register-bg.webp')`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center'
              }}
            />
            <div className="relative z-10"></div>
            <div className="relative z-10 space-y-4">
              <h2 className="text-4xl font-black text-white leading-tight tracking-tighter">
                Get Started with <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ff00ff] to-[#4e46e5]">
                  KindNet.
                </span>
              </h2>
              <p className="text-white/60 max-w-xs text-sm leading-relaxed font-medium">
                Join thousands of individuals promoting kindness and AI-powered safety across the KindNet app.
              </p>
            </div>
          </div>
        </div>

        {/* RIGHT SIDE: DATA COLLECTION LAYOUT */}
        <div className="p-8 md:p-12 flex flex-col justify-center max-h-[90vh] overflow-y-auto scrollbar-hide">
          <div className="mb-6 text-center md:text-left">
            <h1 className="text-2xl font-black tracking-tighter text-white mb-1">Create Account</h1>
            <p className="text-white/40 text-[13px]">Enter your details to join KindNet</p>
          </div>

          <form action={formAction} className="space-y-4">
            
            {/* Row 1: Email (Full Width) */}
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase tracking-widest text-white/50 font-bold ml-1">Email Address</Label>
              <Input 
                name="email" type="email" required
                placeholder="name@kindnet.com" 
                className="bg-white/5 border-white/10 rounded-xl h-11 text-white placeholder:text-white/20 focus:border-[#ff00ff]/50 transition-all outline-none text-sm"
              />
            </div>

            {/* Row 2: Account Tag & Password (Split) */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase tracking-widest text-white/50 font-bold ml-1">Account Tag</Label>
                <Input 
                  name="username" required
                  placeholder="@username" 
                  className="bg-white/5 border-white/10 rounded-xl h-11 text-white placeholder:text-white/20 focus:border-[#ff00ff]/50 transition-all outline-none text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase tracking-widest text-white/50 font-bold ml-1">Password</Label>
                <Input 
                  name="password" type="password" required
                  placeholder="••••••••"
                  className="bg-white/5 border-white/10 rounded-xl h-11 text-white focus:border-[#ff00ff]/50 transition-all outline-none text-sm"
                />
              </div>
            </div>

            {/* Row 3: Names (Split) */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase tracking-widest text-white/50 font-bold ml-1">First Name</Label>
                <Input 
                  name="firstName" required
                  placeholder="John" 
                  className="bg-white/5 border-white/10 rounded-xl h-11 text-white placeholder:text-white/20 focus:border-white/20 transition-all outline-none text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase tracking-widest text-white/50 font-bold ml-1">Last Name</Label>
                <Input 
                  name="lastName" required
                  placeholder="Doe" 
                  className="bg-white/5 border-white/10 rounded-xl h-11 text-white placeholder:text-white/20 focus:border-white/20 transition-all outline-none text-sm"
                />
              </div>
            </div>

            {/* Row 4: Birthday (3 Columns) */}
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase tracking-widest text-white/50 font-bold ml-1">Birthday</Label>
              <div className="grid grid-cols-3 gap-3">
                {/* Day Input */}
                <Input 
                  name="dob_day" 
                  type="number" 
                  placeholder="Day" 
                  min="1" 
                  max="31" 
                  className="bg-white/5 border-white/10 rounded-xl h-11 text-white text-center text-sm focus:border-[#ff00ff]/50 outline-none transition-all" 
                />

                {/* Month Dropdown */}
                <div className="relative">
                  <select 
                    name="dob_month"
                    defaultValue=""
                    className="w-full bg-white/5 border border-white/10 rounded-xl h-11 text-white px-3 text-sm focus:border-[#ff00ff]/50 outline-none transition-all appearance-none cursor-pointer"
                  >
                    <option value="" disabled className="bg-[#09090b]">Month</option>
                    <option value="1" className="bg-[#09090b]">January</option>
                    <option value="2" className="bg-[#09090b]">February</option>
                    <option value="3" className="bg-[#09090b]">March</option>
                    <option value="4" className="bg-[#09090b]">April</option>
                    <option value="5" className="bg-[#09090b]">May</option>
                    <option value="6" className="bg-[#09090b]">June</option>
                    <option value="7" className="bg-[#09090b]">July</option>
                    <option value="8" className="bg-[#09090b]">August</option>
                    <option value="9" className="bg-[#09090b]">September</option>
                    <option value="10" className="bg-[#09090b]">October</option>
                    <option value="11" className="bg-[#09090b]">November</option>
                    <option value="12" className="bg-[#09090b]">December</option>
                  </select>
                  {/* Small custom arrow icon for the dropdown */}
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-white/20 text-[10px]">
                    ▼
                  </div>
                </div>

                {/* Year Input */}
                <Input 
                  name="dob_year" 
                  type="number" 
                  placeholder="Year" 
                  min="1920" 
                  max="2026" 
                  className="bg-white/5 border-white/10 rounded-xl h-11 text-white text-center text-sm focus:border-[#ff00ff]/50 outline-none transition-all" 
                />
              </div>
            </div>

            <Button className="w-full bg-white text-black hover:bg-gray-200 h-12 rounded-xl font-bold text-base mt-2 shadow-lg active:scale-[0.98] transition-all">
              Create Account
            </Button>
          </form>

          <p className="mt-6 text-center text-white/20 text-xs">
            Already part of the hub? <Link href="/login" className="text-white/60 font-bold hover:text-white transition-colors">Sign In</Link>
          </p>
        </div>
      </main>

      {/* Global CSS for hidden scrollbar */}
      <style jsx global>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  )
}