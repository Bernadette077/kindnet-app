'use server'

import { createClient } from '../../../utils/supabase/server'
import { redirect } from 'next/navigation'

// --- REGISTER ACTION ---
export async function register(prevState: any, formData: FormData) {
  const supabase = await createClient()

  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const username = formData.get('username') as string
  const firstName = formData.get('firstName') as string
  const lastName = formData.get('lastName') as string
  const day = formData.get('dob_day') as string
  const month = formData.get('dob_month') as string
  const year = formData.get('dob_year') as string

  if (!email || !password || !username) {
    return { error: "Required fields are missing." }
  }

  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
  })

  if (authError) return { error: authError.message }

  if (authData.user) {
    const { error: profileError } = await supabase
      .from('profiles')
      .insert([
        {
          id: authData.user.id,
          first_name: firstName,
          last_name: lastName,
          account_tag: username,
          dob_day: parseInt(day),
          dob_month: month,
          dob_year: parseInt(year),
        },
      ])

    if (profileError) {
       console.error("Profile Insert Error:", profileError); // Check your terminal for this!
       return { error: profileError.message }
    }
  }

  // If we reach here, it was successful!
  redirect('/login?message=Check your email to confirm your account')
}

// --- LOGIN ACTION ---
export async function login(prevState: any, formData: FormData) {
  const supabase = await createClient()

  const email = formData.get('email') as string
  const password = formData.get('password') as string

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    return { error: "Invalid login credentials." }
  }

  // On success, send them to the main app feed
  redirect('/login') 
}