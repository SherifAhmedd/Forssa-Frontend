import { NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { API_BASE_URL } from '@/config/api';

export async function GET() {
    const supabase = await createClient();
    const { data: { session } } = await supabase.auth.getSession();
    const accessToken = session?.access_token;

    if (!accessToken) {
        return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    try {
        const endpoint = `${API_BASE_URL}/api/Certificates/completed-courses`;
        const response = await fetch(endpoint, {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${accessToken}`,
                Accept: 'application/json',
            },
            cache: 'no-store',
        });

        const contentType = response.headers.get('content-type') || 'application/json';
        const bodyText = await response.text();

        if (!response.ok) {
            return NextResponse.json(
                {
                    message: `Backend completed-courses request failed with ${response.status}.`,
                    upstream: {
                        endpoint,
                        status: response.status,
                        body: bodyText,
                    },
                },
                { status: response.status },
            );
        }

        return new NextResponse(bodyText, {
            status: 200,
            headers: {
                'content-type': contentType,
            },
        });
    } catch {
        return NextResponse.json({ message: 'Failed to load completed courses.' }, { status: 500 });
    }
}
