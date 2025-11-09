"use client"

import { createBrowserClient } from '@supabase/ssr'

// Define a function to create a Supabase client for client-side components
export function createClient() {
  // Create a new browser client instance (singleton)
  // This is safe to run in a browser environment
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}