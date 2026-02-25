'use client';

import { SuccessStoryForm } from '@/components/student/SuccessStoryForm';
import { LuArrowLeft, LuTrophy } from 'react-icons/lu';
import Link from 'next/link';

export default function SuccessStoryPage() {
    return (
        <div className="min-h-screen bg-slate-50/50 py-12">
            <div className="container mx-auto px-4 max-w-4xl">
                {/* Back Link */}
                {/* <Link
                    href="/student/dashboard"
                    className="inline-flex items-center gap-2 text-slate-500 hover:text-primary font-bold transition-all mb-8 group"
                >
                    <LuArrowLeft className="h-5 w-5 transition-transform group-hover:-translate-x-1" />
                    Back to Dashboard
                </Link> */}

                {/* Header */}
                <div className="text-center mb-12">
                    <div className="bg-amber-100 p-4 rounded-full w-fit mx-auto mb-6">
                        <LuTrophy className="h-10 w-10 text-amber-600" />
                    </div>
                    <h1 className="text-4xl font-black text-secondary mb-4">Share Your Journey</h1>
                    <p className="text-lg text-slate-500 max-w-2xl mx-auto">
                        Your achievement of 100+ points is amazing! Tell your fellow students how you did it and inspire the next generation of learners.
                    </p>
                </div>

                {/* The Form */}
                <SuccessStoryForm />

                {/* Footer Note */}
                <p className="text-center text-slate-400 text-sm mt-12">
                    Note: You can only submit one success story. Once shared, it will be visible to the community on the Forssa homepage.
                </p>
            </div>
        </div>
    );
}
