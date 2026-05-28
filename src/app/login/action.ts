'use server'

import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export async function login(prevState: any, formData: FormData) {
  const cookieStore = await cookies()
  
  // Initialize the Supabase Server Client
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // This can be ignored if middleware is handling session refreshes
          }
        },
      },
    }
  )

  const email = formData.get('email') as string
  const password = formData.get('password') as string

  const invalidFields: string[] = []
  const errorMessages: Record<string, string> = {}

  // 1. Double check fields for empty inputs (Server-side safety)
  if (!email) { invalidFields.push('email'); errorMessages.email = "Please fill out this field."; }
  if (!password) { invalidFields.push('password'); errorMessages.password = "Please fill out this field."; }

  if (invalidFields.length > 0) {
    return { 
      success: false, 
      error: "Please complete all highlighted fields.", 
      invalidFields,
      errorMessages
    }
  }

  // 2. Validate email structure
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    invalidFields.push('email')
    errorMessages.email = "Please use a valid email address."
    return { 
      success: false, 
      error: "Invalid login identifier.", 
      invalidFields, 
      errorMessages 
    }
  }

  // 3. Attempt to sign in via Supabase Auth
  const { data, error } = await supabase.auth.signInWithPassword({ 
    email, 
    password 
  })

  // 4. Handle Invalid Credentials gracefully
  if (error) {
    // invalidFields.push('email', 'password')
    return { 
      error: "The email or password you entered is incorrect.", 
      success: false,
      invalidFields: ['email', 'password']
    }
  }

  // 5. SUCCESS: Return success state instead of redirecting here
  return { 
    success: true, 
    message: "Login Successful" 
  }

  console.log("Login Successful for:", data.user?.email)

  redirect('/feeds')
}