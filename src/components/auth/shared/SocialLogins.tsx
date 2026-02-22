'use client';

import { useState } from 'react';
import { FcGoogle } from 'react-icons/fc';
import { FaMicrosoft } from 'react-icons/fa';
import { createClient } from '@/utils/supabase/client';

interface SocialLoginsProps {
    redirectTo?: string;
    role?: 'student' | 'instructor';
}

export default function SocialLogins({ redirectTo = '/', role }: SocialLoginsProps) {
    const [isLoadingGoogle, setIsLoadingGoogle] = useState(false);
    const [isLoadingMicrosoft, setIsLoadingMicrosoft] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const supabase = createClient();

    const handleGoogleSignIn = async () => {
        try {
            setIsLoadingGoogle(true);
            setError(null);

            const finalRedirectTo = role
                ? `${window.location.origin}/auth/callback?next=${redirectTo}&role=${role}`
                : `${window.location.origin}/auth/callback?next=${redirectTo}`;

            const { data, error } = await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: {
                    redirectTo: finalRedirectTo,
                    queryParams: {
                        access_type: 'offline',
                        prompt: 'consent',
                    },
                },
            });

            if (error) {
                console.error('Google OAuth error:', error);
                setError(error.message);
                setIsLoadingGoogle(false);
                return;
            }

            // With @supabase/ssr, we need to manually redirect
            if (data?.url) {
                console.log('Redirecting to Google OAuth:', data.url);
                window.location.href = data.url;
            } else {
                setError('Failed to get Google OAuth URL');
                setIsLoadingGoogle(false);
            }
        } catch (err) {
            console.error('Google sign-in exception:', err);
            setError('An unexpected error occurred');
            setIsLoadingGoogle(false);
        }
    };

    const handleMicrosoftSignIn = async () => {
        try {
            setIsLoadingMicrosoft(true);
            setError(null);
            console.log('Starting Microsoft OAuth...');

            const finalRedirectTo = role
                ? `${window.location.origin}/auth/callback?next=${redirectTo}&role=${role}`
                : `${window.location.origin}/auth/callback?next=${redirectTo}`;

            const { data, error } = await supabase.auth.signInWithOAuth({
                provider: 'azure',
                options: {
                    redirectTo: finalRedirectTo,
                    scopes: 'email',
                    skipBrowserRedirect: false,
                },
            });

            console.log('Microsoft OAuth response:', { data, error });

            if (error) {
                console.error('Microsoft OAuth error:', error);
                setError(error.message);
                setIsLoadingMicrosoft(false);
                return;
            }

            // With @supabase/ssr, we need to manually redirect
            // The URL should now be clean and not have malformed ttps://
            if (data?.url) {
                let redirectUrl = data.url;
                console.log('Original redirect URL:', redirectUrl);

                // Fix malformed URLs if Supabase returns ttps:// instead of https://
                if (redirectUrl.includes('ttps://') && !redirectUrl.startsWith('https://')) {
                    // Find and fix the malformed part
                    redirectUrl = redirectUrl.replace(/([^h])ttps:\/\//g, '$1https://');
                    console.warn('Fixed malformed URL in response:', redirectUrl);
                }

                console.log('Redirecting to Microsoft OAuth:', redirectUrl);

                // Use a timeout to ensure state is saved before redirect
                setTimeout(() => {
                    window.location.href = redirectUrl;
                }, 100);
            } else {
                console.error('No URL returned from Microsoft OAuth');
                setError('Failed to get Microsoft OAuth URL. Please check your Supabase Azure provider configuration.');
                setIsLoadingMicrosoft(false);
            }
        } catch (err) {
            console.error('Microsoft sign-in exception:', err);
            setError('An unexpected error occurred');
            setIsLoadingMicrosoft(false);
        }
    };

    return (
        <div className="mb-5 space-y-3">
            {error && (
                <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                    {error}
                </div>
            )}
            <button
                onClick={handleGoogleSignIn}
                disabled={isLoadingGoogle || isLoadingMicrosoft}
                className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 py-2.5 font-medium text-slate-700 transition-all hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                <FcGoogle className="h-5 w-5" />
                <span className="text-sm">
                    {isLoadingGoogle ? 'Loading...' : 'Continue with Google'}
                </span>
            </button>
            <button
                onClick={handleMicrosoftSignIn}
                disabled={isLoadingGoogle || isLoadingMicrosoft}
                className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 py-2.5 font-medium text-slate-700 transition-all hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                <FaMicrosoft className="h-5 w-5 text-[#00a4ef]" />
                <span className="text-sm">
                    {isLoadingMicrosoft ? 'Loading...' : 'Continue with Microsoft'}
                </span>
            </button>
        </div>
    );
}
