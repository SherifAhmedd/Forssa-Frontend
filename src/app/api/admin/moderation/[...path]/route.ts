import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { API_BASE_URL } from '@/config/api';

const parseForwardPath = (pathSegments: string[]) => pathSegments
    .map((segment) => encodeURIComponent(String(segment).trim()))
    .join('/');

const forwardRequest = async (
    request: NextRequest,
    pathSegments: string[],
    method: 'GET' | 'POST',
) => {
    const supabase = await createClient();
    const { data: { session } } = await supabase.auth.getSession();
    const accessToken = session?.access_token;

    if (!accessToken) {
        return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const adminPassword = request.headers.get('x-admin-password') || '';
    if (!adminPassword.trim()) {
        return NextResponse.json({ message: 'X-Admin-Password header is required.' }, { status: 401 });
    }

    const safePath = parseForwardPath(pathSegments);
    const query = request.nextUrl.search || '';
    const endpoint = `${API_BASE_URL}/api/admin/moderation/${safePath}${query}`;
    const bodyText = method === 'POST' ? await request.text() : undefined;

    const response = await fetch(endpoint, {
        method,
        headers: {
            Authorization: `Bearer ${accessToken}`,
            Accept: 'application/json',
            'X-Admin-Password': adminPassword,
            ...(method === 'POST' ? { 'Content-Type': 'application/json' } : {}),
        },
        ...(method === 'POST' ? { body: bodyText } : {}),
        cache: 'no-store',
    });

    const contentType = response.headers.get('content-type') || 'application/json';
    const responseBody = await response.text();

    return new NextResponse(responseBody, {
        status: response.status,
        headers: {
            'content-type': contentType,
        },
    });
};

const getPathSegments = async (
    context: { params: { path: string[] } } | { params: Promise<{ path: string[] }> },
) => {
    const resolved = await Promise.resolve((context as { params: { path: string[] } }).params);
    return Array.isArray(resolved?.path) ? resolved.path : [];
};

export async function GET(
    request: NextRequest,
    context: { params: { path: string[] } } | { params: Promise<{ path: string[] }> },
) {
    const pathSegments = await getPathSegments(context);
    if (pathSegments.length === 0) {
        return NextResponse.json({ message: 'Moderation path is required.' }, { status: 400 });
    }

    return forwardRequest(request, pathSegments, 'GET');
}

export async function POST(
    request: NextRequest,
    context: { params: { path: string[] } } | { params: Promise<{ path: string[] }> },
) {
    const pathSegments = await getPathSegments(context);
    if (pathSegments.length === 0) {
        return NextResponse.json({ message: 'Moderation path is required.' }, { status: 400 });
    }

    return forwardRequest(request, pathSegments, 'POST');
}
