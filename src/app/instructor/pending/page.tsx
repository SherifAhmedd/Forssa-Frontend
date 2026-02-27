'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LuClock, LuMail } from 'react-icons/lu';
import { FaUserTie } from 'react-icons/fa';
import AuthLayout from '@/components/auth/shared/AuthLayout';
import { createBrowserClient } from '@supabase/ssr';

export default function InstructorPendingPage() {
    const router = useRouter();
    const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    useEffect(() => {
        const checkStatus = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) return;

            try {
                const apiUrl = process.env.NEXT_PUBLIC_API_URL;
                const response = await fetch(`${apiUrl}/api/Users/me`, {
                    headers: {
                        'Authorization': `Bearer ${session.access_token}`
                    }
                });

                if (response.ok) {
                    const userData = await response.json();
                    // Use case-insensitive check since backend returns lowercase 'instructor'
                    if (userData.role?.toLowerCase() === 'instructor' && !userData.hasPendingInstructorRequest) {
                        // ✅ APPROVED: Update Supabase metadata from frontend
                        // (backend SQL may not have write permission to auth.users)
                        await supabase.auth.updateUser({
                            data: {
                                role: 'instructor',
                                is_pending_instructor: null
                            }
                        });
                        // Force refresh so the middleware sees the new metadata
                        await supabase.auth.refreshSession();
                        // Clear the stale pending cookie
                        document.cookie = "is_pending_instructor=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
                        // Hard redirect so middleware re-evaluates with fresh metadata
                        window.location.href = '/instructor/dashboard';
                    }
                }
            } catch (err) {
                console.error('Error checking instructor status:', err);
            }
        };

        // Check immediately on load
        checkStatus();

        // Then poll every 15 seconds
        const interval = setInterval(checkStatus, 15000);
        return () => clearInterval(interval);
    }, [router, supabase]);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        document.cookie = "is_pending_instructor=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
        router.push('/login');
    };
    return (
        <AuthLayout
            title="Review in Progress"
            subtitle="Your instructor application is being reviewed by our team."
            leftTitle="Become an Instructor"
            leftSubtitle="Share your expertise and inspire learners around the world."
        >
            <div className="space-y-8 text-center">
                <div className="flex justify-center">
                    <div className="relative">
                        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-amber-50 text-amber-500">
                            <LuClock className="h-10 w-10" />
                        </div>
                        <div className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-white text-emerald-500 shadow-sm">
                            <FaUserTie className="h-4 w-4" />
                        </div>
                    </div>
                </div>

                <div className="space-y-4">
                    <h3 className="text-xl font-bold text-slate-800">Application Submitted!</h3>
                    <p className="text-sm leading-relaxed text-slate-600">
                        Thank you for applying to be an instructor. Our administration team is currently
                        reviewing your profile and position details. This usually takes **24-48 hours**.
                    </p>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-5 text-left">
                    <h4 className="flex items-center gap-2 text-sm font-bold text-slate-800">
                        <LuMail className="h-4 w-4 text-primary" />
                        What's next?
                    </h4>
                    <ul className="mt-3 space-y-2 text-xs text-slate-500">
                        <li className="flex gap-2">
                            <span className="font-bold text-primary">•</span>
                            <span>You'll receive an email once your application is reviewed.</span>
                        </li>
                        <li className="flex gap-2">
                            <span className="font-bold text-primary">•</span>
                            <span>If approved, you'll get immediate access to the Instructor Dashboard.</span>
                        </li>
                    </ul>
                </div>

                <div className="flex flex-col gap-3">
                    <button
                        onClick={handleLogout}
                        className="text-sm font-bold text-slate-400 hover:text-slate-600 transition-colors"
                    >
                        Log out and wait
                    </button>
                </div>
            </div>
        </AuthLayout>
    );
}
