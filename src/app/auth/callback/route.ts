import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const error_code = searchParams.get('error')
  const error_description = searchParams.get('error_description')
  // if "next" is in param, use it as the redirect URL
  const next = searchParams.get('next') ?? '/'
  const type = searchParams.get('type') // recovery, signup, etc.

  // Handle OAuth provider errors (user cancelled, etc.)
  if (error_code) {
    console.error('OAuth error:', error_code, error_description)
    const loginUrl = new URL('/login', origin)
    loginUrl.searchParams.set('error', error_description || 'Authentication failed')
    return NextResponse.redirect(loginUrl)
  }

  if (code) {
    try {
      const supabase = await createClient()
      const { data: sessionData, error } = await supabase.auth.exchangeCodeForSession(code)

      if (error) {
        console.error('Session exchange error:', error.message, error)

        // Check if it's a PKCE error
        if (error.message.includes('code_verifier') || error.message.includes('exchange external code')) {
          const loginUrl = new URL('/login', origin)
          loginUrl.searchParams.set('error', 'Authentication failed. Please try again.')
          return NextResponse.redirect(loginUrl)
        }

        const loginUrl = new URL('/login', origin)
        loginUrl.searchParams.set('error', error.message || 'Failed to complete authentication')
        return NextResponse.redirect(loginUrl)
      }

      if (!error && sessionData) {
        const { data: { user } } = await supabase.auth.getUser()

        // Get role from metadata or from query params (passed from signup)
        let role = user?.user_metadata?.role?.toString().toLowerCase()
        const roleFromParam = searchParams.get('role')?.toString().toLowerCase() as 'student' | 'instructor' | null

        if (!role && roleFromParam) {
          console.log('Role found in query params but not in metadata, checking for pending instructor:', roleFromParam)
          // For instructors, we set the pending flag instead of the role metadata
          if (roleFromParam === 'instructor') {
            await supabase.auth.updateUser({
              data: { is_pending_instructor: true }
            })
            // We don't set 'role' variable here, it will be handled by isPending check below
          } else {
            await supabase.auth.updateUser({
              data: { role: roleFromParam }
            })
            role = roleFromParam
          }
        }

        // --- NEW: Enhanced Backend Sync and Redirection ---
        let isPending = false;
        try {
          const apiUrl = process.env.NEXT_PUBLIC_API_URL;
          const accessToken = sessionData.session.access_token;

          if (accessToken) {
            console.log('Synchronizing user with backend with role:', role);
            const syncUrl = role
              ? `${apiUrl}/api/Users/me?role=${encodeURIComponent(role)}`
              : `${apiUrl}/api/Users/me`;

            const syncResponse = await fetch(syncUrl, {
              method: 'GET',
              headers: {
                'Authorization': `Bearer ${accessToken}`,
              },
            });

            if (syncResponse.ok) {
              const syncedUser = await syncResponse.json();
              console.log('Backend sync successful:', syncedUser);

              // If the backend has a role but metadata doesn't, use the backend role
              // (This helps if Supabase metadata hasn't updated yet after approval)
              if (syncedUser.role && !role) {
                console.log('Using backend role as fallback:', syncedUser.role);
                role = syncedUser.role.toLowerCase();
              }

              // If the backend says they are pending, we MUST redirect to pending
              // Check case-insensitively
              if (syncedUser.hasPendingInstructorRequest && role?.toLowerCase() !== 'instructor') {
                isPending = true;
              }
            } else {
              const errorText = await syncResponse.text();
              console.error('Backend sync failed:', syncResponse.status, errorText);
            }
          }
        } catch (syncErr) {
          console.error('Error during backend synchronization:', syncErr);
        }

        // If no role and not a pending instructor, redirect to role selection
        const isPendingMetadata = user?.user_metadata?.is_pending_instructor === true
        if (!role && !isPendingMetadata && roleFromParam !== 'instructor' && !isPending) {
          // User has no role, redirect to role selection
          console.log('No role found after sync, redirecting to role selection');
          return NextResponse.redirect(`${origin}/auth/role-selection`)
        }

        if (type === 'recovery' || next.startsWith('/reset-password')) {
          return NextResponse.redirect(`${origin}/reset-password`)
        }

        // --- APPROVED INSTRUCTOR DETECTED BY BACKEND ---
        // If backend says the user is an approved instructor but Supabase metadata is stale
        // (is_pending_instructor still true from before), set a bridge cookie to bypass
        // the middleware's stale metadata check.
        const isApprovedInstructor = role === 'instructor' && !isPending;
        if (isApprovedInstructor) {
          const dashboardUrl = new URL('/instructor/dashboard', origin);
          const response = NextResponse.redirect(dashboardUrl);
          // Bridge cookie: tells middleware "just approved, let through"
          response.cookies.set('instructor_approved', 'true', {
            path: '/',
            maxAge: 300, // 5 minutes
            sameSite: 'lax'
          });
          // Clear stale pending cookie
          response.cookies.set('is_pending_instructor', '', {
            path: '/',
            maxAge: 0,
            sameSite: 'lax'
          });
          return response;
        }

        // --- PENDING INSTRUCTOR ---
        if (isPending) {
          const pendingUrl = new URL('/instructor/pending', origin);
          const response = NextResponse.redirect(pendingUrl);
          response.cookies.set('is_pending_instructor', 'true', {
            path: '/',
            maxAge: 86400,
            sameSite: 'lax'
          });
          return response;
        }

        // --- REGULAR USER (student or no recognized role) ---
        const forwardedHost = request.headers.get('x-forwarded-host')
        const isLocalEnv = process.env.NODE_ENV === 'development'

        let redirectUrl: URL;
        if (isLocalEnv) {
          redirectUrl = new URL(next, origin);
        } else if (forwardedHost) {
          redirectUrl = new URL(next, `https://${forwardedHost}`);
        } else {
          redirectUrl = new URL(next, origin);
        }

        // Default to role-based dashboard if 'next' is just '/'
        if (redirectUrl.pathname === '/') {
          if (role === 'student') {
            redirectUrl = new URL('/student/dashboard', origin);
          } else if (!role && !isPendingMetadata) {
            redirectUrl = new URL('/auth/role-selection', origin);
          }
        }

        return NextResponse.redirect(redirectUrl);
      }
    } catch (err) {
      console.error('Unexpected error during code exchange:', err)
      const loginUrl = new URL('/login', origin)
      loginUrl.searchParams.set('error', 'Authentication failed. Please try again.')
      return NextResponse.redirect(loginUrl)
    }
  }

  // No code provided - redirect to login with error
  const loginUrl = new URL('/login', origin)
  loginUrl.searchParams.set('error', 'No authentication code received')
  return NextResponse.redirect(loginUrl)
}
