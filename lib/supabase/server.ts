// // This is the FULL, CORRECT file with the 'any' hack
// // to fix the "Property 'set' does not exist" error.

// import { createServerClient, type CookieOptions } from '@supabase/ssr'
// import { cookies } from 'next/headers'

// // Define a function to create a Supabase client for server-side components
// export function createClient() {
//   // This 'any' typecast is a hack to get around a Next.js/TypeScript
//   // bug where `cookies()` is incorrectly typed as read-only.
//   const cookieStore: any = cookies()

//   // Create a new server client instance
//   return createServerClient(
//     process.env.NEXT_PUBLIC_SUPABASE_URL!,
//     process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
//     {
//       cookies: {
//         get(name: string) {
//           return cookieStore.get(name)?.value
//         },
//         set(name: string, value: string, options: CookieOptions) {
//           try {
//             cookieStore.set({ name, value, ...options })
//           } catch (error) {
//             // The `set` method was called from a Server Component.
//             // This can be ignored if you have middleware refreshing
//             // the session cookie.
//           }
//         },
//         remove(name: string, options: CookieOptions) {
//           try {
//             cookieStore.set({ name, value: '', ...options })
//           } catch (error) {
//             // The `delete` method was called from a Server Component.
//             // This can be ignored if you have middleware refreshing
//             // the session cookie.
//           }
//         },
//       },
//     }
//   )
// }





// this is seperate file of server.ts



// import { createServerClient, type CookieOptions } from '@supabase/ssr'
// import { cookies } from 'next/headers'

// /**
//  * Creates a Supabase client for Server Components (RSC) or API routes.
//  * Uses Next.js cookies() API for managing auth session cookies.
//  */
// export async function createClient() {
//   const cookieStore = await cookies()

//   return createServerClient(
//     process.env.NEXT_PUBLIC_SUPABASE_URL!,
//     process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
//     {
//       cookies: {
//         get(name: string) {
//           try {
//             return cookieStore.get(name)?.value
//           } catch (error) {
//             console.warn('Supabase cookie get error:', error)
//             return undefined
//           }
//         },
//         set(name: string, value: string, options: CookieOptions) {
//           try {
//             // @ts-ignore – workaround for Next.js types
//             cookieStore.set(name, value, options)
//           } catch (error) {
//             // Safe to ignore inside server components
//             console.debug('Supabase cookie set skipped (server component).')
//           }
//         },
//         remove(name: string, options: CookieOptions) {
//           try {
//             // @ts-ignore – workaround for Next.js types
//             cookieStore.set(name, '', { ...options, maxAge: 0 })
//           } catch (error) {
//             console.debug('Supabase cookie remove skipped (server component).')
//           }
//         },
//       },
//     }
//   )
// }


import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { get: (key) => cookieStore.get(key)?.value } }
  );
}
