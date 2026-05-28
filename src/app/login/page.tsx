'use client'

import { useActionState, useEffect, useState, startTransition } from 'react'
import { useRouter } from 'next/navigation'
import { login } from './action'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from "@/components/ui/(LandingPage)/button"
import { Input } from "@/components/ui/(LandingPage)/input"
import { Label } from "@/components/ui/(LandingPage)/label"
import { ArrowLeft, Loader2, CheckCircle2, AlertCircle, Eye, EyeOff } from 'lucide-react'

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(login, null)
  const router = useRouter()

  // State management to retain values and manage live borders
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })

  const [activeErrors, setActiveErrors] = useState<string[]>([])
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({})

  // Password Visibility state
  const [showPass, setShowPass] = useState(false)

  // Automated 3-second password visibility timeout loop
  useEffect(() => {
    if (showPass) {
      const timer = setTimeout(() => setShowPass(false), 3000)
      return () => clearTimeout(timer)
    }
  }, [showPass])

  useEffect(() => {
    if (state?.success) {
      const timer = setTimeout(() => {
        router.push('/feeds')
      }, 2000)
      return () => clearTimeout(timer)
    }

    if (state?.invalidFields) {
      setActiveErrors(state.invalidFields)
    }
  }, [state?.success, state?.invalidFields, router])

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    
    // Clear out active errors gracefully as the user inputs data
    if (value.trim() !== '') {
      setActiveErrors(prev => prev.filter(errField => errField !== field))
      setLocalErrors(prev => {
        const copy = { ...prev }
        delete copy[field]
        return copy
      })
    }
  }

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const stepErrors: Record<string, string> = {}
    const fieldsToFlag: string[] = []

    // Instant Client-Side Empty Field Checks
    if (!formData.email) { 
      fieldsToFlag.push('email'); 
      stepErrors.email = "Please fill out this field."; 
    }
    if (!formData.password) { 
      fieldsToFlag.push('password'); 
      stepErrors.password = "Please fill out this field."; 
    }

    if (fieldsToFlag.length > 0) {
      setActiveErrors(fieldsToFlag)
      setLocalErrors(stepErrors)
      return 
    }

    // Proceed to Server Action
    const formDataInstance = new FormData(e.currentTarget);
    Object.entries(formData).forEach(([k, v]) => {
      if (!formDataInstance.has(k)) formDataInstance.append(k, v);
    });
    
    startTransition(() => {
      formAction(formDataInstance);
    });
  }

  const getFieldStyle = (fieldName: string) => {
    const isInvalid = activeErrors.includes(fieldName)
    return isInvalid 
      ? "border-red-500/50 bg-red-500/5 focus:border-red-500 text-white placeholder:text-white/20 h-12 rounded-xl transition-all outline-none pr-10 shadow-[0_0_10px_rgba(239,68,68,0.1)]" 
      : "bg-white/5 border-white/10 focus:border-[#ff00ff]/50 text-white placeholder:text-white/20 h-12 rounded-xl transition-all outline-none pr-10"
  }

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
          className="absolute bottom-[-0%] right-[-10%] w-[90vw] md:w-[60vw] h-[20vw] md:h-[10vw] bg-[#1f9690] opacity-[0.07] md:opacity-[0.5] blur-[100px] md:blur-[160px] rounded-full"
        />
      </div>

      {/* 2. NAVIGATION */}
      <Link href="/" className="absolute top-8 left-8 flex items-center gap-2 text-white/40 hover:text-white transition-colors text-xs font-bold uppercase tracking-widest z-50">
        <ArrowLeft className="w-4 h-4" />
        Back to Home
      </Link>

      {/* 3. SPLIT PANEL CONTAINER */}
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

        {/* RIGHT SIDE - Form size restricted for desktop */}
        <div className="p-8 md:p-16 flex flex-col justify-center min-h-[500px]">
          <div className="w-full max-w-[340px] mx-auto">
            <div className="mb-12 text-center">
              <h1 className="text-3xl font-black tracking-tighter text-white mb-2">Welcome Back</h1>
              <p className="text-white/40 text-sm">Continue your journey with KindNet</p>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-6">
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
                ) : state?.error && !state?.invalidFields ? (
                  <motion.div 
                    key="error-alert"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-bold flex items-center gap-2"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    {state.error}
                  </motion.div>
                ) : null}
              </AnimatePresence>

              {/* Hidden inputs to pass data to Server Action */}
              <input type="hidden" name="email" value={formData.email} />
              <input type="hidden" name="password" value={formData.password} />

              <div className="space-y-2">
                <Label className="text-[10px] uppercase tracking-widest text-white/50 font-bold ml-1">Email Address</Label>
                <Input 
                  type="text" 
                  placeholder="name@kindnet.com" 
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className={getFieldStyle('email')}
                />
                {activeErrors.includes('email') && (localErrors.email || state?.errorMessages?.email) && (
                  <p className="text-red-400 text-[11px] font-bold ml-1 flex items-center gap-1 mt-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {localErrors.email || state?.errorMessages?.email}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center px-1">
                  <Label className="text-[10px] uppercase tracking-widest text-white/50 font-bold">Password</Label>
                  <Link href="#" className="text-[10px] text-[#ff00ff] font-bold hover:underline">FORGOT?</Link>
                </div>
                <div className="relative">
                  <Input 
                    type={showPass ? "text" : "password"} 
                    placeholder="••••••••" 
                    value={formData.password}
                    onChange={(e) => handleInputChange('password', e.target.value)}
                    className={getFieldStyle('password')}
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors z-20">
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {activeErrors.includes('password') && (localErrors.password || state?.errorMessages?.password) && (
                  <p className="text-red-400 text-[11px] font-bold ml-1 flex items-center gap-1 mt-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {localErrors.password || state?.errorMessages?.password}
                  </p>
                )}
              </div>

              <Button 
                type="submit"
                disabled={pending || state?.success}
                className="w-full bg-purple-600 hover:bg-purple-500 text-white h-12 rounded-xl font-bold text-base mt-4 shadow-lg active:scale-[0.98] transition-all disabled:opacity-70"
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