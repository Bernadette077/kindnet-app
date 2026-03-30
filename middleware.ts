import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  // Define 10-minute timeout (600 seconds)
  const SESSION_TIMEOUT = 600;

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
          // Add maxAge here
          const cookieOptions = { ...options, maxAge: SESSION_TIMEOUT };

          request.cookies.set({ name, value, ...cookieOptions })
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          response.cookies.set({ name, value, ...cookieOptions })
        },
        remove(name: string, options: CookieOptions) {
          // Add maxAge here too (though setting value to '' usually clears it)
          const cookieOptions = { ...options, maxAge: 0 };

          request.cookies.set({ name, value: '', ...cookieOptions })
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          response.cookies.set({ name, value: '', ...cookieOptions })
        },
      },
    }
  )

  const { data: { session } } = await supabase.auth.getSession()

  const pathname = request.nextUrl.pathname;
  const isAuthPage = pathname.startsWith('/login') || pathname.startsWith('/register');
  const isLandingPage = pathname === '/'; 
  
  if (!session && !isAuthPage && !isLandingPage) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  if (session && (isAuthPage || isLandingPage)) {
    return NextResponse.redirect(new URL('/feeds', request.url))
  }

  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
}