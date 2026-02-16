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

export default function SignupView() {
    const router = useRouter();
    const [role, setRole] = useState<'student' | 'instructor'>('student');
    const [requestsAid, setRequestsAid] = useState(false);
    const [file, setFile] = useState<File | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsLoading(true);

        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));

        if (role === 'instructor') {
            router.push('/instructor/dashboard');
        } else {
            router.push('/student/dashboard');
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

            <SocialLogins redirectTo="/student/dashboard" />

            <div className="relative mb-5 text-center text-xs font-medium after:absolute after:inset-x-0 after:top-1/2 after:-z-10 after:h-px after:bg-slate-200">
                <span className="bg-white px-4 text-slate-400">or with email</span>
            </div>

            {/* Signup Form */}
            <form className="space-y-4" onSubmit={handleSubmit}>
                <div className="space-y-3">
                    <AuthInput
                        id="fullname"
                        type="text"
                        label="Full Name"
                        placeholder="Your full name"
                        required
                    />

                    <AuthInput
                        id="email"
                        type="email"
                        label="Email"
                        placeholder="your@email.com"
                        required
                    />

                    <AuthInput
                        id="password"
                        type="password"
                        label="Password"
                        placeholder="Create a password"
                        required
                    />
                </div>

                {/* Financial Aid Section - Only for Students */}
                {role === 'student' && (
                    <FinancialAidSection
                        requestsAid={requestsAid}
                        setRequestsAid={setRequestsAid}
                        file={file}
                        setFile={setFile}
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

            <p className="mt-8 text-center text-sm font-medium text-slate-500">
                Already have an account?{' '}
                <Link href="/login" className="font-bold text-primary hover:text-primary-hover transition-colors">
                    Log in
                </Link>
            </p>
        </AuthLayout>
    );
}
