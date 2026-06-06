'use server'

import { createClient } from '../../../utils/supabase/server'
import { redirect } from 'next/navigation'

export async function register(prevState: any, formData: FormData) {
  const supabase = await createClient()

  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const confirmPassword = formData.get('confirmPassword') as string
  const username = formData.get('username') as string
  const firstName = formData.get('firstName') as string
  const lastName = formData.get('lastName') as string
  const day = formData.get('dob_day') as string
  const month = formData.get('dob_month') as string
  const year = formData.get('dob_year') as string

  const invalidFields: string[] = []
  const errorMessages: Record<string, string> = {}

  // 1. Double check fields parameter inputs
  if (!email) { invalidFields.push('email'); errorMessages.email = "Email field cannot be empty."; }
  if (!password) { invalidFields.push('password'); errorMessages.password = "Password field required."; }
  if (!confirmPassword) { invalidFields.push('confirmPassword'); errorMessages.confirmPassword = "Confirm password input required."; }
  if (!day) invalidFields.push('dob_day')
  if (!month) invalidFields.push('dob_month')
  if (!year) invalidFields.push('dob_year')
  if (!username) { invalidFields.push('username'); errorMessages.username = "Username field cannot be left blank."; }
  if (!firstName) invalidFields.push('firstName')
  if (!lastName) invalidFields.push('lastName')

  if (!day || !month || !year) {
    errorMessages.birthday = "Complete birthdate data fields."
  }

  if (invalidFields.length > 0) {
    return { 
      success: false, 
      error: "Please complete all highlighted fields to continue.", 
      invalidFields,
      errorMessages
    }
  }

  // 2. Email format structure Regex check
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    invalidFields.push('email')
    errorMessages.email = "Invalid structure format. Must match name@domain.com template."
    return { success: false, error: "The provided email address format is invalid.", invalidFields, errorMessages }
  }

  // 3. Password twinning checks
  if (password !== confirmPassword) {
    invalidFields.push('password', 'confirmPassword')
    errorMessages.password = "Passwords do not match."
    errorMessages.confirmPassword = "Passwords do not match."
    return { success: false, error: "Password verification validation mismatch.", invalidFields, errorMessages }
  }

  // 4. Server enforcement boundary for Age criteria (16+)
  const birthDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day))
  const today = new Date()
  let calculatedAge = today.getFullYear() - birthDate.getFullYear()
  const m = today.getMonth() - birthDate.getMonth()
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    calculatedAge--
  }

  if (calculatedAge < 16) {
    invalidFields.push('dob_day', 'dob_month', 'dob_year')
    errorMessages.birthday = "Access denied. KindNet membership requires an age profile of 16 and above."
    return { success: false, error: "Underage account creation parameter restricted.", invalidFields, errorMessages }
  }

  // 5. Query Supabase table indexes to look for username collisions
  const cleanedTag = username.replace('@', '').toLowerCase().trim()
  const { data: existingUser, error: queryError } = await supabase
    .from('profiles')
    .select('account_tag')
    .eq('account_tag', cleanedTag)
    .maybeSingle()

  if (queryError) {
    return { success: false, error: "Database mapping timeout verification failed. Re-submit form info." }
  }

  if (existingUser) {
    invalidFields.push('username')
    // UPDATED: Exact requested string format for username collision
    errorMessages.username = `@${cleanedTag} has been taken, pls change.`
    return { success: false, error: "Selected handle is unavailable.", invalidFields, errorMessages }
  }

  // 6. Complete primary Supabase authentication
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        firstName, // Passed as metadata
        lastName,
        account_tag: cleanedTag,
        dob_day: parseInt(day),
        dob_month: month,
        dob_year: parseInt(year),
      }
    }
  });

  // UPDATED: Intercept Supabase's specific duplicate email error to highlight the box red
  if (authError) {
    if (authError.message.toLowerCase().includes('already registered')) {
      invalidFields.push('email')
      errorMessages.email = "This email is already registered to an existing account."
      return { success: false, error: "Email address unavailable.", invalidFields, errorMessages }
    }
    return { success: false, error: authError.message }
  }

  // 7. Write transactional identifiers into descriptive 'profiles' database table rows
  // if (authData.user) {
  //   const { error: profileError } = await supabase
  //     .from('profiles')
  //     .insert([
  //       {
  //         id: authData.user.id,
  //         first_name: firstName,
  //         last_name: lastName,
  //         account_tag: cleanedTag,
  //         dob_day: parseInt(day),
  //         dob_month: month,
  //         dob_year: parseInt(year),
  //       },
  //     ])

  //   if (profileError) {
  //     console.error("Supabase Profile write exception:", profileError)
  //     return { success: false, error: "Auth registered cleanly, but profile document serialization timed out." }
  //   }
  // }

  await supabase.auth.signOut()

  return { 
    success: true, 
    message: "Registration successful! Verification details have been dispatched to your mailbox hub. Redirecting to login..." 
  }
}