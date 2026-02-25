'use client';

import { LuArrowRight, LuTrophy, LuCalendarDays } from 'react-icons/lu';
import Link from 'next/link';

interface SuccessStoryBannerProps {
    canSubmit: boolean;
    loading: boolean;
    accountName: string;
}

export function SuccessStoryBanner({ canSubmit, loading, accountName }: SuccessStoryBannerProps) {
    if (loading || !canSubmit) return null;

    const today = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });

    return (
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-base font-bold text-slate-900">
                        {accountName} reached a new milestone!
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                        <LuCalendarDays className="h-3.5 w-3.5" />
                        {today}
                    </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-600">
                    <LuTrophy className="h-3.5 w-3.5" />
                    Achievement
                </span>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm text-slate-600">
                Congratulations on reaching <span className="font-bold text-slate-800">100 points</span>! Your journey is an inspiration—share it with the community now.
            </div>

            <div className="mt-4 flex justify-end">
                <Link
                    href="/student/success-story"
                    className="inline-flex items-center gap-1 rounded-lg border border-primary/20 bg-white px-3 py-2 text-xs font-semibold text-primary hover:bg-primary/5 transition-colors"
                >
                    Share My Story
                    <LuArrowRight className="h-3.5 w-3.5" />
                </Link>
            </div>
        </article>
    );
}
