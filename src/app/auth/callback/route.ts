import { NextResponse } from 'next/server';
import { supabase } from '@/lib/Supabase';

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');
  const next = requestUrl.searchParams.get('next') ?? '/';

  if (code) {
    await supabase.auth.exchangeCodeForSession(code);
  }

  // Redirect to the next URL or home page
  return NextResponse.redirect(new URL(next, request.url));
}
