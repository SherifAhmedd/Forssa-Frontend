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
        let role = user?.user_metadata?.role
        const roleFromParam = searchParams.get('role') as 'student' | 'instructor' | null

        if (!role && roleFromParam) {
          console.log('Role found in query params but not in metadata, updating user:', roleFromParam)
          // Update user metadata with the role from signup
          await supabase.auth.updateUser({
            data: { role: roleFromParam }
          })
          role = roleFromParam
        }

        // --- NEW: Sync User with .NET Backend ---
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

            if (!syncResponse.ok) {
              const errorText = await syncResponse.text();
              console.error('Backend sync failed:', syncResponse.status, errorText);
            } else {
              const syncedUser = await syncResponse.json();
              console.log('Backend sync successful:', syncedUser);
            }
          }
        } catch (syncErr) {
          console.error('Error during backend synchronization:', syncErr);
        }
        // ------------------------------------------

        if (!role) {
          // User has no role, redirect to role selection
          return NextResponse.redirect(`${origin}/auth/role-selection`)
        }

        if (type === 'recovery' || next.startsWith('/reset-password')) {
          return NextResponse.redirect(`${origin}/reset-password`)
        }

        const forwardedHost = request.headers.get('x-forwarded-host') // original origin before load balancer
        const isLocalEnv = process.env.NODE_ENV === 'development'

        if (isLocalEnv) {
          // we can be sure that there is no load balancer in between, so no need to watch for X-Forwarded-Host
          return NextResponse.redirect(`${origin}${next}`)
        } else if (forwardedHost) {
          return NextResponse.redirect(`https://${forwardedHost}${next}`)
        } else {
          return NextResponse.redirect(`${origin}${next}`)
        }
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
