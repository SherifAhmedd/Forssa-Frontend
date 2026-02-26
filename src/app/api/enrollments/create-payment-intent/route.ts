import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { API_BASE_URL } from '@/config/api';

export async function POST(request: NextRequest) {
    const supabase = await createClient();
    const { data: { session } } = await supabase.auth.getSession();
    const accessToken = session?.access_token;

    if (!accessToken) {
        return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const bodyText = await request.text();
    const endpoint = `${API_BASE_URL}/api/Enrollments/create-payment-intent`;

    const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${accessToken}`,
            Accept: 'application/json',
            'Content-Type': 'application/json',
        },
        body: bodyText,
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
}
