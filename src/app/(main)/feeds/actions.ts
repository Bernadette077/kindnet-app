'use server'

import { createClient } from '../../../../utils/supabase/server' 
import { revalidatePath } from 'next/cache';

// Update: Now accepting authorName from the client-side call
export async function createPost(content: string, imageUrl: string | null, authorName: string) {
  const supabase = await createClient();

  // 1. Get the authenticated user to verify the session (JWT check)
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  // If the sb- cookie is missing or invalid, stop the post
  if (authError || !user) {
    return { error: "You must be logged in to post." };
  }

  // 2. Insert the post into the database
  const { data, error } = await supabase
    .from('posts')
    .insert([
      {
        caption: content,    // Matches the column in your screenshot
        author_id: user.id,  // Links to your profiles table id
        image_url: imageUrl, // The new column you just added 
      },
    ])
    .select();

  if (error) {
    console.error("Database Error:", error);
    return { error: "Failed to save post to database." };
  }

  // 3. Refresh the page data so the new post appears immediately
  revalidatePath('/feeds');
  return { success: true, data };
}