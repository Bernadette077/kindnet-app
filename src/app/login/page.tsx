'use client'

import { useActionState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { login } from './action'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from "@/components/ui/(LandingPage)/button"
import { Input } from "@/components/ui/(LandingPage)/input"
import { Label } from "@/components/ui/(LandingPage)/label"
import { ArrowLeft, Loader2, CheckCircle2 } from 'lucide-react'

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(login, null)
  const router = useRouter()

  // Effect to handle redirection after a short delay to show the success message
  useEffect(() => {
    if (state?.success) {
      const timer = setTimeout(() => {
        router.push('/feeds')
      }, 2000)
      return () => clearTimeout(timer)
    }
  }, [state?.success, router])

  return (
    <div className="relative min-h-screen w-full bg-[#030305] flex items-center justify-center p-4 md:p-8 overflow-hidden font-sans">
      
      {/* 1. GLOBAL BACKGROUND ORBS */}
      <div className="absolute inset-0 z-0 pointer-events-none backdrop-blur-2xl/60 bg-purple-950/20">
        <motion.div 
          animate={{ x: [0, '10vw', '-5vw', 0], y: [0, '-5vh', '8vh', 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          style={{ mixBlendMode: 'plus-lighter' }}
          className="absolute top-[-40%] left-[-10%] w-[80vw] md:w-[50vw] h-[80vw] md:h-[50vw] bg-[#b628b6] opacity-[0.07] md:opacity-[0.3] blur-[80px] md:blur-[150px] rounded-full"
        />
        <motion.div 
          animate={{ x: [0, '-10vw', '5vw', 0], y: [0, '8vh', '-70vh', 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          style={{ mixBlendMode: 'plus-lighter' }}
          className="absolute bottom-[-0%] right-[-10%] w-[90vw] md:w-[60vw] h-[20vw] md:h-10vw] bg-[#1f9690] opacity-[0.07] md:opacity-[0.5] blur-[100px] md:blur-[160px] rounded-full"
        />
      </div>

      {/* 2. NAVIGATION */}
      <Link href="/" className="absolute top-8 left-8 flex items-center gap-2 text-white/40 hover:text-white transition-colors text-xs font-bold uppercase tracking-widest z-50">
        <ArrowLeft className="w-4 h-4" />
        Back to Home
      </Link>

      {/* 3. SPLIT PANEL CONTAINER - Width modification starts here */}
      <main className="relative z-10 w-full max-w-[450px] md:max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 bg-black/80 backdrop-blur-3xl rounded-[3rem] border border-white/10 overflow-hidden shadow-[0_0_50px_-12px_rgba(79,10,190,0.4)]">
        
        {/* LEFT SIDE */}
        <div className="relative hidden md:flex p-4">
          <div className="relative w-full h-full min-h-[500px] flex flex-col justify-between p-10 overflow-hidden rounded-[2rem] border border-purple-950 group">
            <div 
                className="absolute inset-0 z-0 transition-transform duration-700 group-hover:scale-110"
                style={{ 
                    backgroundImage: `linear-gradient(to bottom, rgba(3, 3, 5, 0.1), rgba(3, 3, 5, 0.9)), url('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop')`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center'
                }}
            />
            <div className="relative z-10"></div>
            <div className="relative z-10 space-y-4">
              <h2 className="text-4xl font-black text-white leading-tight tracking-tighter">
                The Hub of <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ff00ff] to-[#e89b1e]">
                  Positive Space.
                </span>
              </h2>
              <p className="text-white/60 max-w-xs text-sm leading-relaxed font-medium">
                Join thousands of individuals promoting kindness and AI-powered safety across the KindNet app.
              </p>
            </div>
          </div>
        </div>

        {/* RIGHT SIDE - Form size restricted for desktop while maintaining mobile fit */}
        <div className="p-8 md:p-16 flex flex-col justify-center min-h-[500px]">
          <div className="w-full max-w-[340px] mx-auto">
            <div className="mb-12 text-center">
              <h1 className="text-3xl font-black tracking-tighter text-white mb-2">Welcome Back</h1>
              <p className="text-white/40 text-sm">Continue your journey with KindNet</p>
            </div>

            <form action={formAction} className="space-y-6">
              {/* NOTIFICATIONS CONTAINER */}
              <AnimatePresence mode="wait">
                {state?.success ? (
                  <motion.div 
                    key="success-alert"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center gap-2 text-center"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <p className="text-emerald-500 text-xs font-bold uppercase tracking-wider">
                      Login Successful
                    </p>
                  </motion.div>
                ) : state?.error ? (
                  <motion.div 
                    key="error-alert"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-bold text-center"
                  >
                    {state.error}
                  </motion.div>
                ) : null}
              </AnimatePresence>

              <div className="space-y-2">
                <Label className="text-[10px] uppercase tracking-widest text-white/50 font-bold ml-1">Username or Email</Label>
                <Input 
                  name="email" type="email" required
                  placeholder="name@kindnet.com" 
                  className="bg-white/5 border-white/10 rounded-xl h-12 text-white placeholder:text-white/20 focus:border-[#ff00ff]/50 transition-all outline-none"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center px-1">
                  <Label className="text-[10px] uppercase tracking-widest text-white/50 font-bold">Password</Label>
                  <Link href="#" className="text-[10px] text-[#ff00ff] font-bold hover:underline">FORGOT?</Link>
                </div>
                <Input 
                  name="password" type="password" required
                  placeholder="••••••••" 
                  className="bg-white/5 border-white/10 rounded-xl h-12 text-white focus:border-[#ff00ff]/50 transition-all outline-none"
                />
              </div>

              <Button 
                disabled={pending || state?.success}
                className="w-full bg-white text-black hover:bg-gray-200 h-12 rounded-xl font-bold text-base mt-4 shadow-lg active:scale-[0.98] transition-all disabled:opacity-70"
              >
                {pending ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Entering Hub...
                  </span>
                ) : state?.success ? (
                  "Verified"
                ) : (
                  "Sign In to Hub"
                )}
              </Button>
            </form>

            <p className="mt-12 text-center text-white/20 text-xs">
              Not part of the hub? <Link href="/register" className="text-white/60 font-bold hover:text-white transition-colors">Create Account</Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}



// 'use client'

// import { useActionState } from 'react'
// import { login } from './action'
// import Link from 'next/link'
// import { motion } from 'framer-motion'
// import { Button } from "@/components/ui/(LandingPage)/button"
// import { Input } from "@/components/ui/(LandingPage)/input"
// import { Label } from "@/components/ui/(LandingPage)/label"
// import { ArrowLeft } from 'lucide-react'

// export default function LoginPage() {
//   const [state, formAction, pending] = useActionState(login, null)

//   return (
//     <div className="relative min-h-screen w-full bg-[#030305] flex items-center justify-center px-4 overflow-hidden font-sans">
      
//       {/* 1. RESPONSIVE VIBRANT BACKGROUND LAYER */}
//       <div className="absolute inset-0 z-0 pointer-events-none">
//         {/* Electric Magenta Orb - Sizes scale with 'vw' */}
//         <motion.div 
//           animate={{
//             x: [0, '10vw', '-5vw', 0],
//             y: [0, '-5vh', '5vh', 0],
//           }}
//           transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
//           style={{ mixBlendMode: 'plus-lighter' }}
//           className="absolute top-[-40%] left-[-10%] w-[80vw] md:w-[50vw] h-[80vw] md:h-[50vw] bg-[#ff00ff] opacity-[0.12] md:opacity-[0.18] blur-[80px] md:blur-[150px] rounded-full"
//         />
        
//         {/* Royal Blue/Indigo Orb - Sizes scale with 'vw' */}
//         <motion.div 
//           animate={{
//             x: [0, '-10vw', '5vw', 0],
//             y: [0, '8vh', '-4vh', 0],
//           }}
//           transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
//           style={{ mixBlendMode: 'plus-lighter' }}
//           className="absolute bottom-[-0%] right-[-10%] w-[90vw] md:w-[60vw] h-[90vw] md:h-[60vw] bg-[#4f46e5] opacity-[0.1] md:opacity-[0.15] blur-[100px] md:blur-[160px] rounded-full"
//         />
//       </div>

//       {/* 2. NAVIGATION */}
//       <Link href="/" className="absolute top-8 left-8 flex items-center gap-2 text-white/40 hover:text-white transition-colors text-xs font-bold uppercase tracking-widest z-20">
//         <ArrowLeft className="w-4 h-4" />
//         Back to Home
//       </Link>

//       {/* 3. THE LOGIN BOX (High Contrast Version) */}
//       <motion.div 
//         initial={{ opacity: 0, y: 20 }}
//         animate={{ opacity: 1, y: 0 }}
//         className="relative w-full max-w-md z-10"
//       >
//         <div className="bg-white/[0.05] backdrop-blur-xl border border-white/20 p-8 md:p-10 rounded-[2rem] shadow-2xl relative overflow-hidden">
          
//           <div className="text-center mb-10">
//              <h1 className="text-3xl font-black tracking-tighter text-white mb-2">Welcome Back</h1>
//              <p className="text-white/40 text-sm">Continue your journey with KindNet</p>
//           </div>

//           <form action={formAction} className="space-y-6">
//             {state?.error && (
//               <p className="text-xs font-bold text-red-400 text-center bg-red-400/10 p-3 rounded-xl border border-red-400/50">
//                 {state.error}
//               </p>
//             )}

//             <div className="space-y-2">
//               <Label htmlFor="email" className="text-xs uppercase tracking-widest text-white/50 font-bold ml-1">Email Address</Label>
//               <Input 
//                 name="email" id="email" type="email" placeholder="name@student.usm.my" required 
//                 className="bg-white/5 border-white/10 rounded-xl h-12 text-white placeholder:text-white/20 focus:border-[#B620C4] transition-all outline-none"
//               />
//             </div>

//             <div className="space-y-2">
//               <div className="flex justify-between items-center px-1">
//                 <Label htmlFor="password" name="password" className="text-xs uppercase tracking-widest text-white/50 font-bold">Password</Label>
//                 <Link href="#" className="text-[10px] text-[#B620C4] hover:underline uppercase font-bold tracking-tighter">Forgot?</Link>
//               </div>
//               <Input 
//                 name="password" id="password" type="password" required 
//                 className="bg-white/5 border-white/10 rounded-xl h-12 text-white focus:border-[#B620C4] transition-all outline-none"
//               />
//             </div>

//             <Button 
//               className="w-full bg-white text-black hover:bg-gray-200 h-12 rounded-xl font-bold text-base transition-transform active:scale-[0.98] shadow-lg shadow-white/5" 
//               type="submit" disabled={pending}
//             >
//               {pending ? "Authenticating..." : "Sign In to Hub"}
//             </Button>
//           </form>

//           <div className="mt-8 text-center">
//             <p className="text-white/30 text-xs">
//               New to the community?{' '}
//               <Link href="/register" className="text-white hover:text-[#B620C4] font-bold transition-colors">
//                 Create Account
//               </Link>
//             </p>
//           </div>
//         </div>
//       </motion.div>
//     </div>
//   )
// }








// 'use client'

// import { useActionState } from 'react'
// import { login } from './action'
// import Link from 'next/link'
// import { motion } from 'framer-motion'
// import { Button } from "@/components/ui/(LandingPage)/button"
// import { Input } from "@/components/ui/(LandingPage)/input"
// import { Label } from "@/components/ui/(LandingPage)/label"
// import { ArrowLeft, Sparkles } from 'lucide-react'

// export default function SplitLoginPage() {
//   const [state, formAction, pending] = useActionState(login, null)

//   return (
//     <div className="min-h-screen w-full bg-[#030305] flex items-center justify-center p-4 md:p-8 font-sans">
      
//       {/* Back to Home - Top Left */}
//       <Link href="/" className="absolute top-8 left-8 flex items-center gap-2 text-white/40 hover:text-white transition-colors text-xs font-bold uppercase tracking-widest z-50">
//         <ArrowLeft className="w-4 h-4" />
//         Back to Home
//       </Link>

//       <main className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 bg-[#0c0c0e] rounded-[3rem] border border-white/5 overflow-hidden shadow-2xl">
        
//         {/* LEFT SIDE: THE BOX-CUT ARTISTIC GLOW */}
//         {/* Added p-3 to create the 'frame' effect around the image box */}
//         <div className="relative hidden md:flex p-3">
//           <div className="relative w-full h-full flex flex-col justify-between p-10 overflow-hidden bg-[#030305] rounded-[2rem] border border-white/5">
            
//             {/* Background Orbs contained within the rounded box */}
//             <div className="absolute inset-0 pointer-events-none">
//               <motion.div 
//                 animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
//                 transition={{ duration: 10, repeat: Infinity }}
//                 className="absolute top-[-10%] left-[-10%] w-[120%] h-[120%] bg-[#ff00ff] opacity-20 blur-[100px] rounded-full"
//               />
//               <motion.div 
//                 animate={{ x: [0, -30, 0], y: [0, 20, 0] }}
//                 transition={{ duration: 12, repeat: Infinity }}
//                 className="absolute bottom-[-10%] right-[-10%] w-[120%] h-[120%] bg-[#4f46e5] opacity-20 blur-[100px] rounded-full"
//               />
//             </div>

//             {/* Content inside the box */}
//             <div className="relative z-10">
//               <div className="w-9 h-9 border border-white/20 rounded-lg flex items-center justify-center text-white font-bold text-sm"></div>
//             </div>

//             <div className="relative z-10 space-y-4">
//               <h2 className="text-4xl font-black text-white leading-tight tracking-tighter">
//                 The Hub of <br />
//                 <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ff00ff] to-[#4f46e5]">
//                   Positive Space.
//                 </span>
//               </h2>
//               <p className="text-white/40 max-w-xs text-sm leading-relaxed">
//                 Join thousands of students promoting kindness and AI-powered safety across the campus.
//               </p>
//             </div>
//           </div>
//         </div>

//         {/* RIGHT SIDE: THE FORM */}
//         <div className="p-8 md:p-16 flex flex-col justify-center bg-[#0c0c0e]">
//           <div className="mb-10">
//             <h1 className="text-3xl font-black tracking-tighter text-white mb-2">Welcome Back</h1>
//             <p className="text-white/40 text-sm">Continue your journey with KindNet</p>
//           </div>

//           <form action={formAction} className="space-y-5">
//             <div className="space-y-2">
//               <Label className="text-[10px] uppercase tracking-widest text-white/40 font-bold ml-1">University Email</Label>
//               <Input 
//                 placeholder="name@student.usm.my" 
//                 className="bg-white/[0.03] border-white/10 rounded-xl h-12 text-white placeholder:text-white/20 focus:border-[#ff00ff]/50 transition-all outline-none"
//               />
//             </div>

//             <div className="space-y-2">
//               <div className="flex justify-between items-center px-1">
//                 <Label className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Password</Label>
//                 <Link href="#" className="text-[10px] text-[#ff00ff] font-bold hover:underline">FORGOT?</Link>
//               </div>
//               <Input 
//                 type="password" 
//                 className="bg-white/[0.03] border-white/10 rounded-xl h-12 text-white focus:border-[#ff00ff]/50 transition-all outline-none"
//               />
//             </div>

//             <Button className="w-full bg-white text-black hover:bg-gray-200 h-12 rounded-xl font-bold text-base mt-4 shadow-lg active:scale-[0.98] transition-all">
//               Sign In to Hub
//             </Button>

//             <button type="button" className="w-full h-12 border border-white/5 rounded-xl flex items-center justify-center gap-3 text-white/50 text-xs hover:bg-white/5 transition-colors font-bold uppercase tracking-tighter">
//               <Sparkles className="w-4 h-4 text-[#ff00ff]" />
//               Sign in with USM ID
//             </button>
//           </form>

//           <p className="mt-10 text-center text-white/20 text-xs">
//             Not part of the hub? <Link href="/register" className="text-white/60 font-bold hover:text-white transition-colors">Create Account</Link>
//           </p>
//         </div>
//       </main>
//     </div>
//   )
// }