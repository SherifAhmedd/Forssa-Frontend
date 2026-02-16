import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Google OAuth sign in
export const signInWithGoogle = async (redirectTo = '/') => {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/auth/callback?next=${redirectTo}`,
      queryParams: {
        access_type: 'offline',
        prompt: 'consent',
      },
    },
  })
  
  // If successful, manually redirect to the OAuth URL
  if (data?.url) {
    window.location.href = data.url
  }
  
  return { data, error }
}

// Microsoft OAuth sign in
export const signInWithMicrosoft = async (redirectTo = '/') => {
  console.log('signInWithMicrosoft called with redirectTo:', redirectTo);
  console.log('Callback URL:', `${window.location.origin}/auth/callback?next=${redirectTo}`);
  
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'azure',
    options: {
      redirectTo: `${window.location.origin}/auth/callback?next=${redirectTo}`,
    },
  })
  
  console.log('signInWithOAuth result:', { data, error });
  console.log('data.url:', data?.url);
  console.log('error:', error);
  
  // If there's an error, return it immediately
  if (error) {
    console.error('OAuth error:', error);
    return { data, error }
  }
  
  // If successful, manually redirect to the OAuth URL
  if (data?.url) {
    // Fix malformed URL (sometimes Supabase returns ttps:// instead of https://)
    let oauthUrl = data.url;
    if (oauthUrl.startsWith('ttps://')) {
      oauthUrl = 'h' + oauthUrl;
      console.log('Fixed malformed URL to:', oauthUrl);
    }
    
    console.log('Redirecting to:', oauthUrl);
    window.location.href = oauthUrl
  } else {
    console.error('No URL returned from Supabase OAuth');
    return { data, error: { message: 'No OAuth URL returned from Supabase' } }
  }
  
  return { data, error }
}

// Sign out
export const signOut = async () => {
  const { error } = await supabase.auth.signOut()
  return { error }
}
