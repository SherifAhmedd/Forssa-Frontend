import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Handle nested role routes (e.g., /student/courses -> /courses, /instructor/courses/1 -> /courses/1)
    const prefixes = ['/student', '/instructor'];
    for (const prefix of prefixes) {
        if (pathname.startsWith(prefix + '/')) {
            const targetPath = pathname.substring(prefix.length); // e.g. "/courses", "/courses/create", or "/dashboard"

            // 1. Handle /courses subpaths
            if (targetPath.startsWith('/courses')) {
                // EXCLUDE Dedicated Instructor Management Pages
                if (prefix === '/instructor') {
                    // /instructor/courses -> management list
                    if (targetPath === '/courses') continue;
                    // /instructor/courses/create -> creation page
                    if (targetPath === '/courses/create') continue;
                    // /instructor/courses/edit/* -> editing page
                    if (targetPath.startsWith('/courses/edit/')) continue;
                }

                // Rewrite /student/courses and shared dynamic courses
                // (e.g., /student/courses -> /courses, /instructor/courses/1 -> /courses/1)
                const url = request.nextUrl.clone();
                url.pathname = targetPath;
                return NextResponse.rewrite(url);
            }

            // 2. Handle /dashboard
            // /student/dashboard -> /dashboard (rewritten)
            // /instructor/dashboard -> /instructor/dashboard (let it fall through)
            if (prefix === '/student' && targetPath === '/dashboard') {
                const url = request.nextUrl.clone();
                url.pathname = '/dashboard';
                return NextResponse.rewrite(url);
            }
        }
    }

    // handle /student trigger (redirect to /student/courses)
    if (pathname === '/student') {
        return NextResponse.redirect(new URL('/student/courses', request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/student/:path*', '/student', '/instructor/:path*'],
};
