'use client';

import { LuArrowRight, LuInfo, LuCheck, LuClock } from 'react-icons/lu';
import Link from 'next/link';

interface FinancialAidBannerProps {
    hasApproved: boolean;
    hasPending: boolean;
    loading: boolean;
}

export function FinancialAidBanner({ hasApproved, hasPending, loading }: FinancialAidBannerProps) {
    if (loading) return null;

    if (hasApproved) {
        return (
            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <p className="text-base font-bold text-slate-900">
                            Financial Aid Approved!
                        </p>
                        <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                            <LuCheck className="h-3.5 w-3.5 text-emerald-500" />
                            Congratulations!
                        </p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-600">
                        <LuCheck className="h-3.5 w-3.5" />
                        Approved
                    </span>
                </div>

                <div className="rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm text-slate-600">
                    Your financial aid request has been approved. You now have free access to all courses on the platform.
                </div>
            </article>
        );
    }

    if (hasPending) {
        return (
            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <p className="text-base font-bold text-slate-900">
                            Financial Aid Request Pending
                        </p>
                        <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                            <LuClock className="h-3.5 w-3.5 text-amber-500" />
                            In Review
                        </p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-600">
                        <LuClock className="h-3.5 w-3.5" />
                        Pending
                    </span>
                </div>

                <div className="rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm text-slate-600">
                    Your financial aid request is currently being reviewed by our team. We'll notify you once a decision is made.
                </div>
            </article>
        );
    }

    // Neither approved nor pending - do not show banner on dashboard/home
    return null;
}
