import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Handle nested student routes (e.g., /student/courses -> /courses)
    if (pathname.startsWith('/student/')) {
        const targetPath = pathname.replace('/student/', '/');
        const url = request.nextUrl.clone();
        url.pathname = targetPath;

        // rewrite() preserves the /student prefix in the browser address bar
        return NextResponse.rewrite(url);
    }

    // handle /student trigger (redirect to /student/courses)
    if (pathname === '/student') {
        return NextResponse.redirect(new URL('/student/courses', request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/student/:path*', '/student'],
};
