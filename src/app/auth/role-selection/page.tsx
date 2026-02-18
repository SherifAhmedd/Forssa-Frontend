'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FaUserTie } from 'react-icons/fa';
import { LuUser, LuArrowRight, LuCheck, LuGraduationCap } from 'react-icons/lu';
import { createClient } from '@/utils/supabase/client';
import FinancialAidSection from '@/components/signup/FinancialAidSection';

export default function RoleSelectionPage() {
    const router = useRouter();
    // Steps: 'role' -> 'financial-aid' (if student)
    const [step, setStep] = useState<'role' | 'financial-aid'>('role');
    const [role, setRole] = useState<'student' | 'instructor' | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    // Financial Aid State
    const [requestsAid, setRequestsAid] = useState(false);
    const [aidFile, setAidFile] = useState<File | null>(null);

    const supabase = createClient();

    const handleRoleSelect = (selectedRole: 'student' | 'instructor') => {
        setRole(selectedRole);
    };

    const handleContinue = () => {
        if (!role) return;

        if (role === 'instructor') {
            submitRole(role);
        } else {
            setStep('financial-aid');
        }
    };

    const submitRole = async (selectedRole: 'student' | 'instructor', aidRequested = false) => {
        setIsLoading(true);
        try {
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                router.push('/login');
                return;
            }

            const updates: { role: string; financial_aid_requested?: boolean } = {
                role: selectedRole
            };

            if (aidRequested) {
                updates.financial_aid_requested = true;
                // TODO: Implement actual file upload when storage is configured.
                // For now, we simulate by metadata update.
            }

            const { error } = await supabase.auth.updateUser({
                data: updates
            });

            if (error) throw error;

            // Force session refresh to update the JWT with new metadata
            await supabase.auth.refreshSession();

            // Sync role with .NET Backend using dedicated endpoint
            try {
                const { data: { session } } = await supabase.auth.getSession();
                if (session?.access_token) {
                    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
                    await fetch(`${apiUrl}/api/Users/me/role`, {
                        method: 'PUT',
                        headers: {
                            'Authorization': `Bearer ${session.access_token}`,
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({ role: selectedRole }),
                    });
                }
            } catch (e) {
                console.error('Backend role sync failed:', e);
            }

            // Redirect based on role
            if (selectedRole === 'instructor') {
                router.push('/instructor/dashboard');
            } else {
                router.push('/student/dashboard'); // Student dashboard
            }

        } catch (error) {
            console.error('Error updating role:', error);
            alert('Failed to update role. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    // Calculate progress
    const progress = step === 'role' ? 33 : (role === 'instructor' ? 100 : 66);

    return (
        <div className="flex min-h-screen flex-col bg-white text-slate-900">
            {/* Progress Bar */}
            <div className="fixed left-0 top-0 h-1.5 w-full bg-slate-100">
                <div
                    className="h-full bg-primary transition-all duration-500 ease-in-out"
                    style={{ width: `${progress}%` }}
                />
            </div>

            <main className="flex flex-1 flex-col items-center justify-center p-4">
                <div className="w-full max-w-2xl animate-in fade-in slide-in-from-bottom-4 duration-500">

                    {/* Header */}
                    <div className="mb-10 text-center">
                        {/* Logo */}
                        <div className="mb-8 flex justify-center">
                            <div className="flex items-center gap-2">
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-white">
                                    <LuGraduationCap className="h-6 w-6" />
                                </div>
                                <span className="text-2xl font-bold text-primary">Forssa</span>
                            </div>
                        </div>

                        <h1 className="mb-3 text-3xl font-bold tracking-tight sm:text-4xl">
                            {step === 'role' ? 'How do you want to use Forssa?' : 'Financial Aid'}
                        </h1>
                        <p className="text-lg text-slate-500">
                            {step === 'role'
                                ? 'This helps us customize your experience.'
                                : 'Apply for financial aid to get free access to paid courses.'}
                        </p>
                    </div>

                    {/* Step 1: Role Selection */}
                    {step === 'role' && (
                        <div className="mx-auto max-w-xl">
                            <div className="grid gap-4 md:grid-cols-2">
                                {/* Student Card */}
                                <button
                                    onClick={() => handleRoleSelect('student')}
                                    disabled={isLoading}
                                    className={`group relative flex flex-col items-start rounded-2xl border p-6 text-left transition-all hover:shadow-md disabled:opacity-50 ${role === 'student'
                                        ? 'border-primary bg-primary/5 ring-2 ring-primary ring-offset-2'
                                        : 'border-slate-200 bg-white hover:border-slate-300'
                                        }`}
                                >
                                    <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl transition-colors ${role === 'student' ? 'bg-primary/10 text-primary' : 'bg-slate-50 text-slate-900 group-hover:bg-slate-100'
                                        }`}>
                                        <LuUser className="h-6 w-6" />
                                    </div>
                                    <div className="flex w-full items-center justify-between">
                                        <h3 className="mb-2 text-xl font-semibold">For students</h3>
                                        {role === 'student' && <LuCheck className="h-5 w-5 text-primary" />}
                                    </div>
                                    <p className="text-slate-500">
                                        Learning new skills, tracking progress, and earning certificates.
                                    </p>
                                </button>

                                {/* Instructor Card */}
                                <button
                                    onClick={() => handleRoleSelect('instructor')}
                                    disabled={isLoading}
                                    className={`group relative flex flex-col items-start rounded-2xl border p-6 text-left transition-all hover:shadow-md disabled:opacity-50 ${role === 'instructor'
                                        ? 'border-primary bg-primary/5 ring-2 ring-primary ring-offset-2'
                                        : 'border-slate-200 bg-white hover:border-slate-300'
                                        }`}
                                >
                                    <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl transition-colors ${role === 'instructor' ? 'bg-primary/10 text-primary' : 'bg-slate-50 text-slate-900 group-hover:bg-slate-100'
                                        }`}>
                                        <FaUserTie className="h-6 w-6" />
                                    </div>
                                    <div className="flex w-full items-center justify-between">
                                        <h3 className="mb-2 text-xl font-semibold">For instructors</h3>
                                        {role === 'instructor' && <LuCheck className="h-5 w-5 text-primary" />}
                                    </div>
                                    <p className="text-slate-500">
                                        Creating courses, managing students, and sharing knowledge.
                                    </p>
                                </button>
                            </div>

                            {/* Continue Button */}
                            <div className="mt-8 flex justify-center">
                                <button
                                    onClick={handleContinue}
                                    disabled={!role || isLoading}
                                    className="w-full rounded-xl bg-slate-900 py-3.5 text-base font-semibold text-white shadow-lg shadow-slate-900/20 transition-all hover:bg-slate-800 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                                >
                                    Continue
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Step 2: Financial Aid (Student Only) */}
                    {step === 'financial-aid' && (
                        <div className="mx-auto max-w-lg space-y-8 rounded-2xl border border-slate-200 p-8 shadow-sm">
                            <FinancialAidSection
                                requestsAid={requestsAid}
                                setRequestsAid={setRequestsAid}
                                file={aidFile}
                                setFile={setAidFile}
                            />

                            <div className="flex gap-3 pt-4">
                                <button
                                    onClick={() => submitRole('student', false)}
                                    disabled={isLoading}
                                    className="flex-1 rounded-xl border border-slate-200 py-3 font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50"
                                >
                                    Skip
                                </button>
                                <button
                                    onClick={() => submitRole('student', requestsAid)}
                                    disabled={isLoading || (requestsAid && !aidFile)}
                                    className="flex-1 rounded-xl bg-slate-900 py-3 font-medium text-white shadow-lg shadow-slate-900/20 transition-all hover:bg-slate-800 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed"
                                >
                                    {isLoading ? 'Saving...' : 'Continue'}
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Footer / Back Link */}
                    {step === 'financial-aid' && (
                        <div className="mt-8 text-center">
                            <button
                                onClick={() => setStep('role')}
                                className="text-sm font-medium text-slate-400 hover:text-slate-600 transition-colors"
                            >
                                ← Back to role selection
                            </button>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
