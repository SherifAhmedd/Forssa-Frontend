import { NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { API_BASE_URL } from '@/config/api';

export async function GET(
    _request: Request,
    context: { params: { userId: string } } | { params: Promise<{ userId: string }> },
) {
    const resolvedParams = await Promise.resolve((context as any).params);
    const userId = String(resolvedParams?.userId || '').trim();

    if (!userId) {
        return NextResponse.json({ message: 'Missing user id.' }, { status: 400 });
    }

    const supabase = await createClient();
    const { data: { session } } = await supabase.auth.getSession();
    const accessToken = session?.access_token;

    if (!accessToken) {
        return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const lowerCaseEndpoint = `${API_BASE_URL}/api/follows/users/${encodeURIComponent(userId)}/connections`;
    let response = await fetch(lowerCaseEndpoint, {
        method: 'GET',
        headers: {
            Authorization: `Bearer ${accessToken}`,
            Accept: 'application/json',
        },
        cache: 'no-store',
    });

    if (response.status === 404) {
        const pascalCaseEndpoint = `${API_BASE_URL}/api/Follows/users/${encodeURIComponent(userId)}/connections`;
        response = await fetch(pascalCaseEndpoint, {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${accessToken}`,
                Accept: 'application/json',
            },
            cache: 'no-store',
        });
    }

    const contentType = response.headers.get('content-type') || 'application/json';
    const bodyText = await response.text();

    return new NextResponse(bodyText, {
        status: response.status,
        headers: {
            'content-type': contentType,
        },
    });
}
