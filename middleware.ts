// import { createServerClient } from '@supabase/ssr'
// import { NextResponse, type NextRequest } from 'next/server'

// export async function middleware(request: NextRequest) {
//   let response = NextResponse.next({
//     request: {
//       headers: request.headers,
//     },
//   })

//   const supabase = createServerClient(
//     process.env.NEXT_PUBLIC_SUPABASE_URL!,
//     process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
//     {
//       cookies: {
//         get(name: string) {
//           return request.cookies.get(name)?.value
//         },
//         set(name: string, value: string, options) {
//           request.cookies.set({
//             name,
//             value,
//             ...options,
//           })
//           response = NextResponse.next({
//             request: {
//               headers: request.headers,
//             },
//           })
//           response.cookies.set({
//             name,
//             value,
//             ...options,
//           })
//         },
//         remove(name: string, options) {
//           request.cookies.set({
//             name,
//             value: '',
//             ...options,
//           })
//           response = NextResponse.next({
//             request: {
//               headers: request.headers,
//             },
//           })
//           response.cookies.delete({
//             name,
//             ...options,
//           })
//         },
//       },
//     }
//   )

//   // Refresh session if expired - required for Server Components
//   // https://supabase.com/docs/guides/auth/server-side/nextjs
//   await supabase.auth.getSession()

//   return response
// }

// // Ensure the middleware is only called for relevant paths.
// export const config = {
//   matcher: [
//     /*
//      * Match all request paths except for the ones starting with:
//      * - _next/static (static files)
//      * - _next/image (image optimization files)
//      * - favicon.ico (favicon file)
//      */
//     '/((?!_next/static|_next/image|favicon.ico).*)',
//   ],
// }


// import { createServerClient, type CookieOptions } from '@supabase/ssr'
// import { NextResponse, type NextRequest } from 'next/server'

// export async function middleware(request: NextRequest) {
//   let response = NextResponse.next({
//     request: {
//       headers: request.headers,
//     },
//   })

//   // Create a Supabase client configured for an SSR environment
//   // This client will automatically read and write cookies for auth
//   const supabase = createServerClient(
//     process.env.NEXT_PUBLIC_SUPABASE_URL!,
//     process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
//     {
//       cookies: {
//         get(name: string) {
//           return request.cookies.get(name)?.value
//         },
//         set(name: string, value: string, options: CookieOptions) {
//           // If the cookie is set, update the request's cookies
//           // This will ensure that the new session is available in Server Components
//           request.cookies.set({
//             name,
//             value,
//             ...options,
//           })
//           response = NextResponse.next({
//             request: {
//               headers: request.headers,
//             },
//           })
//           response.cookies.set({
//             name,
//             value,
//             ...options,
//           })
//         },
//         remove(name: string, options: CookieOptions) {
//           // If the cookie is removed, update the request's cookies
//           request.cookies.set({
//             name,
//             value: '',
//             ...options,
//           })
//           response = NextResponse.next({
//             request: {
//               headers: request.headers,
//             },
//           })
//           response.cookies.set({
//             name,
//             value: '',
//             ...options,
//           })
//         },
//       },
//     }
//   )

//   // Refresh session if expired - required for Server Components
//   // https://supabase.com/docs/guides/auth/ssr/nextjs/manage-session
//   await supabase.auth.getSession()

//   return response
// }

// // Ensure the middleware is only called for relevant paths.
// export const config = {
//   matcher: [
//     /*
//      * Match all request paths except for the ones starting with:
//      * - _next/static (static files)
//      * - _next/image (image optimization files)
//      * - favicon.ico (favicon file)
//      * Feel free to modify this pattern to include more paths.
//      */
//     '/((?!_next/static|_next/image|favicon.ico).*)',
//   ],
// }






// import { createServerClient, type CookieOptions } from '@supabase/ssr'
// import { NextResponse, type NextRequest } from 'next/server'

// export async function middleware(request: NextRequest) {
//   const { pathname } = request.nextUrl
//   let response = NextResponse.next({
//     request: {
//       headers: request.headers,
//     },
//   })

//   const supabase = createServerClient(
//     process.env.NEXT_PUBLIC_SUPABASE_URL!,
//     process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
//     {
//       cookies: {
//         get(name: string) {
//           return request.cookies.get(name)?.value
//         },
//         set(name: string, value: string, options: CookieOptions) {
//           request.cookies.set({ name, value, ...options })
//           response.cookies.set({ name, value, ...options })
//         },
//         remove(name: string, options: CookieOptions) {
//           request.cookies.delete(name)
//           response.cookies.delete(name)
//         },
//       },
//     }
//   )

//   const {
//     data: { session },
//   } = await supabase.auth.getSession()

//   // --- If user is not logged in ---
//   if (!session && (pathname.startsWith('/ceo') || pathname.startsWith('/member'))) {
//     const redirectUrl = new URL('/', request.url)
//     return NextResponse.redirect(redirectUrl)
//   }

//   // --- If logged in, redirect based on role ---
//   if (session) {
//     const userRole = session.user?.user_metadata?.role

//     // Prevent redirect loops
//     if (userRole === 'ceo' && pathname === '/login') {
//       return NextResponse.redirect(new URL('/ceo', request.url))
//     }

//     if (userRole === 'member' && pathname === '/login') {
//       return NextResponse.redirect(new URL('/member', request.url))
//     }

//     // Prevent member from accessing ceo pages
//     if (userRole === 'member' && pathname.startsWith('/ceo')) {
//       return NextResponse.redirect(new URL('/member', request.url))
//     }

//     // Prevent ceo from accessing member pages
//     if (userRole === 'ceo' && pathname.startsWith('/member')) {
//       return NextResponse.redirect(new URL('/ceo', request.url))
//     }
//   }

//   return response
// }

// export const config = {
//   matcher: ["/member/:path*", "/ceo/:path*"],
// };



import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const response = NextResponse.next({ request: { headers: request.headers } });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get: (name) => request.cookies.get(name)?.value,
        set: (name, value, options) => {
          response.cookies.set(name, value, options);
        },
        remove: (name) => {
          response.cookies.delete(name);
        },
      },
    }
  );

  const { data } = await supabase.auth.getUser();
  const { pathname } = request.nextUrl;

  // Protect dashboard routes only
  if (!data?.user && pathname.startsWith("/dashboard")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
