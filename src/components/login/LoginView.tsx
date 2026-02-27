'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import AuthLayout from '@/components/auth/shared/AuthLayout';
import SocialLogins from '@/components/auth/shared/SocialLogins';
import AuthInput from '@/components/auth/shared/AuthInput';
import { createBrowserClient } from '@supabase/ssr';

export default function LoginView() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    const oauthError = searchParams.get('error');
    const oauthErrorMessage = oauthError ? decodeURIComponent(oauthError) : null;

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        const formData = new FormData(e.currentTarget);
        const email = formData.get('email') as string;
        const password = formData.get('password') as string;

        const { data, error: signInError } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (signInError) {
            setError(signInError.message);
            setIsLoading(false);
            return;
        }

        if (data.user) {
            const role = data.user.user_metadata?.role;
            const configuredAdminEmail = String(process.env.NEXT_PUBLIC_ADMIN_EMAIL || '').trim().toLowerCase();
            const signedInEmail = String(data.user.email || '').trim().toLowerCase();


            // Redirect admin first, then fallback to role-based routes
            if (configuredAdminEmail && signedInEmail === configuredAdminEmail) {
                router.push('/admin/moderation');
                return;
            }

            // Force session refresh to ensure we have the latest Supabase metadata
            // This is critical if the admin has approved them and their metadata changed
            await supabase.auth.refreshSession();

            // Sync with backend immediately after login to ensure user is in SQL DB
            try {
                // Use the refreshed session for the backend call
                const { data: { session: refreshedSession } } = await supabase.auth.getSession();
                const accessToken = refreshedSession?.access_token;
                if (accessToken) {
                    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
                    // Do NOT pass role here - just get current state from backend
                    const syncUrl = `${apiUrl}/api/Users/me`;

                    console.log('Syncing user on login...');
                    const syncResponse = await fetch(syncUrl, {
                        method: 'GET',
                        headers: {
                            'Authorization': `Bearer ${accessToken}`,
                        },
                    });

                    if (syncResponse.ok) {
                        const userData = await syncResponse.json();
                        console.log('Login sync successful:', userData);

                        const isApprovedInstructor = userData.role?.toLowerCase() === 'instructor' && !userData.hasPendingInstructorRequest;
                        const isPending = userData.hasPendingInstructorRequest;

                        if (isApprovedInstructor) {
                            // ✅ APPROVED: 
                            // Set a bridge cookie telling middleware "this user was just approved"
                            // This bypasses the race condition where Supabase SSR cookies are stale
                            document.cookie = "instructor_approved=true; path=/; max-age=300; SameSite=Lax";
                            // Also clear the stale pending cookie
                            document.cookie = "is_pending_instructor=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
                            // Update Supabase metadata in background (for future sessions)
                            supabase.auth.updateUser({
                                data: { role: 'instructor', is_pending_instructor: null }
                            }).catch(e => console.warn('updateUser warning:', e));
                            // Hard redirect lets middleware re-evaluate with new cookies
                            window.location.href = '/instructor/dashboard';
                            return;
                        }

                        if (isPending) {
                            document.cookie = "is_pending_instructor=true; path=/; max-age=86400; SameSite=Lax";
                            router.push('/instructor/pending');
                            return;
                        }

                        // Student or other role
                        const normalizedRole = userData.role?.toLowerCase();
                        if (normalizedRole === 'student') {
                            router.push('/student/dashboard');
                        } else {
                            router.push('/auth/role-selection');
                        }
                        return;
                    }
                }
            } catch (syncErr) {
                console.error('Initial sync failed:', syncErr);
            }

            // --- REDACTED FALLBACK ---
            // If sync fails, we DO NOT redirect to dashboards anymore 
            // as it allows bypassing the instructor approval check.
            // We stay on login or redirect to a safe location.
            router.push('/auth/role-selection');
        }

        setIsLoading(false);
    };

    return (
        <AuthLayout
            title="Log in"
            subtitle="Welcome back! Enter your details."
            leftTitle="Welcome Back!"
            leftSubtitle="Continue your learning journey where you left off."
        >
            {(error || oauthErrorMessage) && (
                <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                    {error || oauthErrorMessage}
                </div>
            )}

            <SocialLogins redirectTo="/student/dashboard" />

            <div className="relative mb-8 text-center text-sm font-medium after:absolute after:inset-x-0 after:top-1/2 after:-z-10 after:h-px after:bg-slate-200">
                <span className="bg-white px-4 text-slate-400">or continue with email</span>
            </div>

            {/* Login Form */}
            <form className="space-y-6" onSubmit={handleSubmit}>
                <AuthInput
                    id="email"
                    name="email"
                    type="email"
                    label="Email"
                    placeholder="your@email.com"
                    required
                />

                <AuthInput
                    id="password"
                    name="password"
                    type="password"
                    label="Password"
                    placeholder="••••••••"
                    required
                />

                <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 cursor-pointer group">
                        <input type="checkbox" className="h-4 w-4 rounded-md border-slate-300 text-primary focus:ring-primary cursor-pointer" />
                        <span className="text-sm font-medium text-slate-600 group-hover:text-slate-900 transition-colors">Remember me</span>
                    </label>
                    <Link href="/forgot-password" title="Click to reset your password" className="text-sm font-semibold text-primary hover:text-primary-hover transition-colors">
                        Forgot password?
                    </Link>
                </div>

                <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full rounded-xl bg-primary py-3.5 font-bold text-white shadow-lg shadow-primary/20 transition-all hover:bg-primary-hover hover:scale-[1.01] active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed"
                >
                    {isLoading ? 'Logging in...' : 'Log in'}
                </button>
            </form>

            <p className="mt-8 text-center text-sm font-medium text-slate-500">
                Don&apos;t have an account?{' '}
                <Link href="/signup" className="font-bold text-primary hover:text-primary-hover transition-colors">
                    Sign up free
                </Link>
            </p>
        </AuthLayout>
    );
}
