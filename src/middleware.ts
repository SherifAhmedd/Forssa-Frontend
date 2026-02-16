import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Simplified: No more rewrites needed as folders match the URL structure
    // handle /student trigger (redirect to /student/dashboard)
    if (pathname === '/student') {
        return NextResponse.redirect(new URL('/student/dashboard', request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/student/:path*', '/student', '/instructor/:path*'],
};
