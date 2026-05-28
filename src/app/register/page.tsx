'use client'

import { useActionState, useEffect, useState, startTransition } from 'react'
import { useRouter } from 'next/navigation'
import { register } from './action'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from "@/components/ui/(LandingPage)/button"
import { Input } from "@/components/ui/(LandingPage)/input"
import { Label } from "@/components/ui/(LandingPage)/label"
import { ArrowLeft, CheckCircle2, AlertCircle, ArrowRight, Eye, EyeOff } from 'lucide-react'

export default function RegisterPage() {
  const [state, formAction, pending] = useActionState(register, null)
  const [step, setStep] = useState(1)
  const router = useRouter()

  // Central State variables to retain inputs across panel switches
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    dob_day: '',
    dob_month: '',
    dob_year: '',
    username: '',
    firstName: '',
    lastName: ''
  })

  const [activeErrors, setActiveErrors] = useState<string[]>([])
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({})
  
  // Underage Popup Intercept Flag
  const [showAgeModal, setShowAgeModal] = useState(false)

  // Password Visibility states
  const [showPass, setShowPass] = useState(false)
  const [showConfirmPass, setShowConfirmPass] = useState(false)

  // Automated 3-second password visibility timeout loop
  useEffect(() => {
    if (showPass) {
      const timer = setTimeout(() => setShowPass(false), 3000)
      return () => clearTimeout(timer)
    }
  }, [showPass])

  useEffect(() => {
    if (showConfirmPass) {
      const timer = setTimeout(() => setShowConfirmPass(false), 3000)
      return () => clearTimeout(timer)
    }
  }, [showConfirmPass])

  useEffect(() => {
    if (state?.success) {
      const timer = setTimeout(() => {
        router.push('/login')
      }, 3000)
      return () => clearTimeout(timer)
    }

    if (state?.invalidFields) {
      setActiveErrors(state.invalidFields)
      
      const step1Fields = ['email', 'password', 'confirmPassword', 'dob_day', 'dob_month', 'dob_year']
      const hasStep1Errors = state.invalidFields.some((f: string) => step1Fields.includes(f))
      if (hasStep1Errors) {
        setStep(1)
      }
    }
  }, [state?.success, state?.invalidFields, router])

  const handleInputChange = (field: string, value: string) => {
    let processValue = value

    // Instantly transform user tags to lowercase and block illegal characters
    if (field === 'username') {
      processValue = value.toLowerCase().replace(/[^a-z0-9_.-]/g, '')
    }

    setFormData(prev => ({ ...prev, [field]: processValue }))
    
    // Clear out active errors gracefully as the user inputs data
    if (processValue.trim() !== '') {
      setActiveErrors(prev => prev.filter(errField => errField !== field))
      setLocalErrors(prev => {
        const copy = { ...prev }
        delete copy[field]
        return copy
      })
    }
  }

  // STEP 1: Instant validation checking sequence
  const handleNextStep = (e: React.MouseEvent) => {
    e.preventDefault()
    const stepErrors: Record<string, string> = {}
    const fieldsToFlag: string[] = []

    if (!formData.email) { fieldsToFlag.push('email'); stepErrors.email = "Email field cannot be left blank."; }
    if (!formData.password) { fieldsToFlag.push('password'); stepErrors.password = "Password field required."; }
    if (!formData.confirmPassword) { fieldsToFlag.push('confirmPassword'); stepErrors.confirmPassword = "Confirm your password setting."; }
    if (!formData.dob_day || !formData.dob_month || !formData.dob_year) {
      fieldsToFlag.push('dob_day', 'dob_month', 'dob_year')
      stepErrors.birthday = "Complete birthdate data fields."
    }

    // Client-side instant confirmation match check
    if (formData.password && formData.confirmPassword && formData.password !== formData.confirmPassword) {
      fieldsToFlag.push('password', 'confirmPassword')
      stepErrors.password = "Passwords do not match."
      stepErrors.confirmPassword = "Passwords do not match."
    }

    // Client-side age validation checker block
    if (formData.dob_day && formData.dob_month && formData.dob_year) {
      const birthDate = new Date(parseInt(formData.dob_year), parseInt(formData.dob_month) - 1, parseInt(formData.dob_day))
      const today = new Date()
      let age = today.getFullYear() - birthDate.getFullYear()
      const m = today.getMonth() - birthDate.getMonth()
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--
      }

      if (age < 16) {
        setShowAgeModal(true)
        return
      }
    }

    if (fieldsToFlag.length > 0) {
      setActiveErrors(fieldsToFlag)
      setLocalErrors(stepErrors)
      return
    }

    setStep(2)
  }

  // STEP 2: Final Submission validation check
  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const stepErrors: Record<string, string> = {}
    const fieldsToFlag: string[] = []

    // Instantly flag empty fields in Step 2
    if (!formData.username) { 
      fieldsToFlag.push('username'); 
      stepErrors.username = "Username field cannot be left blank."; 
    }
    if (!formData.firstName) { 
      fieldsToFlag.push('firstName'); 
      stepErrors.firstName = "First name is required."; 
    }
    if (!formData.lastName) { 
      fieldsToFlag.push('lastName'); 
      stepErrors.lastName = "Last name is required."; 
    }

    if (fieldsToFlag.length > 0) {
      setActiveErrors(fieldsToFlag)
      setLocalErrors(stepErrors)
      return 
    }

    // If perfectly valid, package data and send to Server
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
      ? "border-red-500/50 bg-red-500/5 focus:border-red-500 text-white placeholder:text-white/20 h-11 rounded-xl transition-all outline-none text-sm pr-10 shadow-[0_0_10px_rgba(239,68,68,0.1)]" 
      : "bg-white/5 border-white/10 focus:border-[#ff00ff]/50 text-white placeholder:text-white/20 h-11 rounded-xl transition-all outline-none text-sm pr-10"
  }

  return (
    <div className="relative min-h-screen w-full bg-[#09090b] flex items-center justify-center px-4 overflow-hidden font-sans">
      
      {/* GLOBAL POPUP MODAL FOR UNDERAGE VALIDATION BLOCK */}
      <AnimatePresence>
        {showAgeModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center px-4 bg-black/70 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="w-full max-w-md bg-[#0c0c0e] border border-red-500/20 rounded-[2rem] p-6 text-center relative overflow-hidden shadow-[0_0_50px_rgba(239,68,68,0.15)]"
            >
              <div className="w-12 h-12 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-500/20 text-red-400">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-black tracking-tight text-white mb-2">Uh oh! Access Blocked</h2>
              <p className="text-white/60 text-sm leading-relaxed mb-6">
                KindNet requires accounts to be managed by individuals aged 16 and above to protect safety parameters and satisfy moderation standards.
              </p>
              <Button 
                onClick={() => router.push('/')} 
                className="w-full bg-red-800 hover:bg-red-700 text-white h-11 rounded-xl font-bold text-sm transition-all"
              >
                Understand & Exit
              </Button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* BACKGROUND ORBS */}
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
          className="absolute bottom-[-0%] right-[-10%] w-[90vw] md:w-[60vw] h-[20vw] md:h-[10vw] bg-[#f2ad0c] opacity-[0.07] md:opacity-[0.1] blur-[100px] md:blur-[160px] rounded-full"
        />
      </div>

      {/* HOME LINK */}
      <Link href="/" className="absolute top-8 left-8 flex items-center gap-2 text-white/40 hover:text-white transition-colors text-xs font-bold uppercase tracking-widest z-50">
        <ArrowLeft className="w-4 h-4" />
        Back to Home
      </Link>

      {/* WORKSPACE PANELS CONTAINER */}
      <main className="relative z-10 w-full max-w-[450px] md:max-w-5xl grid grid-cols-1 md:grid-cols-2 bg-black/80 backdrop-blur-3xl rounded-[3rem] border border-white/10 overflow-hidden shadow-[0_0_50px_-12px_rgba(79,10,190,0.4)]">
        
        {/* HERO GRAPHIC OVERLAY */}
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

        {/* INPUT FORM BLOCK */}
        <div className="p-8 md:p-12 flex flex-col justify-center min-h-[620px]">
          <div className="mb-6 text-center md:text-left">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-black tracking-tighter text-white mb-1">Create Account</h1>
              <span className="text-[10px] font-bold tracking-widest uppercase text-purple-400 bg-purple-500/10 px-2.5 py-1 rounded-full border border-purple-500/20">
                Step {step} of 2
              </span>
            </div>
            <p className="text-white/40 text-[13px]">
              {step === 1 ? "Set up your key credentials" : "Tell us a bit about yourself"}
            </p>
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-4">
            
            {/* HERO BOX SYSTEM NOTIFICATION */}
            {state?.error && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-start gap-2 text-[11px] font-bold text-red-400 bg-red-400/10 p-3 rounded-xl border border-red-400/20 mb-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{state.error}</span>
              </motion.div>
            )}

            {state?.success && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-start gap-2 text-[11px] font-bold text-emerald-400 bg-emerald-400/10 p-4 rounded-xl border border-emerald-400/20 shadow-[0_0_20px_-5px_rgba(52,211,153,0.2)] mb-2">
                <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{state.message}</span>
              </motion.div>
            )}

            {/* Static Payload Data Links */}
            <input type="hidden" name="email" value={formData.email} />
            <input type="hidden" name="password" value={formData.password} />
            <input type="hidden" name="confirmPassword" value={formData.confirmPassword} />
            <input type="hidden" name="dob_day" value={formData.dob_day} />
            <input type="hidden" name="dob_month" value={formData.dob_month} />
            <input type="hidden" name="dob_year" value={formData.dob_year} />
            <input type="hidden" name="username" value={formData.username} />
            <input type="hidden" name="firstName" value={formData.firstName} />
            <input type="hidden" name="lastName" value={formData.lastName} />

            <AnimatePresence mode="wait">
              {step === 1 ? (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  {/* Email address field block */}
                  <div className="space-y-1.5">
                    <Label className="text-[10px] uppercase tracking-widest text-white/50 font-bold ml-1">Email Address</Label>
                    <Input 
                      type="text" placeholder="name@kindnet.com" 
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

                  {/* Dual Passwords confirmation inputs layout */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-[10px] uppercase tracking-widest text-white/50 font-bold ml-1">Password</Label>
                      <div className="relative">
                        <Input 
                          type={showPass ? "text" : "password"} placeholder="••••••••"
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

                    <div className="space-y-1.5">
                      <Label className="text-[10px] uppercase tracking-widest text-white/50 font-bold ml-1">Confirm Password</Label>
                      <div className="relative">
                        <Input 
                          type={showConfirmPass ? "text" : "password"} placeholder="••••••••"
                          value={formData.confirmPassword}
                          onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                          className={getFieldStyle('confirmPassword')}
                        />
                        <button type="button" onClick={() => setShowConfirmPass(!showConfirmPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors z-20">
                          {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      {activeErrors.includes('confirmPassword') && (localErrors.confirmPassword || state?.errorMessages?.confirmPassword) && (
                        <p className="text-red-400 text-[11px] font-bold ml-1 flex items-center gap-1 mt-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {localErrors.confirmPassword || state?.errorMessages?.confirmPassword}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Birthday block mapping */}
                  <div className="space-y-1.5">
                    <Label className="text-[10px] uppercase tracking-widest text-white/50 font-bold ml-1">Birthday</Label>
                    <div className="grid grid-cols-3 gap-3">
                      <Input 
                        type="number" placeholder="Day" min="1" max="31" 
                        value={formData.dob_day}
                        onChange={(e) => handleInputChange('dob_day', e.target.value)}
                        className={getFieldStyle('dob_day') + " text-center"} 
                      />
                      <div className="relative">
                        <select 
                          value={formData.dob_month}
                          onChange={(e) => handleInputChange('dob_month', e.target.value)}
                          className={`w-full appearance-none cursor-pointer px-3 border ${
                            activeErrors.includes('dob_month') 
                              ? 'border-red-500/50 bg-red-500/5 focus:border-red-500' 
                              : 'bg-white/5 border-white/10 focus:border-[#ff00ff]/50'
                          } rounded-xl h-11 text-white text-sm outline-none transition-all`}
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
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-white/20 text-[10px]">▼</div>
                      </div>
                      <Input 
                        type="number" placeholder="Year" min="1920" max="2026" 
                        value={formData.dob_year}
                        onChange={(e) => handleInputChange('dob_year', e.target.value)}
                        className={getFieldStyle('dob_year') + " text-center"} 
                      />
                    </div>
                    {fieldsInvalidStep1() && (localErrors.birthday || state?.errorMessages?.birthday) && (
                      <p className="text-red-400 text-[11px] font-bold ml-1 flex items-center gap-1 mt-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {localErrors.birthday || state?.errorMessages?.birthday}
                      </p>
                    )}
                  </div>

                  <Button 
                    type="button" 
                    onClick={handleNextStep}
                    className="w-full bg-purple-600 hover:bg-purple-500 text-white h-11 rounded-xl font-bold text-sm mt-2 transition-all flex items-center justify-center gap-2"
                  >
                    Continue <ArrowRight className="w-4 h-4" />
                  </Button>
                </motion.div>
              ) : (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  {/* Account Handle Tag inputs */}
                  <div className="space-y-1.5">
                    <Label className="text-[10px] uppercase tracking-widest text-white/50 font-bold ml-1">Account Tag</Label>
                    <Input 
                      placeholder="username" 
                      value={formData.username}
                      onChange={(e) => handleInputChange('username', e.target.value)}
                      className={getFieldStyle('username')}
                    />
                    <p className="text-white/20 text-[10px] ml-1 uppercase font-semibold tracking-wider">Lowercase text digits, dots, hyphens or underscores only</p>
                    {activeErrors.includes('username') && (localErrors.username || state?.errorMessages?.username) && (
                      <p className="text-red-400 text-[11px] font-bold ml-1 flex items-center gap-1 mt-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {localErrors.username || state?.errorMessages?.username}
                      </p>
                    )}
                  </div>

                  {/* Profile Name mapping grid rows */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-[10px] uppercase tracking-widest text-white/50 font-bold ml-1">First Name</Label>
                      <Input 
                        placeholder="John" 
                        value={formData.firstName}
                        onChange={(e) => handleInputChange('firstName', e.target.value)}
                        className={getFieldStyle('firstName')}
                      />
                      {activeErrors.includes('firstName') && (localErrors.firstName || state?.errorMessages?.firstName) && (
                        <p className="text-red-400 text-[11px] font-bold ml-1 flex items-center gap-1 mt-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {localErrors.firstName || state?.errorMessages?.firstName}
                        </p>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-[10px] uppercase tracking-widest text-white/50 font-bold ml-1">Last Name</Label>
                      <Input 
                        placeholder="Doe" 
                        value={formData.lastName}
                        onChange={(e) => handleInputChange('lastName', e.target.value)}
                        className={getFieldStyle('lastName')}
                      />
                      {activeErrors.includes('lastName') && (localErrors.lastName || state?.errorMessages?.lastName) && (
                        <p className="text-red-400 text-[11px] font-bold ml-1 flex items-center gap-1 mt-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {localErrors.lastName || state?.errorMessages?.lastName}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Tray layout button bars */}
                  <div className="flex gap-3 pt-2">
                    <Button 
                      type="button" onClick={() => setStep(1)}
                      className="w-1/3 bg-white/5 border border-white/10 hover:bg-white/10 text-white h-11 rounded-xl text-sm font-bold transition-all"
                    >
                      Back
                    </Button>
                    <Button 
                      type="submit" disabled={pending}
                      className="w-2/3 bg-white text-black hover:bg-gray-200 h-11 rounded-xl font-bold text-sm shadow-lg active:scale-[0.98] transition-all"
                    >
                      {pending ? "Creating..." : "Create Account"}
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </form>

          <p className="mt-6 text-center text-white/20 text-xs">
            Already part of the hub? <Link href="/login" className="text-white/60 font-bold hover:text-white transition-colors">Sign In</Link>
          </p>
        </div>
      </main>
    </div>
  )

  function fieldsInvalidStep1() {
    return activeErrors.includes('dob_day') || activeErrors.includes('dob_month') || activeErrors.includes('dob_year')
  }
}