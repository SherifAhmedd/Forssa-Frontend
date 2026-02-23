import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { buildCertificateEndpoints } from '@/config/api';

export async function GET(
    request: NextRequest,
    context: { params: { courseId: string } } | { params: Promise<{ courseId: string }> },
) {
    const certificateBrandName = 'Forssa';
    const mode = request.nextUrl.searchParams.get('mode') === 'download' ? 'download' : 'view';
    const resolvedParams = await Promise.resolve((context as any).params);
    const pathCourseId = request.nextUrl.pathname.split('/').filter(Boolean).pop();
    const courseId = String(resolvedParams?.courseId || pathCourseId || '').trim();

    if (!courseId) {
        return NextResponse.json({ message: 'Missing course id.' }, { status: 400 });
    }

    const supabase = await createClient();
    const { data: { session } } = await supabase.auth.getSession();
    const accessToken = session?.access_token;
    const authUser = session?.user;

    if (!accessToken) {
        return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const endpointCandidates = buildCertificateEndpoints(courseId, mode);
    if (endpointCandidates.length === 0) {
        return NextResponse.json({ message: 'Certificate endpoint is not configured.' }, { status: 500 });
    }

    let studentFullName =
        String(authUser?.user_metadata?.full_name || '').trim()
        || String(authUser?.user_metadata?.name || '').trim();
    let instructorFullName = '';
    let instructorPosition = '';
    let courseTitle = '';

    if (authUser?.id) {
        let { data: studentUserRow } = await supabase
            .from('Users')
            .select('FullName, Email')
            .eq('SupabaseId', authUser.id)
            .maybeSingle();

        if (!studentUserRow) {
            const fallbackStudent = await supabase
                .from('Users')
                .select('FullName, Email')
                .eq('id', authUser.id)
                .maybeSingle();
            studentUserRow = fallbackStudent.data || null;
        }

        if (studentUserRow) {
            studentFullName = String(studentUserRow.FullName || '').trim() || studentFullName;
        }
    }

    if (!studentFullName && authUser?.email) {
        studentFullName = String(authUser.email).split('@')[0].trim();
    }

    const { data: courseRow } = await supabase
        .from('courses')
        .select('title, instructor_id')
        .eq('id', courseId)
        .maybeSingle();

    if (courseRow) {
        courseTitle = String(courseRow.title || '').trim();
        const instructorId = String((courseRow as any).instructor_id || '').trim();
        if (instructorId) {
            let { data: instructorRow } = await supabase
                .from('Users')
                .select('FullName, Email, InstructorPosition')
                .eq('SupabaseId', instructorId)
                .maybeSingle();

            if (!instructorRow) {
                const fallbackInstructor = await supabase
                    .from('Users')
                    .select('FullName, Email, InstructorPosition')
                    .eq('id', instructorId)
                    .maybeSingle();
                instructorRow = fallbackInstructor.data || null;
            }

            if (instructorRow) {
                instructorFullName = String(instructorRow.FullName || '').trim() || String(instructorRow.Email || '').trim();
                instructorPosition = String((instructorRow as any).InstructorPosition || '').trim();
            }
        }
    }

    let lastError: { endpoint: string; status: number; body: string } | null = null;

    for (const endpoint of endpointCandidates) {
        try {
            const endpointUrl = new URL(endpoint);
            if (studentFullName) {
                endpointUrl.searchParams.set('studentName', studentFullName);
                endpointUrl.searchParams.set('studentFullName', studentFullName);
                endpointUrl.searchParams.set('fullName', studentFullName);
                endpointUrl.searchParams.set('learnerName', studentFullName);
                endpointUrl.searchParams.set('recipientName', studentFullName);
            }
            if (instructorFullName) {
                endpointUrl.searchParams.set('instructorName', instructorFullName);
                endpointUrl.searchParams.set('instructorFullName', instructorFullName);
                endpointUrl.searchParams.set('trainerName', instructorFullName);
                endpointUrl.searchParams.set('issuerName', instructorFullName);
            }
            if (courseTitle) {
                endpointUrl.searchParams.set('courseTitle', courseTitle);
                endpointUrl.searchParams.set('courseName', courseTitle);
                endpointUrl.searchParams.set('title', courseTitle);
            }
            endpointUrl.searchParams.set('organizationName', certificateBrandName);
            endpointUrl.searchParams.set('platformName', certificateBrandName);
            endpointUrl.searchParams.set('academyName', certificateBrandName);
            endpointUrl.searchParams.set('brandName', certificateBrandName);
            endpointUrl.searchParams.set('certificateHeader', certificateBrandName);
            if (instructorPosition) {
                endpointUrl.searchParams.set('instructorPosition', instructorPosition);
                endpointUrl.searchParams.set('position', instructorPosition);
            }

            const response = await fetch(endpointUrl.toString(), {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    Accept: 'application/pdf, application/json, */*',
                    ...(studentFullName ? { 'X-Student-Name': studentFullName } : {}),
                    ...(studentFullName ? { 'X-Student-Full-Name': studentFullName } : {}),
                    ...(studentFullName ? { 'X-Student-FullName': studentFullName } : {}),
                    ...(studentFullName ? { 'X-Learner-Name': studentFullName } : {}),
                    ...(instructorFullName ? { 'X-Instructor-Name': instructorFullName } : {}),
                    ...(instructorFullName ? { 'X-Instructor-Full-Name': instructorFullName } : {}),
                    ...(instructorFullName ? { 'X-Instructor-FullName': instructorFullName } : {}),
                    ...(instructorFullName ? { 'X-Issuer-Name': instructorFullName } : {}),
                    ...(instructorPosition ? { 'X-Instructor-Position': instructorPosition } : {}),
                    ...(instructorPosition ? { 'X-Position': instructorPosition } : {}),
                    ...(courseTitle ? { 'X-Course-Title': courseTitle } : {}),
                    ...(courseTitle ? { 'X-Course-Name': courseTitle } : {}),
                    'X-Organization-Name': certificateBrandName,
                    'X-Platform-Name': certificateBrandName,
                    'X-Academy-Name': certificateBrandName,
                    'X-Brand-Name': certificateBrandName,
                    'X-Certificate-Header': certificateBrandName,
                },
                cache: 'no-store',
            });

            if (!response.ok) {
                const errorText = await response.text().catch(() => '');
                lastError = {
                    endpoint: endpointUrl.toString(),
                    status: response.status,
                    body: errorText,
                };
                continue;
            }

            const contentType = response.headers.get('content-type') || '';
            if (contentType.includes('application/pdf') || contentType.includes('application/octet-stream')) {
                const fileBuffer = await response.arrayBuffer();
                const headers = new Headers();
                headers.set('content-type', contentType || 'application/pdf');

                if (mode === 'download') {
                    const upstreamContentDisposition = response.headers.get('content-disposition');
                    if (upstreamContentDisposition) {
                        headers.set('content-disposition', upstreamContentDisposition);
                    } else {
                        headers.set('content-disposition', `attachment; filename="certificate-${courseId}.pdf"`);
                    }
                } else {
                    // Force inline for view mode even when backend returns attachment.
                    headers.set('content-disposition', `inline; filename="certificate-${courseId}.pdf"`);
                }

                if (!headers.get('content-disposition') && mode === 'download') {
                    headers.set('content-disposition', `attachment; filename="certificate-${courseId}.pdf"`);
                }

                return new NextResponse(fileBuffer, { status: 200, headers });
            }

            const payloadText = await response.text();
            return new NextResponse(payloadText, {
                status: 200,
                headers: {
                    'content-type': contentType || 'application/json',
                },
            });
        } catch {
            continue;
        }
    }

    if (lastError) {
        return NextResponse.json(
            {
                message: `Backend certificate request failed with ${lastError.status}.`,
                upstream: {
                    endpoint: lastError.endpoint,
                    status: lastError.status,
                    body: lastError.body,
                },
            },
            { status: lastError.status },
        );
    }

    return NextResponse.json({ message: 'Certificate endpoint was not found or returned an error.' }, { status: 404 });
}
