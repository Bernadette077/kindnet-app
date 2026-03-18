import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value
        },
        set(name: string, value: string, options: CookieOptions) {
          request.cookies.set({ name, value, ...options })
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          response.cookies.set({ name, value, ...options })
        },
        remove(name: string, options: CookieOptions) {
          request.cookies.set({ name, value: '', ...options })
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          response.cookies.set({ name, value: '', ...options })
        },
      },
    }
  )

  // This line checks if the user is currently logged in
  const { data: { session } } = await supabase.auth.getSession()

  // 1. Get the current path
  const pathname = request.nextUrl.pathname;

  // 2. Define your page types
  const isAuthPage = pathname.startsWith('/login') || pathname.startsWith('/register');
  const isLandingPage = pathname === '/'; // The root landing page
  
  // LOGIC 1: If NO session and trying to access a protected page, kick them to login
  if (!session && !isAuthPage && !isLandingPage) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // LOGIC 2: If session EXISTS and they try to go to login, send them to feeds
  if (session && (isAuthPage || isLandingPage)) {
    return NextResponse.redirect(new URL('/feeds', request.url))
  }

  return response
}

export const config = {
  matcher: [
    // This ensures the check runs on all pages except static files and images
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
}