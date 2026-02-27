'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FaUserTie } from 'react-icons/fa';
import { LuUser } from 'react-icons/lu';
import AuthLayout from '@/components/auth/shared/AuthLayout';
import SocialLogins from '@/components/auth/shared/SocialLogins';
import AuthInput from '@/components/auth/shared/AuthInput';
import FinancialAidSection from '@/components/signup/FinancialAidSection';
import { createBrowserClient } from '@supabase/ssr';

export default function SignupView() {
    const router = useRouter();
    const [role, setRole] = useState<'student' | 'instructor'>('student');
    const [requestsAid, setRequestsAid] = useState(false);
    const [documentUrl, setDocumentUrl] = useState('');
    const [description, setDescription] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isSuccess, setIsSuccess] = useState(false);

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
        const password = formData.get('password') as string;
        const fullName = formData.get('fullname') as string;
        const instructorPosition = role === 'instructor' ? formData.get('instructor_position') as string : undefined;

        const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: fullName,
                    // If instructor, we don't set 'role' yet to prevent middleware bypass.
                    // We set a pending flag that the middleware will catch.
                    role: role === 'instructor' ? undefined : role,
                    is_pending_instructor: role === 'instructor' ? true : undefined,
                    ...(instructorPosition && { instructor_position: instructorPosition })
                },
                emailRedirectTo: `${window.location.origin}/auth/callback`,
            },
        });

        if (signUpError) {
            setError(signUpError.message);
            setIsLoading(false);
            return;
        }

        // If 'Confirm email' is DISABLED in Supabase dashboard, we get a session immediately
        if (signUpData.session) {
            try {
                const accessToken = signUpData.session.access_token;
                const apiUrl = process.env.NEXT_PUBLIC_API_URL;
                const syncUrl = `${apiUrl}/api/Users/me?role=${encodeURIComponent(role)}`;
                console.log('Synchronizing new user with backend:', { email, role, syncUrl });
                const syncResponse = await fetch(syncUrl, {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${accessToken}`,
                    },
                });

                if (!syncResponse.ok) {
                    const errorText = await syncResponse.text();
                    console.error('Auto-sync API failed:', syncResponse.status, errorText);
                } else {
                    console.log('Auto-sync API successful');

                    // NEW: Upload financial aid document if requested (only for students)
                    if (role === 'student' && requestsAid && documentUrl) {
                        try {
                            const aidResponse = await fetch(`${apiUrl}/api/financial-aid/upload`, {
                                method: 'POST',
                                headers: {
                                    'Authorization': `Bearer ${accessToken}`,
                                    'Content-Type': 'application/json'
                                },
                                body: JSON.stringify({
                                    documentUrl,
                                    description: description || undefined
                                })
                            });
                            if (aidResponse.ok) {
                                console.log('Financial aid document uploaded successfully');
                            } else {
                                console.error('Financial aid upload failed:', aidResponse.status);
                            }
                        } catch (aidErr) {
                            console.error('Error uploading financial aid document:', aidErr);
                        }
                    }
                }

                // Redirect immediately regardless of API sync success 
                // (Trigger usually handles it anyway)
                if (role === 'instructor') {
                    // Set cookie for middleware
                    document.cookie = "is_pending_instructor=true; path=/; max-age=86400; SameSite=Lax";
                    router.push('/instructor/pending');
                } else {
                    router.push('/student/dashboard');
                }
            } catch (syncErr) {
                console.error('Critical auto-sync error:', syncErr);
                router.push('/login?message=Account created. Please log in.');
            }

        } else {
            // If 'Confirm email' is ENABLED, show the success message
            setIsSuccess(true);
        }

        setIsLoading(false);
    };

    return (
        <AuthLayout
            title="Create account"
            subtitle="It's completely free. Choose your role below."
            leftTitle="Start Learning for Free"
            leftSubtitle="Join thousands of learners. No credit card, no hidden fees. Just free education."
            maxWidth="max-w-lg"
        >
            {isSuccess ? (
                <div className="text-center">
                    <div className="mb-6 rounded-2xl bg-primary/10 p-6">
                        <p className="text-sm font-medium text-slate-700">
                            Success! Please check your email inbox to confirm your account before logging in.
                        </p>
                    </div>
                    <Link
                        href="/login"
                        className="text-sm font-bold text-primary hover:text-primary-hover transition-colors"
                    >
                        Go to login
                    </Link>
                </div>
            ) : (
                <>
                    {/* Role Selection */}
                    <div className="mb-5 grid grid-cols-2 gap-4">
                        <button
                            onClick={() => setRole('student')}
                            className={`flex flex-col items-center justify-center gap-2 rounded-xl border-2 p-3 transition-all ${role === 'student'
                                ? 'border-primary bg-primary/5 text-primary'
                                : 'border-slate-100 bg-slate-50/50 text-slate-400 hover:border-slate-200 hover:bg-slate-50'
                                }`}
                        >
                            <LuUser className={`h-5 w-5 ${role === 'student' ? 'text-primary' : 'text-slate-400'}`} />
                            <span className="font-semibold text-sm">Student</span>
                        </button>
                        <button
                            onClick={() => setRole('instructor')}
                            className={`flex flex-col items-center justify-center gap-2 rounded-xl border-2 p-3 transition-all ${role === 'instructor'
                                ? 'border-primary bg-primary/5 text-primary'
                                : 'border-slate-100 bg-slate-50/50 text-slate-400 hover:border-slate-200 hover:bg-slate-50'
                                }`}
                        >
                            <FaUserTie className={`h-5 w-5 ${role === 'instructor' ? 'text-primary' : 'text-slate-400'}`} />
                            <span className="font-semibold text-sm">Instructor</span>
                        </button>
                    </div>

                    <SocialLogins
                        role={role}
                        redirectTo="/auth/role-selection"
                    />

                    <div className="relative mb-5 text-center text-xs font-medium after:absolute after:inset-x-0 after:top-1/2 after:-z-10 after:h-px after:bg-slate-200">
                        <span className="bg-white px-4 text-slate-400">or with email</span>
                    </div>

                    {/* Signup Form */}
                    <form className="space-y-4" onSubmit={handleSubmit}>
                        {error && (
                            <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                                {error}
                            </div>
                        )}
                        <div className="space-y-3">
                            <AuthInput
                                id="fullname"
                                name="fullname"
                                type="text"
                                label="Full Name"
                                placeholder="Your full name"
                                required
                            />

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
                                placeholder="Create a password"
                                required
                                minLength={6}
                            />

                            {role === 'instructor' && (
                                <AuthInput
                                    id="instructor_position"
                                    name="instructor_position"
                                    type="text"
                                    label="Instructor Position"
                                    placeholder="e.g. Senior Software Engineer"
                                    required
                                />
                            )}
                        </div>

                        {/* Financial Aid Section - Only for Students */}
                        {role === 'student' && (
                            <FinancialAidSection
                                requestsAid={requestsAid}
                                setRequestsAid={setRequestsAid}
                                documentUrl={documentUrl}
                                setDocumentUrl={setDocumentUrl}
                                description={description}
                                setDescription={setDescription}
                            />
                        )}

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full rounded-xl bg-primary py-4 font-bold text-white shadow-lg shadow-primary/20 transition-all hover:bg-primary-hover hover:scale-[1.01] active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {isLoading ? 'Creating Account...' : `Create ${role.charAt(0).toUpperCase() + role.slice(1)} Account`}
                        </button>
                    </form>
                </>
            )}

            <p className="mt-8 text-center text-sm font-medium text-slate-500">
                Already have an account?{' '}
                <Link href="/login" className="font-bold text-primary hover:text-primary-hover transition-colors">
                    Log in
                </Link>
            </p>
        </AuthLayout>
    );
}
