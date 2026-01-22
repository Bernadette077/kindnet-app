'use client' // If this is a server action file, use 'use server' at the top instead

import { redirect } from 'next/navigation'

export async function register(prevState: any, formData: FormData) {
  // 1. Extract the data from the form
  const username = formData.get('username')
  const email = formData.get('email')
  const password = formData.get('password')

  // 2. Simple Validation Logic
  if (!username || !email || !password) {
    return { error: "All fields are required." }
  }

  if (password.toString().length < 6) {
    return { error: "Password must be at least 6 characters long." }
  }

  try {
    // 3. DATABASE LOGIC (This is where you'll eventually add your Prisma/Supabase code)
    console.log("Registering user:", { username, email })
    
    // For now, we simulate a successful save to the database
    // await db.user.create({ data: { username, email, password } })

  } catch (err) {
    return { error: "Something went wrong. Please try again." }
  }

  // 4. Redirect to login after successful registration
  redirect('/login')
}