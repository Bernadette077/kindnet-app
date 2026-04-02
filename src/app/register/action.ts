'use server'

import { createClient } from '../../../utils/supabase/server'
import { redirect } from 'next/navigation'

/**
 * REGISTER ACTION
 * Returns an object that the frontend can use to show feedback.
 */
export async function register(prevState: any, formData: FormData) {
  const supabase = await createClient()

  // 1. Extract Data
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const username = formData.get('username') as string
  const firstName = formData.get('firstName') as string
  const lastName = formData.get('lastName') as string
  const day = formData.get('dob_day') as string
  const month = formData.get('dob_month') as string
  const year = formData.get('dob_year') as string

  // 2. Simple Validation
  if (!email || !password || !username) {
    return { success: false, error: "Required fields (Email, Password, Username) are missing." }
  }

  // 3. Sign Up in Supabase Auth
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
  })

  if (authError) {
    return { success: false, error: authError.message }
  }

  // 4. Create the User Profile in our custom 'profiles' table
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
      console.error("Profile Insert Error:", profileError)
      // Note: User exists in Auth now, but profile failed. 
      // We return this so the user knows something went wrong.
      return { success: false, error: "Auth successful, but failed to create your profile record." }
    }
  }

  await supabase.auth.signOut();

  // UPDATED SUCCESS MESSAGE
  return { 
    success: true, 
    message: "Successful registration! Please check your email for account verification. Redirecting to Login..." 
  }
}

/**
 * LOGIN ACTION
 */
export async function login(prevState: any, formData: FormData) {
  const supabase = await createClient()

  const email = formData.get('email') as string
  const password = formData.get('password') as string

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    // Check if it's a "Email not confirmed" error or just "Wrong password"
    return { success: false, error: error.message || "Invalid login credentials." }
  }

  // On success, redirect to the feed/dashboard
  // (Make sure you have a '/feed' or similar page ready!)
  redirect('/feed') 
}