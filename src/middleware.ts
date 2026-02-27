import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

// Routes that require authentication
const PROTECTED_ROUTES = ['/student', '/instructor', '/admin']

// Routes accessible only when NOT logged in
const AUTH_ROUTES = ['/login', '/signup']

// Role-based route access
const ROLE_ROUTES: Record<string, string> = {
    '/student': 'student',
    '/instructor': 'instructor',
}

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl
    let response = NextResponse.next({
        request,
    })

    // Create Supabase client with cookie handling for middleware
    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                getAll() {
                    return request.cookies.getAll()
                },
                setAll(cookiesToSet) {
                    cookiesToSet.forEach(({ name, value }) =>
                        request.cookies.set(name, value)
                    )
                    response = NextResponse.next({ request })
                    cookiesToSet.forEach(({ name, value, options }) =>
                        response.cookies.set(name, value, options)
                    )
                },
            },
        }
    )

    // Refresh session if expired (important for SSR)
    const { data: { user } } = await supabase.auth.getUser()

    const isProtectedRoute = PROTECTED_ROUTES.some(route => pathname.startsWith(route))
    const isAuthRoute = AUTH_ROUTES.some(route => pathname.startsWith(route))
    const isAdminRoute = pathname.startsWith('/admin')

    // 1. Not logged in → trying to access protected route → redirect to login
    if (!user && isProtectedRoute) {
        const loginUrl = new URL('/login', request.url)
        loginUrl.searchParams.set('redirectTo', pathname)
        return NextResponse.redirect(loginUrl)
    }

    // 2. Logged in but no role → redirect to role selection (unless already there)
    if (user && isProtectedRoute) {
        const role = user.user_metadata?.role
        if (!role && !isAdminRoute && pathname !== '/auth/role-selection') {
            return NextResponse.redirect(new URL('/auth/role-selection', request.url))
        }

        // 3. Role-based access control: student can't access /instructor and vice versa
        for (const [routePrefix, requiredRole] of Object.entries(ROLE_ROUTES)) {
            if (pathname.startsWith(routePrefix) && role !== requiredRole) {
                // Redirect to their own dashboard
                const DASHBOARD_ROUTES = {
                    instructor: '/instructor/dashboard',
                    student: '/student/dashboard',
                }

                if (role in DASHBOARD_ROUTES) {
                    return NextResponse.redirect(new URL(DASHBOARD_ROUTES[role as keyof typeof DASHBOARD_ROUTES], request.url))
                }
            }
        }
    }

    // 4. Logged in → trying to access login/signup → redirect to their dashboard
    if (user && isAuthRoute) {
        const role = user.user_metadata?.role
        if (role === 'instructor') {
            return NextResponse.redirect(new URL('/instructor/dashboard', request.url))
        } else if (role === 'student') {
            return NextResponse.redirect(new URL('/student/dashboard', request.url))
        }
    }

    // 5. /student → /student/dashboard shortcut
    if (pathname === '/student') {
        return NextResponse.redirect(new URL('/student/dashboard', request.url))
    }

    // 6. /instructor → /instructor/dashboard shortcut
    if (pathname === '/instructor') {
        return NextResponse.redirect(new URL('/instructor/dashboard', request.url))
    }

    return response
}

export const config = {
    matcher: [
        '/student/:path*',
        '/student',
        '/instructor/:path*',
        '/instructor',
        '/admin/:path*',
        '/admin',
        '/login',
        '/signup',
        '/auth/role-selection',
    ],
}
