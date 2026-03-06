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

  // Attempt to sign in
  const { data, error } = await supabase.auth.signInWithPassword({ 
    email, 
    password 
  })

  if (error) {
    console.error("Login Failed:", error.message)
    return { error: error.message, success: false }
  }

  console.log("Login Successful for:", data.user?.email)

  /* CRITICAL CHANGE: 
    Instead of returning { success: true }, we redirect directly.
    This ensures the browser receives the 'set-cookie' headers 
    and populates your Application tab.
  */
  redirect('/feeds')
}