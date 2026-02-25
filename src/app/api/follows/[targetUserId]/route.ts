import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { API_BASE_URL } from '@/config/api';

const parseBody = async (response: Response) => {
    const contentType = response.headers.get('content-type') || 'application/json';
    const bodyText = await response.text();
    return { contentType, bodyText };
};

const forwardRequest = async (request: NextRequest, targetUserId: string, method: 'POST' | 'DELETE') => {
    const supabase = await createClient();
    const { data: { session } } = await supabase.auth.getSession();
    const accessToken = session?.access_token;

    if (!accessToken) {
        return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const endpoint = `${API_BASE_URL}/api/Follows/${encodeURIComponent(targetUserId)}`;
    const response = await fetch(endpoint, {
        method,
        headers: {
            Authorization: `Bearer ${accessToken}`,
            Accept: 'application/json',
        },
        cache: 'no-store',
    });

    const { contentType, bodyText } = await parseBody(response);

    return new NextResponse(bodyText, {
        status: response.status,
        headers: {
            'content-type': contentType,
        },
    });
};

export async function POST(
    request: NextRequest,
    context: { params: { targetUserId: string } } | { params: Promise<{ targetUserId: string }> },
) {
    const resolvedParams = await Promise.resolve((context as any).params);
    const targetUserId = String(resolvedParams?.targetUserId || '').trim();

    if (!targetUserId) {
        return NextResponse.json({ message: 'Missing target user id.' }, { status: 400 });
    }

    return forwardRequest(request, targetUserId, 'POST');
}

export async function DELETE(
    request: NextRequest,
    context: { params: { targetUserId: string } } | { params: Promise<{ targetUserId: string }> },
) {
    const resolvedParams = await Promise.resolve((context as any).params);
    const targetUserId = String(resolvedParams?.targetUserId || '').trim();

    if (!targetUserId) {
        return NextResponse.json({ message: 'Missing target user id.' }, { status: 400 });
    }

    return forwardRequest(request, targetUserId, 'DELETE');
}
