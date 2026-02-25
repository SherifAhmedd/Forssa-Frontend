import { useMemo } from 'react';
import Link from 'next/link';
import { LuAward, LuCalendarDays, LuExternalLink, LuUserPlus } from 'react-icons/lu';
import type {
    HomeCertificateFeedItemDTO,
    FollowUserItemDTO,
    HomeFeedDTO
} from '../../types/follows';

interface InstructorHomeFeedProps {
    homeFeed: HomeFeedDTO | null;
    followingCount: number;
    isLoading: boolean;
    errorMessage: string;
}

const formatDate = (value: string) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Recently';
    return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
};

type FeedActivityItem =
    | { type: 'certificate'; date: string; data: HomeCertificateFeedItemDTO }
    | { type: 'follower'; date: string; data: FollowUserItemDTO };

export function InstructorHomeFeed({ homeFeed, followingCount, isLoading, errorMessage }: InstructorHomeFeedProps) {
    const activityItems = useMemo(() => {
        if (!homeFeed) return [];

        const items: FeedActivityItem[] = [
            ...(homeFeed.newCertificates || []).map(cert => ({ type: 'certificate' as const, date: cert.completedAt, data: cert })),
            ...(homeFeed.newFollowers || []).map(f => ({ type: 'follower' as const, date: f.followedAt, data: f }))
        ];

        return items.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [homeFeed]);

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
            ) : (activityItems.length === 0 && followingCount === 0) ? (
                <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm font-medium text-slate-500">No follows yet.</p>
            ) : activityItems.length === 0 ? (
                <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm font-medium text-slate-500">No updates yet.</p>
            ) : (
                <div className="space-y-4">
                    {activityItems.map((item, idx) => {
                        if (item.type === 'certificate') {
                            return (
                                <article
                                    key={`cert-${item.data.studentId}-${item.data.courseId}-${idx}`}
                                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                                >
                                    <div className="mb-4 flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <p className="text-base font-bold text-slate-900">
                                                {(item.data.studentName || item.data.studentUsername || 'Student')} completed {item.data.courseTitle}
                                            </p>
                                            <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                                                <LuCalendarDays className="h-3.5 w-3.5" />
                                                {formatDate(item.date)}
                                            </p>
                                        </div>
                                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary">
                                            <LuAward className="h-3.5 w-3.5" />
                                            Certificate
                                        </span>
                                    </div>

                                    <div className="rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm text-slate-600">
                                        Certificate for <span className="font-semibold text-slate-800">{item.data.courseTitle}</span> is now available.
                                    </div>

                                    <div className="mt-4 flex justify-end">
                                        <Link
                                            href={`/api/certificates/${encodeURIComponent(item.data.courseId)}?mode=view`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-1 rounded-lg border border-primary/20 bg-white px-3 py-2 text-xs font-semibold text-primary hover:bg-primary/5"
                                        >
                                            <LuExternalLink className="h-3.5 w-3.5" />
                                            View Certificate
                                        </Link>
                                    </div>
                                </article>
                            );
                        }

                        if (item.type === 'follower') {
                            return (
                                <article
                                    key={`follow-${item.data.userId}-${idx}`}
                                    className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                                >
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="h-10 w-10 flex-shrink-0 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                                                {item.data.fullName?.[0] || item.data.username?.[0] || 'U'}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-sm font-bold text-slate-900">
                                                    {item.data.fullName || item.data.username || 'Someone'} started following you
                                                </p>
                                                <p className="text-xs text-slate-500">
                                                    {formatDate(item.date)}
                                                </p>
                                            </div>
                                        </div>
                                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-sky-500/10 px-2.5 py-1 text-[11px] font-semibold text-sky-600">
                                            <LuUserPlus className="h-3.5 w-3.5" />
                                            New Follower
                                        </span>
                                    </div>
                                </article>
                            );
                        }

                        return null;
                    })}
                </div>
            )}
        </section>
    );
}
