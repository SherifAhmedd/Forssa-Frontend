'use client';

import Link from 'next/link';
import AuthLayout from '@/components/auth/shared/AuthLayout';
import SocialLogins from '@/components/auth/shared/SocialLogins';
import AuthInput from '@/components/auth/shared/AuthInput';

export default function LoginView() {
    return (
        <AuthLayout
            title="Log in"
            subtitle="Welcome back! Enter your details."
            leftTitle="Welcome Back!"
            leftSubtitle="Continue your learning journey where you left off."
        >
            <SocialLogins />

            <div className="relative mb-8 text-center text-sm font-medium after:absolute after:inset-x-0 after:top-1/2 after:-z-10 after:h-px after:bg-slate-200">
                <span className="bg-white px-4 text-slate-400">or continue with email</span>
            </div>

            {/* Login Form */}
            <form className="space-y-6">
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
                    placeholder="••••••••"
                    required
                />

                <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 cursor-pointer group">
                        <input type="checkbox" className="h-4 w-4 rounded-md border-slate-300 text-primary focus:ring-primary cursor-pointer" />
                        <span className="text-sm font-medium text-slate-600 group-hover:text-slate-900 transition-colors">Remember me</span>
                    </label>
                    <Link href="#" className="text-sm font-semibold text-primary hover:text-primary-hover transition-colors">
                        Forgot password?
                    </Link>
                </div>

                <button
                    type="submit"
                    className="w-full rounded-xl bg-primary py-3.5 font-bold text-white shadow-lg shadow-primary/20 transition-all hover:bg-primary-hover hover:scale-[1.01] active:scale-[0.99]"
                >
                    Log in
                </button>
            </form>

            <p className="mt-8 text-center text-sm font-medium text-slate-500">
                Don't have an account?{' '}
                <Link href="/signup" className="font-bold text-primary hover:text-primary-hover transition-colors">
                    Sign up free
                </Link>
            </p>
        </AuthLayout>
    );
}
