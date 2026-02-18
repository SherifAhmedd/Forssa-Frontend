'use client';

import { useState } from 'react';
import Link from 'next/link';
import AuthLayout from '@/components/auth/shared/AuthLayout';
import AuthInput from '@/components/auth/shared/AuthInput';
import { createBrowserClient } from '@supabase/ssr';

export default function ForgotPasswordPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [isSent, setIsSent] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        const formData = new FormData(e.currentTarget);
        const email = formData.get('email') as string;

        const { error } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
        });

        if (error) {
            setError(error.message);
        } else {
            setIsSent(true);
        }

        setIsLoading(false);
    };

    return (
        <AuthLayout
            title="Forgot password?"
            subtitle="No worries, we'll send you reset instructions."
            leftTitle="Reset Your Password"
            leftSubtitle="Provide your email to receive a password reset link."
        >
            {isSent ? (
                <div className="text-center">
                    <div className="mb-6 rounded-2xl bg-primary/10 p-6">
                        <p className="text-sm font-medium text-slate-700">
                            We've sent a password reset link to your email address.
                            Please check your inbox and follow the instructions.
                        </p>
                    </div>
                    <Link
                        href="/login"
                        className="text-sm font-bold text-primary hover:text-primary-hover transition-colors"
                    >
                        Back to login
                    </Link>
                </div>
            ) : (
                <form className="space-y-6" onSubmit={handleSubmit}>
                    {error && (
                        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                            {error}
                        </div>
                    )}

                    <AuthInput
                        id="email"
                        name="email"
                        type="email"
                        label="Email"
                        placeholder="your@email.com"
                        required
                    />

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full rounded-xl bg-primary py-3.5 font-bold text-white shadow-lg shadow-primary/20 transition-all hover:bg-primary-hover hover:scale-[1.01] active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {isLoading ? 'Sending...' : 'Send reset link'}
                    </button>

                    <p className="mt-8 text-center text-sm font-medium text-slate-500">
                        Remember your password?{' '}
                        <Link href="/login" className="font-bold text-primary hover:text-primary-hover transition-colors">
                            Log in
                        </Link>
                    </p>
                </form>
            )}
        </AuthLayout>
    );
}
