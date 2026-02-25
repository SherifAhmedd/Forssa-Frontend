'use client';

import Link from 'next/link';
import { LuAward, LuCalendarDays, LuExternalLink } from 'react-icons/lu';
import type { HomeCertificateFeedItemDTO } from '../../types/follows';

interface InstructorHomeFeedProps {
    items: HomeCertificateFeedItemDTO[];
    followingCount: number;
    isLoading: boolean;
    errorMessage: string;
}

const formatDate = (value: string) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Recently';
    return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
};

export function InstructorHomeFeed({ items, followingCount, isLoading, errorMessage }: InstructorHomeFeedProps) {
    return (
        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            {isLoading ? (
                <div className="space-y-3">
                    {[1, 2, 3].map((index) => (
                        <div key={index} className="h-20 animate-pulse rounded-xl bg-slate-100" />
                    ))}
                </div>
            ) : errorMessage ? (
                <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-600">{errorMessage}</p>
            ) : followingCount === 0 ? (
                <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm font-medium text-slate-500">No follows yet.</p>
            ) : items.length === 0 ? (
                <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm font-medium text-slate-500">No updates yet.</p>
            ) : (
                <div className="space-y-3">
                    {items.map((item) => (
                        <article
                            key={`${item.studentId}-${item.courseId}-${item.completedAt}`}
                            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                        >
                            <div className="mb-4 flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="text-base font-bold text-slate-900">
                                        {(item.studentName || item.studentUsername || 'Student')} completed {item.courseTitle}
                                    </p>
                                    <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                                        <LuCalendarDays className="h-3.5 w-3.5" />
                                        {formatDate(item.completedAt)}
                                    </p>
                                </div>
                                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary">
                                    <LuAward className="h-3.5 w-3.5" />
                                    Certificate
                                </span>
                            </div>

                            <div className="rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm text-slate-600">
                                Certificate for <span className="font-semibold text-slate-800">{item.courseTitle}</span> is now available.
                            </div>

                            <div className="mt-4 flex justify-end">
                                <Link
                                    href={`/api/certificates/${encodeURIComponent(item.courseId)}?mode=view`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 rounded-lg border border-primary/20 bg-white px-3 py-2 text-xs font-semibold text-primary hover:bg-primary/5"
                                >
                                    <LuExternalLink className="h-3.5 w-3.5" />
                                    View Certificate
                                </Link>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}
