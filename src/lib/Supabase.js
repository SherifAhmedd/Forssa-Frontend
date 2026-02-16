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
  
  return { data, error }
}

// Microsoft OAuth sign in
export const signInWithMicrosoft = async (redirectTo = '/') => {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'azure',
    options: {
      redirectTo: `${window.location.origin}/auth/callback?next=${redirectTo}`,
    },
  })
  
  return { data, error }
}

// Sign out
export const signOut = async () => {
  const { error } = await supabase.auth.signOut()
  return { error }
}
