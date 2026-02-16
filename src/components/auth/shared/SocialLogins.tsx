'use client';

import { useState } from 'react';
import { FcGoogle } from 'react-icons/fc';
import { FaMicrosoft } from 'react-icons/fa';
import { createClient } from '@/utils/supabase/client';

interface SocialLoginsProps {
    redirectTo?: string;
}

export default function SocialLogins({ redirectTo = '/' }: SocialLoginsProps) {
    const [isLoadingGoogle, setIsLoadingGoogle] = useState(false);
    const [isLoadingMicrosoft, setIsLoadingMicrosoft] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const supabase = createClient();

    const handleGoogleSignIn = async () => {
        try {
            setIsLoadingGoogle(true);
            setError(null);

            const { error } = await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: {
                    redirectTo: `${window.location.origin}/auth/callback?next=${redirectTo}`,
                    queryParams: {
                        access_type: 'offline',
                        prompt: 'consent',
                    },
                },
            });

            if (error) {
                setError(error.message);
                setIsLoadingGoogle(false);
            }
        } catch (err) {
            setError('An unexpected error occurred');
            setIsLoadingGoogle(false);
        }
    };

    const handleMicrosoftSignIn = async () => {
        try {
            setIsLoadingMicrosoft(true);
            setError(null);

            const { error } = await supabase.auth.signInWithOAuth({
                provider: 'azure',
                options: {
                    redirectTo: `${window.location.origin}/auth/callback?next=${redirectTo}`,
                },
            });

            if (error) {
                setError(error.message);
                setIsLoadingMicrosoft(false);
            }
        } catch (err) {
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
